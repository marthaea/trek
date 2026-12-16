/* Small helpers shared by every function. */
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

/* Requests that change data must come from the portal's own scripts on this
   same site: a custom header (which other sites cannot send without permission)
   plus, when the browser provides them, matching Origin and Fetch-Metadata. */
export function sameOriginWrite(req) {
  if (req.method === 'GET' || req.method === 'HEAD') return true;
  if (req.headers.get('x-requested-with') !== 'trek-admin') return false;
  const origin = req.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { return false; }
    const allowed = [new URL(req.url).host, req.headers.get('x-forwarded-host'), req.headers.get('host')].filter(Boolean);
    if (!allowed.includes(host)) return false;
  }
  const site = req.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  return true;
}
