/* Admin sign-in.
   POST   /api/admin/session  { password }  -> signs in (sets an HttpOnly cookie)
   GET    /api/admin/session                -> { authed: true|false }
   DELETE /api/admin/session                -> signs out */
import { json, readJson, handleError, checkPassword, passwordConfigured, sessionCookie, clearCookie, isAuthed, sameOriginWrite } from '../lib/http.mjs';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default async (req) => {
  try {
    if (!sameOriginWrite(req)) return json(403, { error: 'Forbidden' });
    if (req.method === 'GET') return json(200, { authed: isAuthed(req), configured: passwordConfigured() });
    if (req.method === 'DELETE') return json(200, { ok: true }, { 'set-cookie': clearCookie() });
    if (req.method !== 'POST') return json(405, { error: 'Method not allowed' });

    if (!passwordConfigured()) return json(503, { error: 'The admin password has not been set up yet (ADMIN_PASSWORD).' });
    const { password } = await readJson(req, 2000);
    if (!checkPassword(password || '')) {
      await wait(800); // slow down guessing
      return json(401, { error: 'That password is not right.' });
    }
    return json(200, { ok: true }, { 'set-cookie': sessionCookie(req) });
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: '/api/admin/session' };
