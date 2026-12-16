/* ==========================================================================
   Database layer for enquiries.

   Production: Postgres via Netlify DB (Neon). Netlify sets NETLIFY_DATABASE_URL
   when you run `npx netlify db init`. DATABASE_URL works too (any Neon database).
   Local development: an embedded Postgres (PGlite) stored in .data/pglite,
   so the exact same SQL runs on your machine with no setup.
   ========================================================================== */
import { randomBytes } from 'node:crypto';

export const STATUSES = ['new', 'contacted', 'quoted', 'booked', 'closed', 'spam'];
export const TYPES = ['contact', 'booking'];

const SCHEMA = `
CREATE TABLE IF NOT EXISTS inquiries (
  id               BIGSERIAL PRIMARY KEY,
  reference        TEXT NOT NULL UNIQUE,
  type             TEXT NOT NULL CHECK (type IN ('contact', 'booking')),
  status           TEXT NOT NULL DEFAULT 'new'
                   CHECK (status IN ('new', 'contacted', 'quoted', 'booked', 'closed', 'spam')),
  name             TEXT NOT NULL,
  email            TEXT NOT NULL,
  phone            TEXT NOT NULL DEFAULT '',
  country          TEXT NOT NULL DEFAULT '',
  subject          TEXT NOT NULL DEFAULT '',
  message          TEXT NOT NULL DEFAULT '',
  package_slug     TEXT NOT NULL DEFAULT '',
  package_title    TEXT NOT NULL DEFAULT '',
  travel_date      DATE,
  adults           INTEGER NOT NULL DEFAULT 0,
  children         INTEGER NOT NULL DEFAULT 0,
  lodge_style      TEXT NOT NULL DEFAULT '',
  extras           JSONB NOT NULL DEFAULT '[]'::jsonb,
  admin_notes      TEXT NOT NULL DEFAULT '',
  source_page      TEXT NOT NULL DEFAULT '',
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inquiries_created_idx ON inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS inquiries_status_idx ON inquiries (status);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id          BIGSERIAL PRIMARY KEY,
  token_hash  TEXT NOT NULL UNIQUE,
  stage       TEXT NOT NULL DEFAULT 'full',
  key_tag     TEXT NOT NULL,
  ip          TEXT NOT NULL DEFAULT '',
  user_agent  TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen   TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_attempts (
  id          BIGSERIAL PRIMARY KEY,
  ip          TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_attempts_ip_idx ON admin_attempts (ip, created_at DESC);
CREATE TABLE IF NOT EXISTS admin_settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS admin_audit (
  id          BIGSERIAL PRIMARY KEY,
  action      TEXT NOT NULL,
  detail      TEXT NOT NULL DEFAULT '',
  ip          TEXT NOT NULL DEFAULT '',
  user_agent  TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_audit_created_idx ON admin_audit (created_at DESC)
`;
// The last index created above. If it exists the whole schema is in place, so a
// cold start needs one round trip instead of one per statement.
const SCHEMA_MARKER = 'public.admin_audit_created_idx';

let queryFn = null;
let ready = null;

async function connect() {
  const url = process.env.NETLIFY_DATABASE_URL || process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(url);
    return async (text, params = []) => sql.query(text, params);
  }
  if (process.env.NETLIFY && !process.env.NETLIFY_DEV) {
    throw new Error('No database configured. Run `npx netlify db init` or set DATABASE_URL.');
  }
  // Local development only. The module name sits in a variable so the
  // Netlify bundler does not try to package this dev dependency.
  const mod = '@electric-sql/pglite';
  const { PGlite } = await import(mod);
  const db = new PGlite(process.env.PGLITE_DIR || '.data/pglite');
  return async (text, params = []) => (await db.query(text, params)).rows;
}

export async function exec(text, params) {
  if (!ready) {
    ready = (async () => {
      queryFn = await connect();
      const [m] = await queryFn('SELECT to_regclass($1) IS NOT NULL AS ok', [SCHEMA_MARKER]);
      if (m && m.ok) return;
      for (const stmt of SCHEMA.split(';').map((s) => s.trim()).filter(Boolean)) await queryFn(stmt);
    })().catch((e) => { ready = null; throw e; });
  }
  await ready;
  return queryFn(text, params);
}

function makeReference(type) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = randomBytes(6);
  let code = '';
  for (const b of bytes) code += alphabet[b % alphabet.length];
  const yy = String(new Date().getFullYear()).slice(-2);
  return (type === 'booking' ? 'TUG-' : 'TUC-') + yy + code;
}

const COLUMNS = `id, reference, type, status, name, email, phone, country, subject, message,
  package_slug, package_title, to_char(travel_date, 'YYYY-MM-DD') AS travel_date, adults, children,
  lodge_style, extras, admin_notes, source_page, created_at, updated_at`;

export async function createInquiry(rec) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const reference = makeReference(rec.type);
    try {
      const rows = await exec(
        `INSERT INTO inquiries (reference, type, name, email, phone, country, subject, message,
           package_slug, package_title, travel_date, adults, children, lodge_style, extras, source_page)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16)
         RETURNING ${COLUMNS}`,
        [reference, rec.type, rec.name, rec.email, rec.phone, rec.country, rec.subject, rec.message,
          rec.package_slug, rec.package_title, rec.travel_date || null, rec.adults, rec.children,
          rec.lodge_style, JSON.stringify(rec.extras || []), rec.source_page]
      );
      return rows[0];
    } catch (e) {
      // Retry only on a (very unlikely) duplicate reference.
      if (!/duplicate|unique/i.test(String(e && e.message))) throw e;
    }
  }
  throw new Error('Could not create a unique reference');
}

export async function listInquiries({ status = '', type = '', q = '', limit = 50, offset = 0 } = {}) {
  const where = [];
  const params = [];
  if (status && STATUSES.includes(status)) { params.push(status); where.push(`status = $${params.length}`); }
  else where.push(`status <> 'spam'`);
  if (status === 'all') where.pop();
  if (type && TYPES.includes(type)) { params.push(type); where.push(`type = $${params.length}`); }
  if (q) {
    params.push('%' + q.replace(/[%_\\]/g, '\\$&') + '%');
    const p = `$${params.length}`;
    where.push(`(name ILIKE ${p} OR email ILIKE ${p} OR reference ILIKE ${p} OR phone ILIKE ${p}
      OR subject ILIKE ${p} OR message ILIKE ${p} OR package_title ILIKE ${p} OR country ILIKE ${p})`);
  }
  const clause = where.length ? 'WHERE ' + where.join(' AND ') : '';
  params.push(Math.min(Math.max(+limit || 50, 1), 500));
  params.push(Math.max(+offset || 0, 0));
  const rows = await exec(
    `SELECT ${COLUMNS}, count(*) OVER () AS total FROM inquiries ${clause}
     ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  const total = rows.length ? Number(rows[0].total) : 0;
  return { total, items: rows.map(({ total: _t, ...r }) => r) };
}

export async function getInquiry(id) {
  const rows = await exec(`SELECT ${COLUMNS} FROM inquiries WHERE id = $1`, [id]);
  return rows[0] || null;
}

export async function updateInquiry(id, { status, admin_notes }) {
  const sets = [];
  const params = [];
  if (status !== undefined) { params.push(status); sets.push(`status = $${params.length}`); }
  if (admin_notes !== undefined) { params.push(admin_notes); sets.push(`admin_notes = $${params.length}`); }
  if (!sets.length) return getInquiry(id);
  params.push(id);
  const rows = await exec(
    `UPDATE inquiries SET ${sets.join(', ')}, updated_at = now() WHERE id = $${params.length} RETURNING ${COLUMNS}`,
    params
  );
  return rows[0] || null;
}

export async function deleteInquiry(id) {
  const rows = await exec(`DELETE FROM inquiries WHERE id = $1 RETURNING id`, [id]);
  return rows.length > 0;
}

export async function stats() {
  const rows = await exec(
    `SELECT status, type, count(*)::int AS n,
            count(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS week
     FROM inquiries GROUP BY status, type`
  );
  const out = { total: 0, week: 0, byStatus: {}, byType: {} };
  STATUSES.forEach((s) => { out.byStatus[s] = 0; });
  TYPES.forEach((t) => { out.byType[t] = 0; });
  for (const r of rows) {
    out.byStatus[r.status] += r.n;
    if (r.status !== 'spam') { out.total += r.n; out.week += r.week; out.byType[r.type] += r.n; }
  }
  return out;
}
