import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3001);
const CACHE_TTL = Number(process.env.CACHE_TTL_MS || 60_000);

const app = express();
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

// Serve static files from dist directory
app.use(express.static(path.join(__dirname, 'dist')));

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID;
const AIRTABLE_TABLE_NAME = process.env.AIRTABLE_TABLE_NAME || 'Features';
const AIRTABLE_VIEW = process.env.AIRTABLE_VIEW || undefined;

if (!AIRTABLE_API_KEY || !AIRTABLE_BASE_ID) {
  console.error('❌ Missing AIRTABLE_API_KEY or AIRTABLE_BASE_ID in environment');
  console.error('Create a .env file in the project root with:');
  console.error('AIRTABLE_API_KEY=your_token');
  console.error('AIRTABLE_BASE_ID=appXXXXXXXXXXXXXX');
  console.error('AIRTABLE_TABLE_NAME=Features');
  process.exit(1);
}

let cachedData = null;
let cacheTime = 0;

function normalizePhase(value) {
  if (!value) return null;
  const s = String(value);
  const m = s.match(/P(10|[0-9])/i);
  return m ? `P${m[1]}` : s;
}

function normalizeFoundationList(value) {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : [value];
  const out = [];
  for (const v of arr) {
    const s = String(v);
    const m = s.match(/F(\d{1,2})/i);
    if (m) out.push(`F${parseInt(m[1], 10)}`);
  }
  return Array.from(new Set(out));
}

function looksLikeRecordId(v) {
  return typeof v === 'string' && /^rec[a-zA-Z0-9]{8,}$/.test(v);
}

function pickFirstStringOrNull(v) {
  if (!v) return null;
  if (Array.isArray(v)) {
    const first = v.find((x) => typeof x === 'string' && x.trim().length > 0);
    return first ? String(first) : null;
  }
  return typeof v === 'string' ? v : null;
}

function tryFindLookupArray(fields, keyword, matcher) {
  // Find a field that isn't the base linked field, and whose values look like what we need.
  const candidates = Object.entries(fields)
    .filter(([k, v]) => k.toLowerCase().includes(keyword))
    .map(([k, v]) => ({ k, v }));

  for (const { k, v } of candidates) {
    if (!Array.isArray(v)) continue;
    if (v.some((x) => typeof x === 'string' && matcher(x))) {
      return v;
    }
  }
  return null;
}

function pickFoundations(fields) {
  const raw = fields['Foundations'];
  // If it's already a list of F0/F1/F2, great.
  const direct = normalizeFoundationList(raw);
  if (direct.length) return direct;

  // If it's linked-record IDs, try to find a lookup field in Features that contains the foundation codes/names.
  if (Array.isArray(raw) && raw.some(looksLikeRecordId)) {
    const lookup = tryFindLookupArray(fields, 'foundation', (x) => /F\d{1,2}/i.test(String(x)));
    const fromLookup = normalizeFoundationList(lookup);
    if (fromLookup.length) return fromLookup;
  }

  return [];
}

function pickPhase(fields) {
  const raw = fields['Phase Bucket'] ?? fields['Phase'];
  const direct = normalizePhase(raw);
  if (direct && /^P(10|[0-9])$/.test(direct)) return direct;

  // Linked record -> try lookup/formula fields.
  if (Array.isArray(raw) && raw.some(looksLikeRecordId)) {
    const lookup = tryFindLookupArray(fields, 'phase', (x) => /P(10|[0-9])/i.test(String(x)));
    const s = pickFirstStringOrNull(lookup);
    return normalizePhase(s);
  }

  return direct;
}

function pickFoundationRequired(fields) {
  const raw = fields['Foundation Required'];
  const direct = normalizeFoundationList(raw)[0] || (typeof raw === 'string' ? raw : null);
  if (direct && /F\d{1,2}/i.test(String(direct))) return normalizeFoundationList(direct)[0];

  if (Array.isArray(raw) && raw.some(looksLikeRecordId)) {
    const lookup = tryFindLookupArray(fields, 'foundation', (x) => /F\d{1,2}/i.test(String(x)));
    const s = pickFirstStringOrNull(lookup);
    const norm = normalizeFoundationList(s)[0];
    return norm || null;
  }

  return direct;
}

async function fetchAllAirtableRecords() {
  const tablePath = encodeURIComponent(AIRTABLE_TABLE_NAME);
  const baseUrl = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${tablePath}`;

  const records = [];
  let offset = undefined;

  while (true) {
    const params = new URLSearchParams();
    if (AIRTABLE_VIEW) params.set('view', AIRTABLE_VIEW);
    if (offset) params.set('offset', offset);

    // Important: do NOT pass fields[] unless you are 100% sure every field exists.
    // Airtable returns 422 UNKNOWN_FIELD_NAME otherwise.

    const url = `${baseUrl}?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${AIRTABLE_API_KEY}`,
      },
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`Airtable API error: ${response.status} ${response.statusText}${text ? ` - ${text}` : ''}`);
    }

    const data = await response.json();
    if (Array.isArray(data.records)) records.push(...data.records);
    if (!data.offset) break;
    offset = data.offset;
  }

  return records;
}

const FOUNDATIONS_TABLE_NAME = process.env.AIRTABLE_FOUNDATIONS_TABLE_NAME || 'Foundations';
const PHASES_TABLE_NAME = process.env.AIRTABLE_PHASES_TABLE_NAME || 'Phases';
const FOUNDATIONS_CODE_FIELD = process.env.AIRTABLE_FOUNDATIONS_CODE_FIELD || 'Foundation';
const PHASES_CODE_FIELD = process.env.AIRTABLE_PHASES_CODE_FIELD || 'Phase';

async function fetchSingleRecord(tableName, recordId) {
  const tablePath = encodeURIComponent(tableName);
  // Don't use fields[] parameter - it can cause INVALID_REQUEST errors with some Airtable setups.
  const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${tablePath}/${recordId}`;

  const resp = await fetch(url, {
    headers: { Authorization: `Bearer ${AIRTABLE_API_KEY}` },
  });

  if (!resp.ok) {
    const text = await resp.text().catch(() => '');
    throw new Error(`Airtable record fetch failed (${tableName}/${recordId}): ${resp.status} ${resp.statusText}${text ? ` - ${text}` : ''}`);
  }

  return await resp.json();
}

async function resolveLinkedCodes({ tableName, ids, codeField, regex }) {
  const out = new Map();
  const unique = Array.from(new Set(ids.filter(Boolean)));

  await Promise.all(
    unique.map(async (id) => {
      if (out.has(id)) return;
      try {
        const rec = await fetchSingleRecord(tableName, id);
        const fields = rec?.fields || {};
        const raw = fields[codeField];
        const s = Array.isArray(raw) ? String(raw[0] ?? '') : raw ? String(raw) : '';
        const m = s.match(regex);
        if (m) out.set(id, m[0].toUpperCase());
      } catch (err) {
        console.error(`Failed to resolve ${tableName}/${id}:`, err.message);
      }
    })
  );

  return out;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/features', async (_req, res) => {
  try {
    if (cachedData && Date.now() - cacheTime < CACHE_TTL) {
      return res.json({ features: cachedData, cached: true });
    }

    console.log(`Fetching Airtable: base=${AIRTABLE_BASE_ID} table=${AIRTABLE_TABLE_NAME}${AIRTABLE_VIEW ? ` view=${AIRTABLE_VIEW}` : ''}`);

    const records = await fetchAllAirtableRecords();

    // If Features uses linked-record fields for Phases/Foundations, Airtable returns record IDs.
    // Resolve those IDs to codes by fetching from the linked tables.
    const foundationIds = [];
    const foundationReqIds = [];
    const phaseIds = [];

    for (const r of records) {
      const fields = r.fields || {};
      const fds = fields['Foundations'];
      if (Array.isArray(fds)) {
        for (const v of fds) if (looksLikeRecordId(v)) foundationIds.push(v);
      }
      const fr = fields['Foundation Required'];
      if (Array.isArray(fr)) {
        for (const v of fr) if (looksLikeRecordId(v)) foundationReqIds.push(v);
      }
      const ph = fields['Phase Bucket'] ?? fields['Phase'];
      if (Array.isArray(ph)) {
        for (const v of ph) if (looksLikeRecordId(v)) phaseIds.push(v);
      }
    }

    const foundationMap = await resolveLinkedCodes({
      tableName: FOUNDATIONS_TABLE_NAME,
      ids: [...foundationIds, ...foundationReqIds],
      codeField: FOUNDATIONS_CODE_FIELD,
      regex: /F\d{1,2}/i,
    });

    const phaseMap = await resolveLinkedCodes({
      tableName: PHASES_TABLE_NAME,
      ids: phaseIds,
      codeField: PHASES_CODE_FIELD,
      regex: /P(10|[0-9])/i,
    });

    const features = records
      .map((record) => {
        const fields = record.fields || {};

        let foundations = pickFoundations(fields);
        if (!foundations.length && Array.isArray(fields['Foundations'])) {
          foundations = fields['Foundations']
            .filter(looksLikeRecordId)
            .map((id) => foundationMap.get(id))
            .filter(Boolean);
        }

        let foundationRequired = pickFoundationRequired(fields);
        if (!foundationRequired && Array.isArray(fields['Foundation Required'])) {
          const id = fields['Foundation Required'].find(looksLikeRecordId);
          if (id) foundationRequired = foundationMap.get(id) || null;
        }

        let phase = pickPhase(fields);
        if ((!phase || !/^P(10|[0-9])$/.test(String(phase))) && Array.isArray(fields['Phase Bucket'])) {
          const id = fields['Phase Bucket'].find(looksLikeRecordId);
          if (id) phase = phaseMap.get(id) || phase;
        }

        return {
          id: record.id,
          name: fields['Feature Name'] || 'Unnamed',
          detail: fields['Feature Detail'] || '',
          foundations,
          foundationRequired,
          phase,
          status: fields['Status'] ? String(fields['Status']) : 'Backlog',
          capability: fields['Capability Area'] || '',
          owner: fields['Owner'] || '',
        };
      })
      .filter((f) => Boolean(f.name));

    cachedData = features;
    cacheTime = Date.now();

    res.json({ features, cached: false });
  } catch (error) {
    console.error('❌ /api/features error:', error);
    res.status(500).json({ error: 'Failed to fetch from Airtable', message: error instanceof Error ? error.message : 'Unknown error' });
  }
});

app.post('/api/refresh', async (_req, res) => {
  cachedData = null;
  cacheTime = 0;
  res.json({ ok: true });
});

// Catch-all route for SPA - must be after API routes
app.use((_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 VisionFlow backend running on http://localhost:${PORT}`);
});
