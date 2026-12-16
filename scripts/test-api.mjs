/* API tests. Runs every function against a throwaway embedded database.
   Usage: npm test */
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const dir = mkdtempSync(path.join(tmpdir(), 'trek-test-'));
process.env.PGLITE_DIR = dir;
process.env.ADMIN_PASSWORD = 'test-password-123';
process.env.ADMIN_SESSION_SECRET = 'x'.repeat(40);
delete process.env.DATABASE_URL; delete process.env.NETLIFY_DATABASE_URL; delete process.env.RESEND_API_KEY;

const inquiries = (await import('../netlify/functions/inquiries.mjs')).default;
const session = (await import('../netlify/functions/admin-session.mjs')).default;
const admin = (await import('../netlify/functions/admin-inquiries.mjs')).default;
const security = (await import('../netlify/functions/admin-security.mjs')).default;
const { totpAt } = await import('../netlify/lib/security.mjs');

const BASE = 'http://localhost/';
const call = async (fn, method, p, { body, cookie, params, admin: isAdmin = true, ip = '10.0.0.1', origin } = {}) => {
  const headers = { 'content-type': 'application/json', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0) Chrome/130.0' };
  if (origin) headers.origin = origin;
  if (cookie) headers.cookie = cookie;
  if (isAdmin) headers['x-requested-with'] = 'trek-admin';
  const res = await fn(new Request(BASE + p.replace(/^\//, ''), { method, headers, body: body ? JSON.stringify(body) : undefined }), { params: params || {}, ip });
  const type = res.headers.get('content-type') || '';
  return { status: res.status, headers: res.headers, data: type.includes('json') ? await res.json() : await res.text() };
};
let passed = 0;
const t = async (name, f) => { await f(); passed++; console.log('  ok  ' + name); };

const started = Date.now() - 10000;
try {
  await t('contact enquiry is saved', async () => {
    const r = await call(inquiries, 'POST', '/api/inquiries', { admin: false, body: { type: 'contact', name: 'Amara Test', email: 'amara@example.com', phone: '+256 700 000000', subject: 'October gorillas', message: 'Two of us, mid October.', started_at: started } });
    assert.equal(r.status, 201); assert.match(r.data.reference, /^TUC-\d{2}[A-Z0-9]{6}$/);
  });
  await t('booking enquiry is saved', async () => {
    const r = await call(inquiries, 'POST', '/api/inquiries', { admin: false, body: { type: 'booking', name: 'Jon Test', email: 'JON@example.com', phone: '0772000000', country: 'Kenya', package_title: '7-Day Uganda Wildlife and Gorilla Safari', package_slug: '7-day', travel_date: '2027-07-10', adults: 2, children: 1, lodge_style: 'Mid-range', extras: ['Airport pickup'], started_at: started } });
    assert.equal(r.status, 201); assert.match(r.data.reference, /^TUG-/);
  });
  await t('invalid enquiry is rejected with field errors', async () => {
    const r = await call(inquiries, 'POST', '/api/inquiries', { admin: false, body: { type: 'contact', name: 'A', email: 'nope', started_at: started } });
    assert.equal(r.status, 422); assert.ok(r.data.fields.email && r.data.fields.name && r.data.fields.message);
  });
  await t('bot submissions are not saved', async () => {
    const r = await call(inquiries, 'POST', '/api/inquiries', { admin: false, body: { type: 'contact', name: 'Bot', email: 'b@b.com', phone: '1234567', subject: 'x', message: 'spam spam', website: 'http://spam' } });
    assert.equal(r.status, 201);
  });
  await t('GET on public endpoint is refused', async () => {
    assert.equal((await call(inquiries, 'GET', '/api/inquiries', { admin: false })).status, 405);
  });
  await t('admin list needs a session', async () => {
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries')).status, 401);
  });
  await t('wrong password is refused', async () => {
    assert.equal((await call(session, 'POST', '/api/admin/session', { body: { password: 'wrong' } })).status, 401);
  });
  let cookie = '';
  await t('right password signs in with an HttpOnly cookie', async () => {
    const r = await call(session, 'POST', '/api/admin/session', { body: { password: 'test-password-123' } });
    assert.equal(r.status, 200);
    const sc = r.headers.get('set-cookie'); assert.match(sc, /HttpOnly/); assert.match(sc, /SameSite=Strict/);
    cookie = sc.split(';')[0];
    assert.equal((await call(session, 'GET', '/api/admin/session', { cookie })).data.authed, true);
  });
  await t('tampered cookie is refused', async () => {
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries', { cookie: cookie.slice(0, -3) + 'abc' })).status, 401);
  });
  let id;
  await t('list, filter and search', async () => {
    const all = await call(admin, 'GET', '/api/admin/inquiries', { cookie });
    assert.equal(all.data.total, 2); assert.equal(all.data.items[0].type, 'booking');
    assert.equal(all.data.items[0].email, 'jon@example.com'); assert.equal(all.data.items[0].travel_date, '2027-07-10');
    assert.deepEqual(all.data.items[0].extras, ['Airport pickup']);
    id = all.data.items[1].id;
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries?type=contact', { cookie })).data.total, 1);
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries?q=kenya', { cookie })).data.total, 1);
    assert.equal((await call(admin, 'GET', "/api/admin/inquiries?q=%25'%3B--", { cookie })).data.total, 0);
  });
  await t('update status and notes', async () => {
    const r = await call(admin, 'PATCH', '/api/admin/inquiries/' + id, { cookie, params: { id: String(id) }, body: { status: 'contacted', admin_notes: 'Called on WhatsApp' } });
    assert.equal(r.status, 200); assert.equal(r.data.status, 'contacted'); assert.equal(r.data.admin_notes, 'Called on WhatsApp');
    const bad = await call(admin, 'PATCH', '/api/admin/inquiries/' + id, { cookie, params: { id: String(id) }, body: { status: 'nonsense' } });
    assert.equal(bad.status, 422);
  });
  await t('writes without the portal header are refused', async () => {
    const r = await call(admin, 'PATCH', '/api/admin/inquiries/' + id, { cookie, admin: false, params: { id: String(id) }, body: { status: 'closed' } });
    assert.equal(r.status, 403);
  });
  await t('stats', async () => {
    const r = await call(admin, 'GET', '/api/admin/inquiries/stats', { cookie, params: { id: 'stats' } });
    assert.equal(r.data.total, 2); assert.equal(r.data.byStatus.new, 1); assert.equal(r.data.byStatus.contacted, 1); assert.equal(r.data.byType.booking, 1);
  });
  await t('CSV export', async () => {
    const r = await call(admin, 'GET', '/api/admin/inquiries/export', { cookie, params: { id: 'export' } });
    assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /text\/csv/);
    assert.equal(r.data.trim().split('\n').length, 3); assert.match(r.data, /Airport pickup/);
  });
  await t('delete', async () => {
    assert.equal((await call(admin, 'DELETE', '/api/admin/inquiries/' + id, { cookie, params: { id: String(id) } })).status, 200);
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries/' + id, { cookie, params: { id: String(id) } })).status, 404);
  });
  await t('writes from another site are refused', async () => {
    const r = await call(admin, 'PATCH', '/api/admin/inquiries/1', { cookie, origin: 'https://evil.example', params: { id: '1' }, body: { status: 'closed' } });
    assert.equal(r.status, 403);
  });
  await t('activity log records changes', async () => {
    const r = await call(security, 'GET', '/api/admin/security', { cookie });
    assert.equal(r.status, 200);
    const actions = r.data.activity.map((a) => a.action);
    for (const a of ['password_failed', 'signed_in', 'status_changed', 'notes_saved', 'exported', 'deleted']) assert.ok(actions.includes(a), a);
    assert.equal(r.data.twofa.enabled, false); assert.equal(r.data.sessions.length, 1); assert.equal(r.data.sessions[0].current, true);
  });
  await t('sign out ends the session on the server', async () => {
    const r = await call(session, 'DELETE', '/api/admin/session', { cookie });
    assert.match(r.headers.get('set-cookie'), /Max-Age=0/);
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries', { cookie })).status, 401); // old cookie is useless
  });

  /* Two-step verification */
  const login = async (ip) => {
    const r = await call(session, 'POST', '/api/admin/session', { ip, body: { password: 'test-password-123' } });
    return { ...r, cookie: (r.headers.get('set-cookie') || '').split(';')[0] };
  };
  const a = await login(); cookie = a.cookie;
  const other = await login('10.0.0.9');
  let secret, recovery;
  await t('two-step setup gives a QR code and key', async () => {
    const r = await call(security, 'POST', '/api/admin/security/2fa-setup', { cookie, params: { action: '2fa-setup' }, body: {} });
    assert.equal(r.status, 200); assert.match(r.data.qr, /^<svg/); assert.match(r.data.uri, /^otpauth:\/\/totp\//);
    secret = r.data.secret.replace(/ /g, '');
  });
  const now = () => Math.floor(Date.now() / 30000);
  await t('turning on two-step needs the password and a valid code', async () => {
    const bad = await call(security, 'POST', '/api/admin/security/2fa-enable', { cookie, params: { action: '2fa-enable' }, body: { password: 'nope', code: totpAt(secret, now()) } });
    assert.equal(bad.status, 401);
    const badCode = await call(security, 'POST', '/api/admin/security/2fa-enable', { cookie, params: { action: '2fa-enable' }, body: { password: 'test-password-123', code: '000000' === totpAt(secret, now()) ? '111111' : '000000' } });
    assert.equal(badCode.status, 422);
    const r = await call(security, 'POST', '/api/admin/security/2fa-enable', { cookie, params: { action: '2fa-enable' }, body: { password: 'test-password-123', code: totpAt(secret, now()) } });
    assert.equal(r.status, 200); assert.equal(r.data.recovery_codes.length, 10);
    recovery = r.data.recovery_codes;
  });
  await t('turning on two-step signs out other devices', async () => {
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries', { cookie: other.cookie, ip: '10.0.0.9' })).status, 401);
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries', { cookie })).status, 200);
  });
  let half;
  await t('password alone no longer opens the inbox', async () => {
    const r = await login('10.0.0.2');
    assert.equal(r.status, 200); assert.equal(r.data.mfa, true);
    half = r.cookie;
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries', { cookie: half, ip: '10.0.0.2' })).status, 401);
    assert.equal((await call(session, 'GET', '/api/admin/session', { cookie: half, ip: '10.0.0.2' })).data.mfa_pending, true);
  });
  await t('wrong code is refused, right code signs in, a used code cannot be replayed', async () => {
    const wrong = await call(session, 'POST', '/api/admin/session/verify', { cookie: half, ip: '10.0.0.2', params: { step: 'verify' }, body: { code: '12345' } });
    assert.equal(wrong.status, 401);
    const used = await call(session, 'POST', '/api/admin/session/verify', { cookie: half, ip: '10.0.0.2', params: { step: 'verify' }, body: { code: totpAt(secret, now()) } });
    assert.equal(used.status, 401); // already used to turn two-step on
    const ok = await call(session, 'POST', '/api/admin/session/verify', { cookie: half, ip: '10.0.0.2', params: { step: 'verify' }, body: { code: totpAt(secret, now() + 1) } });
    assert.equal(ok.status, 200);
    const full = ok.headers.get('set-cookie').split(';')[0];
    assert.notEqual(full, half); // a fresh session token after the second step
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries', { cookie: full, ip: '10.0.0.2' })).status, 200);
  });
  await t('a recovery code works once', async () => {
    const r1 = await login('10.0.0.3');
    const ok = await call(session, 'POST', '/api/admin/session/verify', { cookie: r1.cookie, ip: '10.0.0.3', params: { step: 'verify' }, body: { code: recovery[0].toUpperCase() } });
    assert.equal(ok.status, 200); assert.equal(ok.data.recovery_left, 9);
    const r2 = await login('10.0.0.3');
    const again = await call(session, 'POST', '/api/admin/session/verify', { cookie: r2.cookie, ip: '10.0.0.3', params: { step: 'verify' }, body: { code: recovery[0] } });
    assert.equal(again.status, 401);
  });
  await t('sign out other devices', async () => {
    const r = await call(security, 'DELETE', '/api/admin/security/sessions', { cookie, params: { action: 'sessions' } });
    assert.equal(r.status, 200); assert.ok(r.data.signed_out >= 2);
    const s = await call(security, 'GET', '/api/admin/security', { cookie });
    assert.equal(s.data.sessions.length, 1); assert.equal(s.data.twofa.recovery_left, 9);
  });
  await t('changing the password signs every device out', async () => {
    process.env.ADMIN_PASSWORD = 'a-new-password-456';
    assert.equal((await call(admin, 'GET', '/api/admin/inquiries', { cookie })).status, 401);
    process.env.ADMIN_PASSWORD = 'test-password-123';
  });
  await t('repeated wrong passwords pause sign-in for that network', async () => {
    for (let i = 0; i < 4; i++) assert.equal((await call(session, 'POST', '/api/admin/session', { ip: '10.0.0.66', body: { password: 'guess' + i } })).status, 401);
    const fifth = await call(session, 'POST', '/api/admin/session', { ip: '10.0.0.66', body: { password: 'guess-5' } });
    assert.equal(fifth.status, 429);
    const right = await call(session, 'POST', '/api/admin/session', { ip: '10.0.0.66', body: { password: 'test-password-123' } });
    assert.equal(right.status, 429); // even the right password waits
    const elsewhere = await login('10.0.0.67');
    assert.equal(elsewhere.status, 200); // other networks are not affected
  });
  console.log(`\n${passed} tests passed`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
