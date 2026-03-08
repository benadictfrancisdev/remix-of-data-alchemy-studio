import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

interface ConnectorRequest {
  type: 'google_sheets' | 'csv_url' | 'json_api' | 'airtable' | 'notion' | 'webhook' | 's3' | 'database';
  config: Record<string, string>;
}

function parseCSV(csvText: string, hasHeaders = true): Record<string, unknown>[] {
  const lines = csvText.trim().split('\n');
  if (lines.length === 0) return [];

  const headers = hasHeaders
    ? lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
    : lines[0].split(',').map((_, i) => `column_${i + 1}`);

  const dataStart = hasHeaders ? 1 : 0;
  const data: Record<string, unknown>[] = [];

  for (let i = dataStart; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
    const row: Record<string, unknown> = {};
    headers.forEach((header, idx) => {
      const v = values[idx] || '';
      const n = parseFloat(v);
      row[header] = !isNaN(n) && v !== '' ? n : v;
    });
    data.push(row);
  }
  return data;
}

function extractSpreadsheetId(url: string): string | null {
  const m = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return m ? m[1] : null;
}

function getAtPath(obj: unknown, path: string): unknown {
  if (!path) return obj;
  let cur: unknown = obj;
  for (const p of path.split('.')) {
    if (cur && typeof cur === 'object' && p in cur) {
      cur = (cur as Record<string, unknown>)[p];
    } else return null;
  }
  return cur;
}

async function fetchGoogleSheets(config: Record<string, string>) {
  const { url, sheet } = config;
  if (!url) throw new Error('Spreadsheet URL is required');
  const id = extractSpreadsheetId(url);
  if (!id) throw new Error('Invalid Google Sheets URL');
  const sheetName = sheet || 'Sheet1';
  const exportUrl = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
  const res = await fetch(exportUrl);
  if (!res.ok) throw new Error(`Failed to fetch Google Sheet: ${res.status} - Make sure the sheet is publicly shared`);
  return parseCSV(await res.text(), true);
}

async function fetchCSVUrl(config: Record<string, string>) {
  const { url, hasHeaders } = config;
  if (!url) throw new Error('CSV URL is required');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch CSV: ${res.status} ${res.statusText}`);
  return parseCSV(await res.text(), hasHeaders !== 'false');
}

async function fetchJsonApi(config: Record<string, string>) {
  const { url, method, apiKey, jsonPath } = config;
  if (!url) throw new Error('API URL is required');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
  const res = await fetch(url, { method: method || 'GET', headers });
  if (!res.ok) throw new Error(`API request failed: ${res.status} ${res.statusText}`);
  const data = await res.json();
  let result = jsonPath ? getAtPath(data, jsonPath) : data;
  if (!Array.isArray(result)) {
    if (typeof result === 'object' && result !== null) result = [result];
    else throw new Error('API response is not an array or object');
  }
  return result as Record<string, unknown>[];
}

async function fetchAirtable(config: Record<string, string>) {
  const { baseId, tableId, apiKey } = config;
  if (!baseId || !tableId) throw new Error('Airtable Base ID and Table ID are required');
  if (!apiKey) throw new Error('Airtable API key is required');
  const res = await fetch(`https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`, {
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`Airtable request failed: ${res.status}`);
  const data = await res.json();
  return (data.records || []).map((r: { id: string; createdTime: string; fields: Record<string, unknown> }) => ({
    _airtable_id: r.id, _created_time: r.createdTime, ...r.fields,
  }));
}

async function fetchNotion(config: Record<string, string>) {
  const { databaseId, apiKey } = config;
  if (!databaseId) throw new Error('Notion Database ID is required');
  if (!apiKey) throw new Error('Notion API key is required');
  const res = await fetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Notion-Version': '2022-06-28' },
    body: JSON.stringify({}),
  });
  if (!res.ok) throw new Error(`Notion request failed: ${res.status}`);
  const data = await res.json();
  return (data.results || []).map((page: { id: string; properties: Record<string, unknown> }) => {
    const row: Record<string, unknown> = { _notion_id: page.id };
    for (const [key, prop] of Object.entries(page.properties)) {
      const pv = prop as Record<string, unknown>;
      const type = pv.type as string;
      switch (type) {
        case 'title': case 'rich_text':
          row[key] = (pv[type] as Array<{ plain_text: string }>)?.map(t => t.plain_text).join('') || ''; break;
        case 'number': row[key] = pv.number; break;
        case 'select': row[key] = (pv.select as { name: string })?.name || ''; break;
        case 'multi_select': row[key] = (pv.multi_select as Array<{ name: string }>)?.map(s => s.name).join(', ') || ''; break;
        case 'date': row[key] = (pv.date as { start: string })?.start || ''; break;
        case 'checkbox': row[key] = pv.checkbox; break;
        case 'url': row[key] = pv.url; break;
        case 'email': row[key] = pv.email; break;
        default: row[key] = JSON.stringify(pv[type]);
      }
    }
    return row;
  });
}

async function fetchWebhookData(config: Record<string, string>) {
  const { webhookId, limit, userId } = config;
  if (!webhookId) throw new Error('Webhook ID is required');
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  let query = supabase.from('webhook_data').select('payload, received_at, source_ip')
    .eq('webhook_id', webhookId).order('received_at', { ascending: false }).limit(parseInt(limit) || 100);
  if (userId) query = query.eq('user_id', userId);
  const { data, error } = await query;
  if (error) throw new Error(`Failed to fetch webhook data: ${error.message}`);
  return (data || []).map(row => ({
    ...(typeof row.payload === 'object' ? row.payload : { data: row.payload }),
    _received_at: row.received_at, _source_ip: row.source_ip,
  }));
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, config }: ConnectorRequest = await req.json();
    console.log(`Connector request: type=${type}`);

    let data: Record<string, unknown>[];
    switch (type) {
      case 'google_sheets': data = await fetchGoogleSheets(config); break;
      case 'csv_url': data = await fetchCSVUrl(config); break;
      case 'json_api': data = await fetchJsonApi(config); break;
      case 'airtable': data = await fetchAirtable(config); break;
      case 'notion': data = await fetchNotion(config); break;
      case 'webhook': data = await fetchWebhookData(config); break;
      default: throw new Error(`Unsupported connector type: ${type}`);
    }

    console.log(`Fetched ${data.length} records`);
    return new Response(JSON.stringify({
      success: true, data, count: data.length,
      columns: data.length > 0 ? Object.keys(data[0]) : [],
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    console.error('fetch-connector-data error:', msg);
    return new Response(JSON.stringify({ success: false, error: msg }), {
      status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
