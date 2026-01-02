import 'dotenv/config';

const API_KEY = process.env.AIRTABLE_API_KEY;
const BASE_ID = process.env.AIRTABLE_BASE_ID;
const TABLE_NAME = process.env.AIRTABLE_TABLE_NAME;

if (!API_KEY) {
  console.error('Missing AIRTABLE_API_KEY. Put it in .env (not in code).');
  process.exit(1);
}

async function airtableGet(path) {
  const url = `https://api.airtable.com/v0${path}`;
  const resp = await fetch(url, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  const text = await resp.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!resp.ok) {
    const msg = json?.error?.message || json?.error || text || `${resp.status} ${resp.statusText}`;
    throw new Error(`${resp.status} ${resp.statusText}: ${msg}`);
  }

  return json;
}

async function listBases() {
  const bases = [];
  let offset;

  while (true) {
    const q = offset ? `?offset=${encodeURIComponent(offset)}` : '';
    const data = await airtableGet(`/meta/bases${q}`);
    if (Array.isArray(data?.bases)) bases.push(...data.bases);
    if (!data?.offset) break;
    offset = data.offset;
  }

  console.log(`\nBases accessible to this token: ${bases.length}`);
  for (const b of bases) {
    console.log(`- ${b.name}  (${b.id})`);
  }
}

function summarizeField(f) {
  const base = `${f.name}  [${f.type}]`;
  // Include hints for linked/lookup/formula types.
  if (f.type === 'multipleRecordLinks') {
    const linked = f.options?.linkedTableId ? ` → ${f.options.linkedTableId}` : '';
    return `${base}${linked}`;
  }
  if (f.type === 'multipleLookupValues') {
    const from = f.options?.recordLinkFieldId ? ` via ${f.options.recordLinkFieldId}` : '';
    const inner = f.options?.result?.type ? ` result=${f.options.result.type}` : '';
    return `${base}${from}${inner}`;
  }
  if (f.type === 'formula') {
    return `${base} (formula)`;
  }
  if (f.type === 'rollup') {
    return `${base} (rollup)`;
  }
  return base;
}

async function listTables(baseId) {
  const data = await airtableGet(`/meta/bases/${encodeURIComponent(baseId)}/tables`);
  const tables = data?.tables || [];

  console.log(`\nTables in base ${baseId}: ${tables.length}`);
  for (const t of tables) {
    console.log(`- ${t.name}  (${t.id})`);
  }

  if (TABLE_NAME) {
    const match = tables.find((t) => t.name === TABLE_NAME);
    console.log(`\nConfigured AIRTABLE_TABLE_NAME=${TABLE_NAME}`);
    console.log(match ? '✓ Table name matches.' : '✗ Table name not found in this base (check spelling/case).');

    if (match) {
      console.log(`\nFields in table "${match.name}":`);
      const fields = match.fields || [];
      for (const f of fields) {
        console.log(`- ${summarizeField(f)}`);
      }

      console.log('\nTip: if Foundations/Phase are linked records, add Lookup fields on Features that return the linked record name/code (e.g. F0-F4, P0-P10).');
    }
  }
}

async function main() {
  try {
    await listBases();
    if (BASE_ID) {
      await listTables(BASE_ID);
    } else {
      console.log('\nTip: set AIRTABLE_BASE_ID in .env to also list tables for that base.');
    }
    console.log('\nDone.');
  } catch (e) {
    console.error(`\nAirtable inspect failed: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  }
}

main();
