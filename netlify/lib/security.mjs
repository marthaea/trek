/* ==========================================================================
   Admin security: password check, server-side sessions, sign-in lockout,
   two-step verification (authenticator app codes + recovery codes) and the
   activity log.

   Environment variables
     ADMIN_PASSWORD        portal password (required, at least 8 characters)
     ADMIN_SESSION_SECRET  long random string (required for two-step verification);
                           it encrypts the authenticator key stored in the database
     ADMIN_SKIP_2FA=true   emergency only: sign in with the password alone if the
                           phone and recovery codes are lost. Remove it afterwards.

   Changing ADMIN_PASSWORD or ADMIN_SESSION_SECRET signs every device out.
   ========================================================================== */
import { createHash, createHmac, randomBytes, timingSafeEqual, scryptSync, createCipheriv, createDecipheriv } from 'node:crypto';
import { exec } from './db.mjs';

export const MAX_FAILS = 5;        // wrong passwords or codes per network...
export const LOCK_MINUTES = 15;    // ...within this window lock sign-in for this long
export const IDLE_MINUTES = 120;   // signed out after 2 hours without activity
export const SESSION_HOURS = 12;   // and after 12 hours at most
const MFA_MINUTES = 5;             // time allowed to enter the code after the password

const sha256 = (v) => createHash('sha256').update(String(v)).digest('hex');

function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) { timingSafeEqual(ab, ab); return false; }
  return timingSafeEqual(ab, bb);
}

/* ---------- Request details ---------- */
export function clientIp(req, context) {
  return String((context && context.ip) || req.headers.get('x-nf-client-connection-ip') ||
    (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown').slice(0, 64);
}
const userAgent = (req) => (req.headers.get('user-agent') || '').slice(0, 250);
const isHttps = (req) => new URL(req.url).protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';

/* ---------- Password and server secret ---------- */
const password = () => process.env.ADMIN_PASSWORD || '';
export const passwordConfigured = () => password().length >= 8;
export const strongSecret = () => (process.env.ADMIN_SESSION_SECRET || '').length >= 16;
export const skipTwoFactor = () => /^(1|true|yes)$/i.test(process.env.ADMIN_SKIP_2FA || '');

export function checkPassword(input) {
  if (!passwordConfigured()) return false;
  return safeEqual(sha256(input || ''), sha256(password())); // equal lengths: nothing leaks
}

function serverSecret() {
  return strongSecret() ? process.env.ADMIN_SESSION_SECRET : sha256('trek-uganda-session:' + password());
}

// Stored on each session. It changes when the password or secret changes, which
// signs every device out. scrypt keeps the password safe even if the table leaks.
let tagCache = null;
function keyTag() {
  const k = serverSecret() + '\u0000' + password();
  if (!tagCache || tagCache.k !== k) {
    tagCache = { k, v: scryptSync(password(), 'trek-tag:' + serverSecret(), 16, { N: 16384 }).toString('hex') };
  }
  return tagCache.v;
}

/* ---------- Encryption for the authenticator key ---------- */
const encKey = () => createHash('sha256').update('trek-2fa-key:' + serverSecret()).digest();
function encrypt(text) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', encKey(), iv);
  const data = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString('base64url')).join('.');
}
function decrypt(blob) {
  try {
    const [iv, tag, data] = String(blob).split('.').map((s) => Buffer.from(s, 'base64url'));
    const d = createDecipheriv('aes-256-gcm', encKey(), iv);
    d.setAuthTag(tag);
    return Buffer.concat([d.update(data), d.final()]).toString('utf8');
  } catch { return null; }
}

/* ---------- Cookies ---------- */
// "__Host-" cookies can only be set over HTTPS by this exact site, for the whole site.
const cookieName = (req) => (isHttps(req) ? '__Host-tu_admin' : 'tu_admin_dev');

function readToken(req) {
  const raw = req.headers.get('cookie') || '';
  const m = raw.match(new RegExp('(?:^|;\\s*)' + cookieName(req).replace(/[-_]/g, '\\$&') + '=([A-Za-z0-9_-]{20,100})(?:;|$)'));
  return m ? m[1] : '';
}
function setCookie(req, token, maxAge) {
  return `${cookieName(req)}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${isHttps(req) ? '; Secure' : ''}`;
}
export const clearCookie = (req) => setCookie(req, '', 0);

/* ---------- Sessions (kept in the database, so signing out really ends them) ---------- */
export async function createSession(req, context, stage) {
  const token = randomBytes(32).toString('base64url');
  const minutes = stage === 'mfa' ? MFA_MINUTES : SESSION_HOURS * 60;
  const rows = await exec(
    `INSERT INTO admin_sessions (token_hash, stage, key_tag, ip, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, $5, now() + make_interval(mins => $6::int)) RETURNING id`,
    [sha256(token), stage, keyTag(), clientIp(req, context), userAgent(req), minutes]
  );
  prune().catch(() => {});
  return { id: rows[0].id, cookie: setCookie(req, token, minutes * 60) };
}

export async function getSession(req) {
  const token = readToken(req);
  if (!token) return null;
  const rows = await exec(
    `SELECT id, stage, key_tag,
            last_seen < now() - make_interval(mins => $2::int) AS idle,
            last_seen < now() - interval '1 minute' AS stale
     FROM admin_sessions WHERE token_hash = $1 AND expires_at > now()`,
    [sha256(token), IDLE_MINUTES]
  );
  const s = rows[0];
  if (!s) return null;
  if (!safeEqual(s.key_tag, keyTag()) || (s.stage === 'full' && s.idle)) {
    await deleteSession(s.id);
    return null;
  }
  if (s.stage === 'full' && s.stale) await exec('UPDATE admin_sessions SET last_seen = now() WHERE id = $1', [s.id]);
  return { id: Number(s.id), stage: s.stage };
}

// A fully signed-in session (password, plus the code when two-step is on).
export async function requireAdmin(req) {
  const s = await getSession(req);
  return s && s.stage === 'full' ? s : null;
}

export async function deleteSession(id) {
  await exec('DELETE FROM admin_sessions WHERE id = $1', [id]);
}
export async function deleteOtherSessions(keepId) {
  const rows = await exec('DELETE FROM admin_sessions WHERE id <> $1 RETURNING id', [keepId]);
  return rows.length;
}
export async function listSessions() {
  return exec(
    `SELECT id, ip, user_agent, created_at, last_seen FROM admin_sessions
     WHERE stage = 'full' AND expires_at > now() AND last_seen > now() - make_interval(mins => $1::int)
     ORDER BY last_seen DESC`, [IDLE_MINUTES]);
}

/* ---------- Lockout after repeated wrong passwords or codes ---------- */
export async function lockStatus(ip) {
  const rows = await exec(
    `SELECT created_at, ceil(extract(epoch FROM (created_at + make_interval(mins => $2::int) - now())) / 60)::int AS wait
     FROM admin_attempts WHERE ip = $1 AND created_at > now() - make_interval(mins => $2::int)
     ORDER BY created_at DESC`, [ip, LOCK_MINUTES]);
  if (rows.length >= MAX_FAILS) {
    return { locked: true, minutes: Math.max(1, rows[MAX_FAILS - 1].wait), left: 0 };
  }
  return { locked: false, minutes: 0, left: MAX_FAILS - rows.length };
}
export const lockMessage = (m) => `Too many wrong attempts. For your safety, sign-in is paused for ${m} minute${m === 1 ? '' : 's'}.`;

export async function recordFailure(req, context, what) {
  const ip = clientIp(req, context);
  await exec('INSERT INTO admin_attempts (ip) VALUES ($1)', [ip]);
  await audit(req, context, what === 'code' ? 'code_failed' : 'password_failed');
  const st = await lockStatus(ip);
  if (st.locked) await audit(req, context, 'locked', `Sign-in paused for ${LOCK_MINUTES} minutes`);
  return st;
}
export async function clearFailures(ip) {
  await exec('DELETE FROM admin_attempts WHERE ip = $1', [ip]);
}

/* ---------- Settings ---------- */
async function getSetting(key) {
  const rows = await exec('SELECT value FROM admin_settings WHERE key = $1', [key]);
  return rows[0] ? rows[0].value : null;
}
async function setSetting(key, value) {
  await exec(
    `INSERT INTO admin_settings (key, value) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`, [key, JSON.stringify(value)]);
}
async function deleteSetting(key) {
  await exec('DELETE FROM admin_settings WHERE key = $1', [key]);
}

/* ---------- Two-step verification (TOTP, RFC 6238) ---------- */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32(buf) {
  let bits = 0, value = 0, out = '';
  for (const byte of buf) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}
function unbase32(str) {
  let bits = 0, value = 0;
  const out = [];
  for (const ch of str.replace(/=+$/, '').toUpperCase()) {
    const i = B32.indexOf(ch);
    if (i < 0) continue;
    value = (value << 5) | i; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}
export function totpAt(secretB32, counter) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac('sha1', unbase32(secretB32)).update(msg).digest();
  const o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1000000).padStart(6, '0');
}
// Accepts the current code or its neighbours (clock drift), never one already used.
function matchTotp(secretB32, code, lastCounter) {
  const now = Math.floor(Date.now() / 30000);
  for (const c of [now - 1, now, now + 1]) {
    if (c > (lastCounter || 0) && safeEqual(totpAt(secretB32, c), code)) return c;
  }
  return null;
}

const normalizeCode = (code) => String(code || '').toLowerCase().replace(/[\s-]/g, '').slice(0, 40);

function newRecoveryCodes() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 10 }, () => {
    let s = '';
    for (const b of randomBytes(10)) s += alphabet[b % alphabet.length];
    return s.slice(0, 5) + '-' + s.slice(5);
  });
}

export async function twoFactorState() {
  const t = await getSetting('totp');
  return {
    enabled: !!t,
    enabled_at: t ? t.enabled_at : null,
    recovery_left: t ? (t.recovery || []).length : 0,
    can_enable: strongSecret(),
    skip_active: skipTwoFactor(),
  };
}

export async function startTwoFactorSetup(host) {
  const secret = base32(randomBytes(20));
  await setSetting('totp_pending', { enc: encrypt(secret), created_at: new Date().toISOString() });
  const issuer = 'Trek Uganda Admin';
  const uri = `otpauth://totp/${encodeURIComponent(issuer + ':' + host)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
  return { secret, uri };
}

// Turns two-step on once the user proves their app shows the right code.
export async function enableTwoFactor(code) {
  const pending = await getSetting('totp_pending');
  const secret = pending && decrypt(pending.enc);
  if (!secret || Date.now() - Date.parse(pending.created_at) > 30 * 60000) return { ok: false, error: 'The setup expired. Please start again.' };
  const counter = matchTotp(secret, normalizeCode(code), 0);
  if (counter === null) return { ok: false, error: 'That code is not right. Check the time on your phone and try the newest code.' };
  const codes = newRecoveryCodes();
  await setSetting('totp', { enc: pending.enc, last: counter, enabled_at: new Date().toISOString(), recovery: codes.map((c) => sha256(normalizeCode(c))) });
  await deleteSetting('totp_pending');
  return { ok: true, recovery_codes: codes };
}

export async function disableTwoFactor() {
  await deleteSetting('totp');
  await deleteSetting('totp_pending');
}

export async function regenerateRecoveryCodes() {
  const t = await getSetting('totp');
  if (!t) return null;
  const codes = newRecoveryCodes();
  await setSetting('totp', { ...t, recovery: codes.map((c) => sha256(normalizeCode(c))) });
  return codes;
}

// Checks an authenticator code or a one-time recovery code.
export async function verifySecondFactor(input) {
  const t = await getSetting('totp');
  if (!t) return { ok: false };
  const code = normalizeCode(input);
  if (/^\d{6}$/.test(code)) {
    const secret = decrypt(t.enc);
    if (!secret) return { ok: false, unreadable: true };
    const counter = matchTotp(secret, code, t.last);
    if (counter === null) return { ok: false };
    await setSetting('totp', { ...t, last: counter });
    return { ok: true, method: 'app' };
  }
  const hash = sha256(code);
  const idx = (t.recovery || []).findIndex((h) => safeEqual(h, hash));
  if (idx < 0) return { ok: false };
  const recovery = t.recovery.filter((_, i) => i !== idx);
  await setSetting('totp', { ...t, recovery });
  return { ok: true, method: 'recovery', remaining: recovery.length };
}

/* ---------- Activity log ---------- */
export async function audit(req, context, action, detail = '') {
  try {
    await exec('INSERT INTO admin_audit (action, detail, ip, user_agent) VALUES ($1, $2, $3, $4)',
      [action, String(detail).slice(0, 300), clientIp(req, context), userAgent(req)]);
  } catch (e) { console.error('audit failed', e); }
}
export async function listAudit(limit = 60) {
  return exec('SELECT id, action, detail, ip, user_agent, created_at FROM admin_audit ORDER BY created_at DESC, id DESC LIMIT $1', [limit]);
}

async function prune() {
  await exec(`DELETE FROM admin_sessions WHERE expires_at < now() OR last_seen < now() - make_interval(mins => $1::int)`, [IDLE_MINUTES]);
  await exec(`DELETE FROM admin_attempts WHERE created_at < now() - interval '1 day'`);
  await exec(`DELETE FROM admin_audit WHERE created_at < now() - interval '180 days'`);
}
