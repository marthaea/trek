/* POST /api/inquiries
   Public endpoint used by the Contact and Plan-your-safari forms. */
import { createInquiry } from '../lib/db.mjs';
import { json, readJson, handleError } from '../lib/http.mjs';
import { validateInquiry, looksLikeBot } from '../lib/validate.mjs';
import { notifyTeam } from '../lib/notify.mjs';

export default async (req, context) => {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' }, { allow: 'POST' });
  try {
    const body = await readJson(req);
    // Quietly accept bots without saving anything.
    if (looksLikeBot(body)) return json(201, { ok: true, reference: 'TUC-' + Date.now().toString(36).toUpperCase() });

    const { rec, errors, ok } = validateInquiry(body);
    if (!ok) return json(422, { error: 'Please check the highlighted fields.', fields: errors });

    const inq = await createInquiry(rec);
    const site = process.env.URL || new URL(req.url).origin;
    const send = notifyTeam(inq, site);
    if (context && typeof context.waitUntil === 'function') context.waitUntil(send); else await send;

    return json(201, { ok: true, reference: inq.reference });
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: '/api/inquiries' };
