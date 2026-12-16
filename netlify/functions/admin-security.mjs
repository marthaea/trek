/* Admin security settings (requires a signed-in session).
   GET    /api/admin/security                       two-step status, signed-in devices, activity
   POST   /api/admin/security/2fa-setup             new authenticator key + QR code
   POST   /api/admin/security/2fa-enable  { password, code }   turn two-step on (returns recovery codes)
   POST   /api/admin/security/2fa-disable { password, code }   turn two-step off
   POST   /api/admin/security/recovery-codes { password }      new recovery codes
   DELETE /api/admin/security/sessions               sign out every other device
   DELETE /api/admin/security/sessions/:id           sign out one device */
import QRCode from 'qrcode';
import { json, readJson, handleError, sameOriginWrite } from '../lib/http.mjs';
import {
  requireAdmin, checkPassword, clientIp, lockStatus, lockMessage, recordFailure, clearCookie,
  listSessions, deleteSession, deleteOtherSessions, listAudit, audit, twoFactorState, skipTwoFactor,
  startTwoFactorSetup, enableTwoFactor, disableTwoFactor, regenerateRecoveryCodes, verifySecondFactor,
  IDLE_MINUTES, SESSION_HOURS, MAX_FAILS, LOCK_MINUTES,
} from '../lib/security.mjs';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Sensitive changes ask for the password again, with the same lockout as sign-in.
async function confirmPassword(req, context, password) {
  const ip = clientIp(req, context);
  const lock = await lockStatus(ip);
  if (lock.locked) return json(429, { error: lockMessage(lock.minutes) });
  if (checkPassword(password || '')) return null;
  const st = await recordFailure(req, context, 'password');
  await wait(800);
  return json(st.locked ? 429 : 401, { error: st.locked ? lockMessage(st.minutes) : 'That password is not right.', field: 'password' });
}

export default async (req, context) => {
  try {
    const session = await requireAdmin(req);
    if (!session) return json(401, { error: 'Please sign in.' });
    if (!sameOriginWrite(req)) return json(403, { error: 'Forbidden' });

    const action = (context && context.params && context.params.action) || '';
    const id = (context && context.params && context.params.id) || '';

    if (req.method === 'GET' && !action) {
      const [twofa, sessions, activity] = await Promise.all([twoFactorState(), listSessions(), listAudit(60)]);
      return json(200, {
        twofa,
        sessions: sessions.map((s) => ({ ...s, id: Number(s.id), current: Number(s.id) === session.id })),
        activity,
        policy: { idle_minutes: IDLE_MINUTES, session_hours: SESSION_HOURS, max_fails: MAX_FAILS, lock_minutes: LOCK_MINUTES },
      });
    }

    if (req.method === 'POST' && action === '2fa-setup') {
      const st = await twoFactorState();
      if (st.enabled) return json(409, { error: 'Two-step verification is already on.' });
      if (!st.can_enable) return json(412, { error: 'Add ADMIN_SESSION_SECRET (at least 16 characters) in Netlify and redeploy first.' });
      const { secret, uri } = await startTwoFactorSetup(new URL(req.url).host);
      const qr = await QRCode.toString(uri, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0e0f0cff', light: '#ffffffff' } });
      return json(200, { secret: secret.match(/.{1,4}/g).join(' '), uri, qr });
    }

    if (req.method === 'POST' && action === '2fa-enable') {
      const body = await readJson(req, 1000);
      const bad = await confirmPassword(req, context, body.password);
      if (bad) return bad;
      const r = await enableTwoFactor(body.code);
      if (!r.ok) return json(422, { error: r.error, field: 'code' });
      const others = await deleteOtherSessions(session.id);
      await audit(req, context, 'twofa_on', others ? `Signed out ${others} other device${others === 1 ? '' : 's'}` : '');
      return json(200, { ok: true, recovery_codes: r.recovery_codes });
    }

    if (req.method === 'POST' && action === '2fa-disable') {
      const body = await readJson(req, 1000);
      const bad = await confirmPassword(req, context, body.password);
      if (bad) return bad;
      if (!skipTwoFactor()) {
        const r = await verifySecondFactor(body.code);
        if (!r.ok) { await recordFailure(req, context, 'code'); return json(422, { error: 'That code is not right.', field: 'code' }); }
      }
      await disableTwoFactor();
      await audit(req, context, 'twofa_off');
      return json(200, { ok: true });
    }

    if (req.method === 'POST' && action === 'recovery-codes') {
      const body = await readJson(req, 1000);
      const bad = await confirmPassword(req, context, body.password);
      if (bad) return bad;
      const codes = await regenerateRecoveryCodes();
      if (!codes) return json(409, { error: 'Turn on two-step verification first.' });
      await audit(req, context, 'recovery_new');
      return json(200, { ok: true, recovery_codes: codes });
    }

    if (req.method === 'DELETE' && action === 'sessions') {
      if (!id) {
        const n = await deleteOtherSessions(session.id);
        await audit(req, context, 'sessions_revoked', `${n} device${n === 1 ? '' : 's'}`);
        return json(200, { ok: true, signed_out: n });
      }
      if (!/^\d+$/.test(id)) return json(404, { error: 'Not found' });
      await deleteSession(id);
      await audit(req, context, 'session_revoked');
      const self = Number(id) === session.id;
      return json(200, { ok: true, self }, self ? { 'set-cookie': clearCookie(req) } : {});
    }

    return json(405, { error: 'Method not allowed' });
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: ['/api/admin/security', '/api/admin/security/:action', '/api/admin/security/:action/:id'] };
