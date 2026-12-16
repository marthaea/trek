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

const BASE = 'http://localhost/';
const call = async (fn, method, p, { body, cookie, params, admin: isAdmin = true } = {}) => {
  const headers = { 'content-type': 'application/json' };
  if (cookie) headers.cookie = cookie;
  if (isAdmin) headers['x-requested-with'] = 'trek-admin';
  const res = await fn(new Request(BASE + p.replace(/^\//, ''), { method, headers, body: body ? JSON.stringify(body) : undefined }), { params: params || {} });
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
  await t('sign out clears the cookie', async () => {
    const r = await call(session, 'DELETE', '/api/admin/session', { cookie });
    assert.match(r.headers.get('set-cookie'), /Max-Age=0/);
  });
  console.log(`\n${passed} tests passed`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
