/* Admin API (requires a signed-in session).
   GET    /api/admin/inquiries?status=&type=&q=&limit=&offset=  list
   GET    /api/admin/inquiries/stats                            dashboard counts
   GET    /api/admin/inquiries/export                           CSV download
   GET    /api/admin/inquiries/:id                              one enquiry
   PATCH  /api/admin/inquiries/:id  { status?, admin_notes? }   update
   DELETE /api/admin/inquiries/:id                              delete */
import { listInquiries, getInquiry, updateInquiry, deleteInquiry, stats, STATUSES } from '../lib/db.mjs';
import { json, readJson, handleError, sameOriginWrite } from '../lib/http.mjs';
import { requireAdmin, audit } from '../lib/security.mjs';

const CSV_COLS = ['reference', 'type', 'status', 'created_at', 'name', 'email', 'phone', 'country', 'subject', 'message',
  'package_title', 'travel_date', 'adults', 'children', 'lodge_style', 'extras', 'admin_notes'];

function csvCell(v) {
  let s = Array.isArray(v) ? v.join('; ') : v instanceof Date ? v.toISOString() : String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return '"' + s.replace(/"/g, '""') + '"';
}

export default async (req, context) => {
  try {
    if (!(await requireAdmin(req))) return json(401, { error: 'Please sign in.' });
    if (!sameOriginWrite(req)) return json(403, { error: 'Forbidden' });

    const url = new URL(req.url);
    const id = (context && context.params && context.params.id) || '';

    if (id === 'stats' && req.method === 'GET') return json(200, await stats());

    if (id === 'export' && req.method === 'GET') {
      const { items } = await listInquiries({ status: 'all', limit: 500 });
      await audit(req, context, 'exported', `${items.length} enquir${items.length === 1 ? 'y' : 'ies'}`);
      const csv = '﻿' + CSV_COLS.join(',') + '\n' + items.map((r) => CSV_COLS.map((c) => csvCell(r[c])).join(',')).join('\n');
      return new Response(csv, {
        status: 200,
        headers: {
          'content-type': 'text/csv; charset=utf-8',
          'content-disposition': `attachment; filename="trek-uganda-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
          'cache-control': 'no-store',
        },
      });
    }

    if (!id) {
      if (req.method !== 'GET') return json(405, { error: 'Method not allowed' });
      const p = url.searchParams;
      return json(200, await listInquiries({
        status: p.get('status') || '', type: p.get('type') || '', q: (p.get('q') || '').slice(0, 100),
        limit: p.get('limit'), offset: p.get('offset'),
      }));
    }

    if (!/^\d+$/.test(id)) return json(404, { error: 'Not found' });

    if (req.method === 'GET') {
      const row = await getInquiry(id);
      return row ? json(200, row) : json(404, { error: 'Not found' });
    }
    if (req.method === 'PATCH') {
      const body = await readJson(req, 12000);
      const patch = {};
      if (body.status !== undefined) {
        if (!STATUSES.includes(body.status)) return json(422, { error: 'Unknown status' });
        patch.status = body.status;
      }
      if (body.admin_notes !== undefined) patch.admin_notes = String(body.admin_notes).slice(0, 10000);
      const before = await getInquiry(id);
      if (!before) return json(404, { error: 'Not found' });
      const row = await updateInquiry(id, patch);
      if (patch.status && patch.status !== before.status) await audit(req, context, 'status_changed', `${before.reference}: ${before.status} to ${patch.status}`);
      if (patch.admin_notes !== undefined && patch.admin_notes !== before.admin_notes) await audit(req, context, 'notes_saved', before.reference);
      return row ? json(200, row) : json(404, { error: 'Not found' });
    }
    if (req.method === 'DELETE') {
      const before = await getInquiry(id);
      if (!before || !(await deleteInquiry(id))) return json(404, { error: 'Not found' });
      await audit(req, context, 'deleted', before.reference);
      return json(200, { ok: true });
    }
    return json(405, { error: 'Method not allowed' });
  } catch (err) {
    return handleError(err);
  }
};

export const config = { path: ['/api/admin/inquiries', '/api/admin/inquiries/:id'] };
