// Outbound requests to addresses a caller chose (connector URLs, database hosts).
// Only public internet addresses are allowed: loopback, private, link-local and
// cloud-metadata ranges are refused, and every redirect hop is checked again.

export class UnsafeDestinationError extends Error {
  constructor(message = "That address is not allowed. Use a public internet address.") {
    super(message);
    this.name = "UnsafeDestinationError";
  }
}

const BLOCKED_NAMES = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|localdomain)$/i;

function parseIPv4(s: string): number[] | null {
  const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const o = m.slice(1).map(Number);
  return o.every((n) => n <= 255) ? o : null;
}

export function isPublicIPv4(o: number[]): boolean {
  const [a, b, c] = o;
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 100 && b >= 64 && b <= 127) return false; // carrier-grade NAT
  if (a === 169 && b === 254) return false; // link-local and cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return false;
  if (a === 198 && (b === 18 || b === 19)) return false;
  if (a === 198 && b === 51 && c === 100) return false;
  if (a === 203 && b === 0 && c === 113) return false;
  return true;
}

// Only global unicast (2000::/3) is public; that excludes loopback, unique-local,
// link-local, multicast and IPv4-mapped forms. 6to4 and documentation are excluded too.
export function isPublicIPv6(ip: string): boolean {
  const first = parseInt(ip.toLowerCase().split(":")[0] || "0", 16);
  if (!(first >= 0x2000 && first <= 0x3fff)) return false;
  if (first === 0x2002) return false;
  if (/^2001:0?db8(:|$)/i.test(ip)) return false;
  return true;
}

export function isPublicAddress(ip: string): boolean {
  const v4 = parseIPv4(ip);
  if (v4) return isPublicIPv4(v4);
  return ip.includes(":") ? isPublicIPv6(ip) : false;
}

async function resolveAll(host: string): Promise<string[]> {
  const out: string[] = [];
  let failures = 0;
  for (const type of ["A", "AAAA"] as const) {
    try { out.push(...(await Deno.resolveDns(host, type))); } catch { failures++; }
  }
  if (out.length || failures < 2) return out;
  // Resolver unavailable in this runtime: ask a public resolver instead.
  for (const type of ["A", "AAAA"]) {
    try {
      const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${type}`, {
        headers: { accept: "application/dns-json" },
      });
      if (!r.ok) continue;
      const j = await r.json();
      for (const a of j.Answer ?? []) if (a.type === 1 || a.type === 28) out.push(String(a.data));
    } catch { /* fall through to refusal */ }
  }
  return out;
}

/** Throws unless `host` (name or literal address) points only at public addresses. */
export async function assertPublicHost(rawHost: unknown): Promise<string> {
  if (typeof rawHost !== "string" || !rawHost.trim() || rawHost.length > 253) throw new UnsafeDestinationError();
  let host = rawHost.trim();
  if (/[\s/@?#\\]/.test(host)) throw new UnsafeDestinationError();
  try {
    // The URL parser normalises decimal, hex and octal forms of an IPv4 address.
    host = new URL(`http://${host.includes(":") && !host.startsWith("[") ? `[${host}]` : host}`).hostname;
  } catch { throw new UnsafeDestinationError(); }
  host = host.replace(/^\[|\]$/g, "").replace(/\.$/, "").toLowerCase();
  if (!host || BLOCKED_NAMES.test(host)) throw new UnsafeDestinationError();
  if (parseIPv4(host) || host.includes(":")) {
    if (!isPublicAddress(host)) throw new UnsafeDestinationError();
    return host;
  }
  if (!host.includes(".")) throw new UnsafeDestinationError();
  const addrs = await resolveAll(host);
  if (!addrs.length || !addrs.every(isPublicAddress)) throw new UnsafeDestinationError();
  return host;
}

/** Throws unless `raw` is an http(s) URL without embedded credentials on a public host. */
export async function assertPublicUrl(raw: unknown): Promise<URL> {
  let url: URL;
  try { url = new URL(String(raw ?? "").trim()); } catch { throw new UnsafeDestinationError("Enter a full web address starting with https://"); }
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new UnsafeDestinationError();
  if (url.username || url.password) throw new UnsafeDestinationError();
  await assertPublicHost(url.hostname);
  return url;
}

/** fetch() for caller-chosen URLs: validates the destination and each redirect hop. */
export async function safeFetch(raw: string | URL, init: RequestInit = {}, maxRedirects = 3): Promise<Response> {
  let url = await assertPublicUrl(String(raw));
  let current: RequestInit = { ...init, redirect: "manual" };
  for (let hop = 0; ; hop++) {
    const res = await fetch(url, current);
    if (res.status < 300 || res.status >= 400 || res.status === 304) return res;
    const location = res.headers.get("location");
    if (!location) return res;
    try { await res.body?.cancel(); } catch { /* already consumed */ }
    if (hop >= maxRedirects) throw new UnsafeDestinationError("Too many redirects from that address.");
    const next = await assertPublicUrl(new URL(location, url).toString());
    const keepBody = res.status === 307 || res.status === 308;
    const headers = new Headers(current.headers ?? {});
    if (next.origin !== url.origin) {
      // Credentials are for the address the user entered, not wherever it redirects.
      for (const h of [...headers.keys()]) if (!["accept", "content-type"].includes(h.toLowerCase())) headers.delete(h);
    }
    current = keepBody
      ? { ...current, headers }
      : { ...current, headers, method: "GET", body: undefined };
    url = next;
  }
}
