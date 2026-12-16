/* Small helpers shared by every function. */
import { createHmac, timingSafeEqual, createHash } from 'node:crypto';

const BASE_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};

export function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...BASE_HEADERS, ...extra } });
}

export async function readJson(req, maxBytes = 20000) {
  const text = await req.text();
  if (text.length > maxBytes) throw Object.assign(new Error('Request too large'), { status: 413 });
  try { return JSON.parse(text || '{}'); }
  catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
}

export function handleError(err) {
  const status = err && err.status ? err.status : 500;
  if (status >= 500) console.error(err);
  return json(status, { error: status >= 500 ? 'Something went wrong. Please try again.' : err.message });
}

/* ---------------------------------------------------------------------------
   Admin sessions: a signed token in an HttpOnly cookie.
   ADMIN_PASSWORD  - the portal password (required)
   ADMIN_SESSION_SECRET - long random string used to sign sessions (recommended;
                          falls back to a key derived from the password)
   --------------------------------------------------------------------------- */
const COOKIE = 'tu_admin';
const SESSION_HOURS = 12;

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (s && s.length >= 16) return s;
  const pw = process.env.ADMIN_PASSWORD || '';
  return createHash('sha256').update('trek-uganda-session:' + pw).digest('hex');
}

function sign(payload) {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}

function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) { timingSafeEqual(ab, ab); return false; }
  return timingSafeEqual(ab, bb);
}

export function passwordConfigured() {
  return (process.env.ADMIN_PASSWORD || '').length >= 8;
}

export function checkPassword(input) {
  const pw = process.env.ADMIN_PASSWORD || '';
  if (pw.length < 8) return false;
  // Compare hashes so length differences leak nothing.
  const h = (v) => createHash('sha256').update(String(v)).digest('hex');
  return safeEqual(h(input), h(pw));
}

export function sessionCookie(req) {
  const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
  const payload = Buffer.from(JSON.stringify({ exp })).toString('base64url');
  const token = payload + '.' + sign(payload);
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${token}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${secure}`;
}

export function clearCookie() {
  return `${COOKIE}=; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=0`;
}

export function isAuthed(req) {
  const raw = req.headers.get('cookie') || '';
  const m = raw.match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (!m) return false;
  const [payload, sig] = m[1].split('.');
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false;
  try { return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now(); }
  catch { return false; }
}

/* Requests that change data must come from the portal's own scripts. */
export function sameOriginWrite(req) {
  if (req.method === 'GET' || req.method === 'HEAD') return true;
  return req.headers.get('x-requested-with') === 'trek-admin';
}
