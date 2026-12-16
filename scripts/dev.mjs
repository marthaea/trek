/* Local development server.
   Serves public/ and runs the Netlify Functions in netlify/functions on the
   same routes they use on Netlify. Data is kept in an embedded Postgres in .data/.
   Usage: npm run dev   (PORT defaults to 5173) */
import http from 'node:http';
import { readFile, stat, readdir } from 'node:fs/promises';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const PORT = Number(process.env.PORT || 5173);

// Load .env (simple KEY=value lines).
const envFile = path.join(ROOT, '.env');
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
process.env.NETLIFY_DEV = 'true';
process.env.PGLITE_DIR = process.env.PGLITE_DIR || path.join(ROOT, '.data', 'pglite');
mkdirSync(path.dirname(process.env.PGLITE_DIR), { recursive: true });

// Load functions and compile their routes ("/api/x/:id").
const routes = [];
const fnDir = path.join(ROOT, 'netlify', 'functions');
for (const file of (await readdir(fnDir)).filter((f) => f.endsWith('.mjs'))) {
  const mod = await import(pathToFileURL(path.join(fnDir, file)).href);
  const paths = [].concat((mod.config && mod.config.path) || `/.netlify/functions/${file.replace(/\.mjs$/, '')}`);
  for (const p of paths) {
    const keys = [];
    const re = new RegExp('^' + p.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
    routes.push({ re, keys, handler: mod.default, file });
  }
}

// Headers from netlify.toml ([[headers]] blocks), applied to static files like Netlify does.
const HEADER_RULES = [];
for (const block of readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8').split('[[headers]]').slice(1)) {
  const m = block.match(/for\s*=\s*"([^"]+)"/);
  if (!m) continue;
  const values = {};
  for (const [, k, v] of block.matchAll(/^\s*([A-Za-z-]+)\s*=\s*"(.*)"\s*$/gm)) if (k !== 'for') values[k] = v;
  HEADER_RULES.push({ re: new RegExp('^' + m[1].replace(/[.]/g, '\\.').replace(/\*/g, '.*') + '$'), values });
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain' };

async function serveStatic(req, res, pathname) {
  let file = path.normalize(path.join(PUBLIC, decodeURIComponent(pathname)));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(file)).isDirectory()) {
      if (!pathname.endsWith('/')) { res.writeHead(301, { location: pathname + '/' }).end(); return; }
      file = path.join(file, 'index.html');
    }
    const body = await readFile(file);
    const headers = { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache' };
    for (const r of HEADER_RULES) if (r.re.test(pathname)) Object.assign(headers, r.values);
    delete headers['Strict-Transport-Security']; // not sent on plain http://localhost
    res.writeHead(200, headers).end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
  }
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  for (const r of routes) {
    const m = url.pathname.match(r.re);
    if (!m) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const request = new Request(url, {
      method: req.method,
      headers: Object.entries(req.headers).flatMap(([k, v]) => [].concat(v).map((x) => [k, x])),
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
    });
    const pending = [];
    try {
      const response = await r.handler(request, { params, ip: req.socket.remoteAddress, waitUntil: (p) => pending.push(p) });
      const headers = {};
      response.headers.forEach((v, k) => { headers[k] = v; });
      res.writeHead(response.status, headers).end(Buffer.from(await response.arrayBuffer()));
      console.log(`${req.method} ${url.pathname} -> ${response.status}`);
    } catch (e) {
      console.error(e);
      res.writeHead(500).end('Function error');
    }
    await Promise.allSettled(pending);
    return;
  }
  await serveStatic(req, res, url.pathname);
}).listen(PORT, () => console.log(`Trek Uganda dev server: http://localhost:${PORT}  (admin: /admin/)`));
