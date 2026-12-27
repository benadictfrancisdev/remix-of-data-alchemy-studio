// Live Data Connectors — manages 10 source types (Sheets, Postgres, MySQL, Airtable,
// Shopify, S3, RDS, Redshift, REST API, Webhook). Stores credentials AES-256-GCM encrypted.
import { safeFetch, assertPublicHost } from "../_shared/safeFetch.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getVerifiedUserId } from "../_shared/firebaseAuth.ts";
import { Client as PostgresClient } from "https://deno.land/x/postgres@v0.17.0/mod.ts";
import { Client as MySQLClient } from "https://deno.land/x/mysql@v2.12.1/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-request-id",
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// ─── Auth (Firebase token w/ body fallback) ───
// ─── AES-256-GCM ───
async function getKey(keyStr: string): Promise<CryptoKey> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(keyStr));
  return crypto.subtle.importKey("raw", hash, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}
async function encryptJson(obj: unknown, keyStr: string): Promise<string> {
  const key = await getKey(keyStr);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  const combined = new Uint8Array(iv.length + new Uint8Array(ct).length);
  combined.set(iv);
  combined.set(new Uint8Array(ct), iv.length);
  return btoa(String.fromCharCode(...combined));
}
async function decryptJson<T = Record<string, unknown>>(enc: string, keyStr: string): Promise<T> {
  const key = await getKey(keyStr);
  const combined = Uint8Array.from(atob(enc).split("").map((c) => c.charCodeAt(0)));
  const iv = combined.slice(0, 12);
  const ct = combined.slice(12);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return JSON.parse(new TextDecoder().decode(pt));
}

// ─── CSV / JSON helpers ───
// Robust RFC-4180-ish CSV parser: handles quoted fields, escaped quotes (""),
// embedded commas and newlines inside quotes. Critical for Vyapar/Busy CSV
// exports where party names, addresses, GST narrations contain commas.
function parseCSV(text: string, hasHeaders = true): Record<string, unknown>[] {
  const parseRow = (line: string): string[] => {
    const fields: string[] = [];
    let cur = ""; let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (c === "," && !inQ) {
        fields.push(cur.trim()); cur = "";
      } else cur += c;
    }
    fields.push(cur.trim());
    return fields;
  };
  // Split into logical rows respecting quotes (so newlines inside quoted fields don't break rows)
  const rows: string[] = [];
  let cur = ""; let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') { inQ = !inQ; cur += c; }
    else if ((c === "\n" || c === "\r") && !inQ) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      if (cur.trim()) rows.push(cur);
      cur = "";
    } else cur += c;
  }
  if (cur.trim()) rows.push(cur);
  if (rows.length < (hasHeaders ? 2 : 1)) return [];
  const headers = hasHeaders
    ? parseRow(rows[0])
    : rows[0].split(",").map((_, i) => `column_${i + 1}`);
  return rows.slice(hasHeaders ? 1 : 0).map((row) => {
    const vals = parseRow(row);
    const obj: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      const v = vals[i] ?? "";
      const n = Number(v);
      obj[h] = v !== "" && !isNaN(n) ? n : v;
    });
    return obj;
  }).filter((r) => Object.values(r).some((v) => v !== ""));
}
function getAtPath(obj: unknown, path: string): unknown {
  if (!path) return obj;
  let cur: unknown = obj;
  for (const p of path.split(".")) {
    if (cur && typeof cur === "object" && p in (cur as object)) cur = (cur as Record<string, unknown>)[p];
    else return null;
  }
  return cur;
}

// ─── AWS Sigv4 (minimal — for S3 GetObject) ───
async function hmac(key: ArrayBuffer | Uint8Array, data: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data));
}
async function sha256Hex(data: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function s3GetObject(opts: {
  accessKey: string; secretKey: string; region: string; bucket: string; key: string;
}): Promise<Uint8Array> {
  const { accessKey, secretKey, region, bucket, key } = opts;
  const host = `${bucket}.s3.${region}.amazonaws.com`;
  const path = "/" + key.split("/").map(encodeURIComponent).join("/");
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, ""); // YYYYMMDDTHHMMSSZ
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = await sha256Hex("");
  const canonicalHeaders = `host:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = `GET\n${path}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
  const credScope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = `AWS4-HMAC-SHA256\n${amzDate}\n${credScope}\n${await sha256Hex(canonicalRequest)}`;
  const kDate = await hmac(new TextEncoder().encode("AWS4" + secretKey), dateStamp);
  const kRegion = await hmac(kDate, region);
  const kService = await hmac(kRegion, "s3");
  const kSigning = await hmac(kService, "aws4_request");
  const sigBuf = await hmac(kSigning, stringToSign);
  const signature = Array.from(new Uint8Array(sigBuf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKey}/${credScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const res = await fetch(`https://${host}${path}`, {
    headers: { host, "x-amz-date": amzDate, "x-amz-content-sha256": payloadHash, authorization },
  });
  if (!res.ok) throw new Error(`S3 GetObject failed: ${res.status} ${await res.text()}`);
  return new Uint8Array(await res.arrayBuffer());
}

// ─── Per-source fetchers ───
type Fetched = { rows: Record<string, unknown>[]; columns: string[] };

async function fetchGoogleSheets(cfg: Record<string, string>): Promise<Fetched> {
  const { url, sheet } = cfg;
  if (!url) throw new Error("Spreadsheet URL is required");
  const id = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)?.[1];
  if (!id) throw new Error("Invalid Google Sheets URL");
  const r = await fetch(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheet || "Sheet1")}`);
  if (!r.ok) throw new Error(`Sheets fetch failed: ${r.status}`);
  const rows = parseCSV(await r.text(), true);
  return { rows, columns: rows.length ? Object.keys(rows[0]) : [] };
}

async function fetchPostgres(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  await assertPublicHost(cfg.host);
  const client = new PostgresClient({
    hostname: cfg.host, port: parseInt(cfg.port || "5432"),
    database: cfg.database, user: cfg.username, password: secrets.password,
    tls: cfg.ssl === "true" ? { enabled: true, enforce: false } : { enabled: false },
  });
  await client.connect();
  try {
    const tbl = (cfg.table || "").replace(/[^a-zA-Z0-9_."]/g, "");
    if (!tbl) throw new Error("Table name required");
    const r = await client.queryObject<Record<string, unknown>>(`SELECT * FROM ${tbl} LIMIT 5000`);
    return { rows: r.rows, columns: r.rows.length ? Object.keys(r.rows[0]) : [] };
  } finally { await client.end(); }
}

async function fetchMySQL(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  await assertPublicHost(cfg.host);
  const client = await new MySQLClient().connect({
    hostname: cfg.host, port: parseInt(cfg.port || "3306"),
    db: cfg.database, username: cfg.username, password: secrets.password,
  });
  try {
    const tbl = (cfg.table || "").replace(/[^a-zA-Z0-9_`.]/g, "");
    if (!tbl) throw new Error("Table name required");
    const rows = (await client.query(`SELECT * FROM ${tbl} LIMIT 5000`)) as Record<string, unknown>[];
    return { rows, columns: rows.length ? Object.keys(rows[0]) : [] };
  } finally { await client.close(); }
}

async function fetchAirtable(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  if (!cfg.baseId || !cfg.tableName) throw new Error("Base ID and Table name required");
  if (!secrets.apiKey) throw new Error("Airtable API key required");
  const r = await fetch(`https://api.airtable.com/v0/${cfg.baseId}/${encodeURIComponent(cfg.tableName)}?pageSize=100`, {
    headers: { Authorization: `Bearer ${secrets.apiKey}` },
  });
  if (!r.ok) throw new Error(`Airtable failed: ${r.status} ${await r.text()}`);
  const data = await r.json();
  const rows = (data.records || []).map((rec: { id: string; fields: Record<string, unknown> }) => ({ _id: rec.id, ...rec.fields }));
  return { rows, columns: rows.length ? Object.keys(rows[0]) : [] };
}

async function fetchShopify(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  if (!cfg.shopDomain) throw new Error("Shop domain required");
  if (!secrets.adminApiKey) throw new Error("Admin API key required");
  const resource = cfg.resource || "orders"; // orders|products|customers|inventory_items
  const domain = cfg.shopDomain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  // The Admin API lives only on the store's own myshopify.com address.
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain)) throw new Error("Enter your store address in the form your-store.myshopify.com");
  if (!/^[a-z_]+$/.test(resource)) throw new Error("Unsupported Shopify resource");
  const url = `https://${domain}/admin/api/2024-04/${resource}.json?limit=250`;
  const r = await fetch(url, { headers: { "X-Shopify-Access-Token": secrets.adminApiKey }, redirect: "error" });
  if (!r.ok) throw new Error(`Shopify failed: ${r.status} ${await r.text()}`);
  const data = await r.json();
  const rows = (data[resource] || []) as Record<string, unknown>[];
  return { rows, columns: rows.length ? Object.keys(rows[0]) : [] };
}

async function fetchS3(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  if (!cfg.bucket || !cfg.key) throw new Error("Bucket and key required");
  if (!secrets.accessKey || !secrets.secretKey) throw new Error("AWS Access Key and Secret required");
  const bytes = await s3GetObject({
    accessKey: secrets.accessKey, secretKey: secrets.secretKey,
    region: cfg.region || "us-east-1", bucket: cfg.bucket, key: cfg.key,
  });
  const text = new TextDecoder().decode(bytes);
  const fileType = (cfg.fileType || "csv").toLowerCase();
  let rows: Record<string, unknown>[] = [];
  if (fileType === "csv") rows = parseCSV(text, true);
  else if (fileType === "json") {
    const parsed = JSON.parse(text);
    rows = Array.isArray(parsed) ? parsed : [parsed];
  } else if (fileType === "jsonl") {
    rows = text.split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
  } else throw new Error(`Unsupported file type for S3: ${fileType} (parquet not supported in edge runtime)`);
  return { rows, columns: rows.length ? Object.keys(rows[0]) : [] };
}

async function fetchRedshift(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  // Redshift is wire-compatible with Postgres
  await assertPublicHost(cfg.host);
  const client = new PostgresClient({
    hostname: cfg.host, port: parseInt(cfg.port || "5439"),
    database: cfg.database, user: cfg.username, password: secrets.password,
    tls: { enabled: true, enforce: false },
  });
  await client.connect();
  try {
    const schema = (cfg.schema || "public").replace(/[^a-zA-Z0-9_]/g, "");
    const tbl = (cfg.table || "").replace(/[^a-zA-Z0-9_]/g, "");
    if (!tbl) throw new Error("Table name required");
    const r = await client.queryObject<Record<string, unknown>>(`SELECT * FROM ${schema}.${tbl} LIMIT 5000`);
    return { rows: r.rows, columns: r.rows.length ? Object.keys(r.rows[0]) : [] };
  } finally { await client.end(); }
}

async function fetchRestApi(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  if (!cfg.url) throw new Error("API URL required");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  try {
    const extra = cfg.headers ? JSON.parse(cfg.headers) : {};
    Object.assign(headers, extra);
  } catch { /* ignore malformed headers */ }
  if (secrets.apiKey) headers["Authorization"] = `Bearer ${secrets.apiKey}`;
  const method = (cfg.method || "GET").toUpperCase();
  const r = await safeFetch(cfg.url, {
    method,
    headers,
    body: method !== "GET" && cfg.body ? cfg.body : undefined,
  });
  if (!r.ok) throw new Error(`REST API failed: ${r.status} ${await r.text()}`);
  const data = await r.json();
  let arr = cfg.jsonPath ? getAtPath(data, cfg.jsonPath) : data;
  if (!Array.isArray(arr)) arr = arr && typeof arr === "object" ? [arr] : [];
  const rows = arr as Record<string, unknown>[];
  return { rows, columns: rows.length ? Object.keys(rows[0]) : [] };
}

async function fetchWebhook(connectorId: string, supabase: ReturnType<typeof createClient>): Promise<Fetched> {
  // Read most recent webhook payloads stored for this connector token
  const { data: conn } = await supabase
    .from("live_connectors").select("webhook_token").eq("id", connectorId).maybeSingle();
  if (!conn?.webhook_token) throw new Error("Webhook token missing");
  const { data: events, error } = await supabase
    .from("webhook_data").select("payload").eq("webhook_id", conn.webhook_token)
    .order("received_at", { ascending: false }).limit(1000);
  if (error) throw new Error(`Webhook read failed: ${error.message}`);
  const rows: Record<string, unknown>[] = [];
  for (const e of events || []) {
    const p = e.payload;
    if (Array.isArray(p)) rows.push(...p);
    else if (p && typeof p === "object") rows.push(p as Record<string, unknown>);
  }
  return { rows, columns: rows.length ? Object.keys(rows[0]) : [] };
}

// ─── Indian accounting connectors ───

// TALLY — POST a TDL XML request to the Tally HTTP/XML Gateway and parse the response
async function fetchTally(cfg: Record<string, string>): Promise<Fetched> {
  const url = (cfg.gatewayUrl || "").trim();
  if (!url) throw new Error("Tally Gateway URL is required (a public address that forwards to your Tally gateway)");
  const report = (cfg.report || "sales").toLowerCase();
  const REPORT_MAP: Record<string, string> = {
    sales: "Sales Register",
    purchase: "Purchase Register",
    ledger: "Trial Balance",
    gst: "GST Computation",
    stock: "Stock Summary",
  };
  const reportName = REPORT_MAP[report] || "Sales Register";
  const fromDate = (cfg.fromDate || "").trim();
  const toDate = (cfg.toDate || "").trim();
  const company = (cfg.company || "").trim();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER><VERSION>1</VERSION><TALLYREQUEST>Export</TALLYREQUEST><TYPE>Data</TYPE><ID>${reportName}</ID></HEADER>
  <BODY><DESC><STATICVARIABLES>
    <SVEXPORTFORMAT>$$SysName:JSON</SVEXPORTFORMAT>
    ${company ? `<SVCURRENTCOMPANY>${company}</SVCURRENTCOMPANY>` : ""}
    ${fromDate ? `<SVFROMDATE TYPE="Date">${fromDate}</SVFROMDATE>` : ""}
    ${toDate ? `<SVTODATE TYPE="Date">${toDate}</SVTODATE>` : ""}
  </STATICVARIABLES></DESC></BODY>
</ENVELOPE>`;

  let res: Response;
  try {
    res = await safeFetch(url, { method: "POST", headers: { "Content-Type": "text/xml" }, body: xml });
  } catch (e) {
    throw new Error(`Cannot reach Tally at ${url}. Make sure Tally is running and the Gateway/ODBC port is enabled (F1 → Configure → Connectivity). For remote sync, expose via tunnel (ngrok/cloudflared). [${(e as Error).message}]`);
  }
  if (!res.ok) throw new Error(`Tally returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const text = await res.text();

  // Tally returns JSON when SVEXPORTFORMAT=JSON; fall back to XML row extraction
  let rows: Record<string, unknown>[] = [];
  try {
    const parsed = JSON.parse(text);
    const candidates = ["VOUCHER", "LEDGER", "STOCKITEM", "DSPACCNAME", "DATA"];
    let arr: unknown = parsed;
    for (const k of candidates) {
      const found = getAtPath(parsed, k);
      if (Array.isArray(found)) { arr = found; break; }
    }
    if (Array.isArray(arr)) rows = arr as Record<string, unknown>[];
    else if (arr && typeof arr === "object") rows = [arr as Record<string, unknown>];
  } catch {
    // crude XML → rows fallback
    const matches = text.match(/<VOUCHER[\s\S]*?<\/VOUCHER>/g) || text.match(/<TALLYMESSAGE[\s\S]*?<\/TALLYMESSAGE>/g) || [];
    rows = matches.map((m, i) => {
      const row: Record<string, unknown> = { _index: i };
      for (const tag of m.matchAll(/<([A-Z_]+)>([^<]+)<\/\1>/g)) {
        row[tag[1]] = tag[2];
      }
      return row;
    });
  }
  if (!rows.length) throw new Error(`Tally returned no rows for "${reportName}". Check the company is open and the date range has data.`);
  return { rows, columns: Object.keys(rows[0]) };
}

// ZOHO BOOKS — refresh access_token then call the resource API
async function fetchZohoBooks(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  if (!cfg.organizationId) throw new Error("Zoho Books Organization ID is required");
  if (!secrets.clientId || !secrets.clientSecret || !secrets.refreshToken) {
    throw new Error("Zoho OAuth credentials missing — provide Client ID, Secret and Refresh Token");
  }
  const region = (cfg.region || "in").trim().toLowerCase();
  if (!["in", "com", "eu", "com.au", "jp", "sa"].includes(region)) throw new Error("Unsupported Zoho region");
  const accountsHost = `https://accounts.zoho.${region}`;
  const apiHost = `https://www.zohoapis.${region}`;

  // 1. Refresh access token
  const tokenRes = await fetch(`${accountsHost}/oauth/v2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: secrets.refreshToken,
      client_id: secrets.clientId,
      client_secret: secrets.clientSecret,
      grant_type: "refresh_token",
    }),
  });
  if (!tokenRes.ok) {
    const t = await tokenRes.text();
    throw new Error(`Zoho token refresh failed (${tokenRes.status}): ${t.slice(0, 200)}. The refresh token may be revoked — generate a new one.`);
  }
  const { access_token } = await tokenRes.json();
  if (!access_token) throw new Error("Zoho did not return an access_token. Check client credentials and scope (ZohoBooks.fullaccess.READ).");

  // 2. Fetch resource
  const resource = (cfg.resource || "invoices").toLowerCase();
  const url = `${apiHost}/books/v3/${resource}?organization_id=${encodeURIComponent(cfg.organizationId)}&per_page=200`;
  const r = await fetch(url, { headers: { Authorization: `Zoho-oauthtoken ${access_token}` } });
  if (!r.ok) throw new Error(`Zoho Books ${resource} failed (${r.status}): ${(await r.text()).slice(0, 200)}`);
  const data = await r.json();
  const rows = (data[resource] || []) as Record<string, unknown>[];
  if (!rows.length) throw new Error(`Zoho Books returned 0 ${resource}. Check the organization has data.`);
  return { rows, columns: Object.keys(rows[0]) };
}

// VYAPAR — auto-fetch CSV / XLSX / JSON from a hosted URL (Drive, S3, etc.)
async function fetchVyapar(cfg: Record<string, string>): Promise<Fetched> {
  const url = (cfg.exportUrl || "").trim();
  if (!url) throw new Error("Vyapar export URL is required (Google Drive direct-download link or any public CSV/XLSX/JSON URL)");
  const format = (cfg.format || "csv").toLowerCase();

  let res: Response;
  try {
    res = await safeFetch(url);
  } catch (e) {
    throw new Error(`Cannot fetch Vyapar export from URL. ${(e as Error).message}`);
  }
  if (!res.ok) throw new Error(`Vyapar export URL returned ${res.status}. Make sure the file is publicly accessible (Google Drive: "Anyone with link → Viewer").`);

  let rows: Record<string, unknown>[] = [];
  if (format === "csv") {
    rows = parseCSV(await res.text(), true);
  } else if (format === "json") {
    const parsed = JSON.parse(await res.text());
    rows = Array.isArray(parsed) ? parsed : [parsed];
  } else if (format === "xlsx") {
    throw new Error("XLSX parsing isn't supported in the edge runtime — please re-export from Vyapar as CSV (Backup → Export → CSV).");
  } else {
    throw new Error(`Unsupported Vyapar format: ${format}`);
  }
  if (!rows.length) throw new Error("Vyapar export contained 0 rows. Check the file is not empty.");
  return { rows, columns: Object.keys(rows[0]) };
}

// BUSY — call the Busy Web API or hosted export (JSON / CSV / XML)
async function fetchBusy(cfg: Record<string, string>, secrets: Record<string, string>): Promise<Fetched> {
  const endpoint = (cfg.endpoint || "").trim();
  if (!endpoint) throw new Error("Busy endpoint URL is required");
  const format = (cfg.format || "json").toLowerCase();
  const headers: Record<string, string> = { "Accept": "*/*" };
  if (secrets.apiKey) headers["Authorization"] = `Bearer ${secrets.apiKey}`;

  const sep = endpoint.includes("?") ? "&" : "?";
  const params: string[] = [];
  if (cfg.companyCode) params.push(`company=${encodeURIComponent(cfg.companyCode)}`);
  if (cfg.dataType) params.push(`type=${encodeURIComponent(cfg.dataType)}`);
  const url = params.length ? `${endpoint}${sep}${params.join("&")}` : endpoint;

  let res: Response;
  try {
    res = await safeFetch(url, { headers });
  } catch (e) {
    throw new Error(`Cannot reach Busy at ${endpoint}. If using on-prem Busy, expose the Web Service via tunnel (ngrok/cloudflared) and use that public URL. [${(e as Error).message}]`);
  }
  if (!res.ok) throw new Error(`Busy returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const text = await res.text();

  let rows: Record<string, unknown>[] = [];
  if (format === "csv") {
    rows = parseCSV(text, true);
  } else if (format === "xml") {
    const matches = text.match(/<(?:Voucher|Record|Row|Item)[\s\S]*?<\/(?:Voucher|Record|Row|Item)>/g) || [];
    rows = matches.map((m, i) => {
      const row: Record<string, unknown> = { _index: i };
      for (const tag of m.matchAll(/<([A-Za-z_][\w]*)>([^<]+)<\/\1>/g)) row[tag[1]] = tag[2];
      return row;
    });
  } else {
    const parsed = JSON.parse(text);
    let arr: unknown = parsed;
    if (!Array.isArray(arr)) {
      for (const k of ["data", "records", "result", "rows", "items"]) {
        const v = (parsed as Record<string, unknown>)[k];
        if (Array.isArray(v)) { arr = v; break; }
      }
    }
    if (Array.isArray(arr)) rows = arr as Record<string, unknown>[];
    else if (arr && typeof arr === "object") rows = [arr as Record<string, unknown>];
  }
  if (!rows.length) throw new Error("Busy returned 0 rows. Check the company code, data type and that the endpoint is exporting data.");
  return { rows, columns: Object.keys(rows[0]) };
}

// ─── Dispatcher ───
async function runFetch(
  source: string,
  config: Record<string, string>,
  secrets: Record<string, string>,
  connectorId: string,
  supabase: ReturnType<typeof createClient>,
): Promise<Fetched> {
  switch (source) {
    case "google_sheets": return fetchGoogleSheets(config);
    case "postgresql": return fetchPostgres(config, secrets);
    case "mysql": return fetchMySQL(config, secrets);
    case "airtable": return fetchAirtable(config, secrets);
    case "shopify": return fetchShopify(config, secrets);
    case "aws_s3": return fetchS3(config, secrets);
    case "aws_rds": return fetchPostgres(config, secrets);
    case "aws_redshift": return fetchRedshift(config, secrets);
    case "rest_api": return fetchRestApi(config, secrets);
    case "webhook": return fetchWebhook(connectorId, supabase);
    case "tally": return fetchTally(config);
    case "zoho_books": return fetchZohoBooks(config, secrets);
    case "vyapar": return fetchVyapar(config);
    case "busy": return fetchBusy(config, secrets);
    default: throw new Error(`Unsupported source type: ${source}`);
  }
}

function nextRunFromSchedule(schedule: string): string | null {
  const now = Date.now();
  const map: Record<string, number> = { hourly: 3600e3, daily: 86400e3, weekly: 604800e3 };
  const ms = map[schedule];
  return ms ? new Date(now + ms).toISOString() : null;
}
function genToken(): string {
  return crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "").slice(0, 8);
}

// ─── Main ───
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const action = body.action as string;
    const verified = await getVerifiedUserId(req);
    const userId: string | null = verified?.userId ?? null;
    if (!userId) return json(401, { success: false, error: "Authentication required" });

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SVC = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const ENCRYPTION_KEY = Deno.env.get("SUPABASE_JWKS") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SVC);

    switch (action) {
      case "list": {
        const { data, error } = await supabase.from("live_connectors")
          .select("id,name,source_type,config,schedule,next_run_at,last_run_at,last_status,last_error,last_row_count,is_active,webhook_token,dataset_id,created_at")
          .eq("user_id", userId).order("created_at", { ascending: false });
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true, data });
      }

      case "create": {
        const { name, source_type, config, secrets, schedule } = body;
        if (!name || !source_type) return json(400, { success: false, error: "name + source_type required" });
        const enc = secrets ? await encryptJson(secrets, ENCRYPTION_KEY) : null;
        const token = source_type === "webhook" ? genToken() : null;
        const { data, error } = await supabase.from("live_connectors").insert({
          user_id: userId, name, source_type,
          config: config ?? {}, encrypted_secrets: enc,
          webhook_token: token,
          schedule: schedule || "manual",
          next_run_at: nextRunFromSchedule(schedule || "manual"),
        }).select("*").single();
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true, data });
      }

      case "update": {
        const { id, name, config, secrets, schedule, is_active } = body;
        if (!id) return json(400, { success: false, error: "id required" });
        const patch: Record<string, unknown> = {};
        if (name !== undefined) patch.name = name;
        if (config !== undefined) patch.config = config;
        if (schedule !== undefined) {
          patch.schedule = schedule;
          patch.next_run_at = nextRunFromSchedule(schedule);
        }
        if (typeof is_active === "boolean") patch.is_active = is_active;
        if (secrets) patch.encrypted_secrets = await encryptJson(secrets, ENCRYPTION_KEY);
        const { error } = await supabase.from("live_connectors").update(patch).eq("id", id).eq("user_id", userId);
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true });
      }

      case "delete": {
        const { id } = body;
        if (!id) return json(400, { success: false, error: "id required" });
        const { error } = await supabase.from("live_connectors").delete().eq("id", id).eq("user_id", userId);
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true });
      }

      case "test": {
        // ad-hoc test before saving
        const { source_type, config, secrets } = body;
        try {
          const t0 = Date.now();
          const fetched = await runFetch(source_type, config || {}, secrets || {}, "preview", supabase);
          return json(200, {
            success: true,
            rowCount: fetched.rows.length,
            columns: fetched.columns,
            sampleRows: fetched.rows.slice(0, 5),
            durationMs: Date.now() - t0,
          });
        } catch (err) {
          return json(200, { success: false, error: (err as Error).message });
        }
      }

      case "sync": {
        const { id, triggered_by } = body;
        if (!id) return json(400, { success: false, error: "id required" });
        const { data: conn, error: cErr } = await supabase
          .from("live_connectors").select("*").eq("id", id).eq("user_id", userId).maybeSingle();
        if (cErr || !conn) return json(404, { success: false, error: "Connector not found" });

        await supabase.from("live_connectors").update({ last_status: "running", last_error: null }).eq("id", id);
        const t0 = Date.now();
        try {
          const secrets = conn.encrypted_secrets ? await decryptJson<Record<string, string>>(conn.encrypted_secrets, ENCRYPTION_KEY) : {};
          const fetched = await runFetch(conn.source_type, conn.config as Record<string, string>, secrets, id, supabase);
          const dur = Date.now() - t0;

          // Upsert dataset (one per connector)
          const dsName = `Live: ${conn.name}`;
          let datasetId = conn.dataset_id as string | null;
          if (datasetId) {
            const { data: owned } = await supabase.from("datasets").update({
              raw_data: fetched.rows, columns: fetched.columns,
              row_count: fetched.rows.length, column_count: fetched.columns.length,
              status: "uploaded", updated_at: new Date().toISOString(),
            }).eq("id", datasetId).eq("user_id", userId).select("id");
            // dataset_id is writable by the connector owner, so it only counts when the dataset is theirs.
            if (!owned?.length) datasetId = null;
          }
          if (!datasetId) {
            const { data: ds, error: dErr } = await supabase.from("datasets").insert({
              user_id: userId, name: dsName, original_filename: `${conn.source_type}.json`,
              raw_data: fetched.rows, columns: fetched.columns,
              row_count: fetched.rows.length, column_count: fetched.columns.length,
              status: "uploaded",
            }).select("id").single();
            if (dErr) throw new Error(`Dataset save failed: ${dErr.message}`);
            datasetId = ds.id;
          }

          await supabase.from("live_connectors").update({
            last_status: "success", last_run_at: new Date().toISOString(),
            last_row_count: fetched.rows.length, dataset_id: datasetId,
            next_run_at: nextRunFromSchedule(conn.schedule),
          }).eq("id", id);
          await supabase.from("live_connector_runs").insert({
            connector_id: id, user_id: userId, status: "success",
            row_count: fetched.rows.length, duration_ms: dur,
            triggered_by: triggered_by || "manual",
          });

          return json(200, {
            success: true, rowCount: fetched.rows.length, columns: fetched.columns,
            datasetId, durationMs: dur, sampleRows: fetched.rows.slice(0, 5),
          });
        } catch (err) {
          const msg = (err as Error).message;
          const dur = Date.now() - t0;
          await supabase.from("live_connectors").update({
            last_status: "failed", last_run_at: new Date().toISOString(), last_error: msg,
          }).eq("id", id);
          await supabase.from("live_connector_runs").insert({
            connector_id: id, user_id: userId, status: "failed",
            duration_ms: dur, error: msg, triggered_by: triggered_by || "manual",
          });
          return json(200, { success: false, error: msg });
        }
      }

      case "runs": {
        const { id } = body;
        if (!id) return json(400, { success: false, error: "id required" });
        const { data, error } = await supabase
          .from("live_connector_runs").select("*").eq("connector_id", id).eq("user_id", userId)
          .order("created_at", { ascending: false }).limit(20);
        if (error) return json(500, { success: false, error: error.message });
        return json(200, { success: true, data });
      }

      case "load_dataset": {
        // Returns the latest dataset rows so the frontend can hand them to DataAgent
        const { id } = body;
        if (!id) return json(400, { success: false, error: "id required" });
        const { data: conn } = await supabase.from("live_connectors")
          .select("dataset_id,name").eq("id", id).eq("user_id", userId).maybeSingle();
        if (!conn?.dataset_id) return json(404, { success: false, error: "No dataset yet — run Sync first" });
        const { data: ds, error } = await supabase.from("datasets")
          .select("id,name,raw_data,columns").eq("id", conn.dataset_id).eq("user_id", userId).maybeSingle();
        if (error || !ds) return json(404, { success: false, error: "Dataset not found" });
        return json(200, { success: true, data: ds });
      }

      default:
        return json(400, { success: false, error: `Unknown action: ${action}` });
    }
  } catch (err) {
    console.error("[live-connectors] error:", err);
    return json(500, { success: false, error: (err as Error).message });
  }
});
