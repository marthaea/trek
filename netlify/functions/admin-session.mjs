/* Admin sign-in.
   GET    /api/admin/session               -> { authed, mfa_pending, configured }
   POST   /api/admin/session  { password } -> signs in, or { mfa: true } when a code is needed
   POST   /api/admin/session/verify { code } -> second step: authenticator or recovery code
   DELETE /api/admin/session               -> signs out (ends the session on the server) */
import { json, readJson, handleError, sameOriginWrite } from '../lib/http.mjs';
import {
  passwordConfigured, checkPassword, clientIp, getSession, createSession, deleteSession, clearCookie,
  lockStatus, lockMessage, recordFailure, clearFailures, twoFactorState, skipTwoFactor, verifySecondFactor, audit,
} from '../lib/security.mjs';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const locked = (st) => json(429, { error: lockMessage(st.minutes), locked: true }, { 'retry-after': String(st.minutes * 60) });
const attemptsNote = (st) => (st.left > 0 && st.left <= 2 ? ` ${st.left} attempt${st.left === 1 ? '' : 's'} left before sign-in is paused.` : '');

export default async (req, context) => {
  try {
    if (!sameOriginWrite(req)) return json(403, { error: 'Forbidden' });
    const step = (context && context.params && context.params.step) || '';

    if (req.method === 'GET' && !step) {
      let s = null;
      try { if (passwordConfigured()) s = await getSession(req); } catch (e) { console.error(e); }
      return json(200, { authed: !!s && s.stage === 'full', mfa_pending: !!s && s.stage === 'mfa', configured: passwordConfigured() });
    }

    if (req.method === 'DELETE' && !step) {
      const s = await getSession(req).catch(() => null);
      if (s) { await deleteSession(s.id); if (s.stage === 'full') await audit(req, context, 'signed_out'); }
      return json(200, { ok: true }, { 'set-cookie': clearCookie(req) });
    }

    if (req.method !== 'POST' || (step && step !== 'verify')) return json(405, { error: 'Method not allowed' });
    if (!passwordConfigured()) return json(503, { error: 'The admin password has not been set up yet (ADMIN_PASSWORD).' });

    const ip = clientIp(req, context);
    const lock = await lockStatus(ip);
    if (lock.locked) return locked(lock);

    /* Step 2: authenticator or recovery code */
    if (step === 'verify') {
      const s = await getSession(req);
      if (!s || s.stage !== 'mfa') return json(401, { error: 'That sign-in took too long. Please enter the password again.', restart: true });
      const { code } = await readJson(req, 500);
      const r = await verifySecondFactor(code);
      if (!r.ok) {
        const st = await recordFailure(req, context, 'code');
        await wait(800);
        if (st.locked) { await deleteSession(s.id); return locked(st); }
        return json(401, { error: (r.unreadable
          ? 'Two-step verification cannot be read because ADMIN_SESSION_SECRET changed. See the README (ADMIN_SKIP_2FA).'
          : 'That code is not right.') + attemptsNote(st) });
      }
      // New session token after the second step (no reuse of the half-signed-in one).
      await deleteSession(s.id);
      const full = await createSession(req, context, 'full');
      await clearFailures(ip);
      await audit(req, context, 'signed_in', r.method === 'recovery'
        ? `Password and a recovery code (${r.remaining} left)` : 'Password and authenticator code');
      return json(200, { ok: true, method: r.method, recovery_left: r.remaining }, { 'set-cookie': full.cookie });
    }

    /* Step 1: password */
    const { password } = await readJson(req, 2000);
    if (!checkPassword(password || '')) {
      const st = await recordFailure(req, context, 'password');
      await wait(800); // slows down guessing
      return st.locked ? locked(st) : json(401, { error: 'That password is not right.' + attemptsNote(st) });
    }

    const previous = await getSession(req).catch(() => null);
    if (previous) await deleteSession(previous.id);

    const tfa = await twoFactorState();
    if (tfa.enabled && !skipTwoFactor()) {
      const pending = await createSession(req, context, 'mfa');
      return json(200, { mfa: true }, { 'set-cookie': pending.cookie });
    }
    const full = await createSession(req, context, 'full');
    await clearFailures(ip);
    await audit(req, context, 'signed_in', tfa.enabled ? 'Password only (ADMIN_SKIP_2FA is on)' : 'Password only');
    return json(200, { ok: true }, { 'set-cookie': full.cookie });
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: ['/api/admin/session', '/api/admin/session/:step'] };
