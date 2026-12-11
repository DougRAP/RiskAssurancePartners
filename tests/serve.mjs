// Tiny static server for the Playwright suite. No dependencies.
// Serves ../prototype-ui on 127.0.0.1:8124. POST to "/" answers 200 "ok",
// which stands in for Netlify Forms.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../prototype-ui', import.meta.url)));
const PORT = Number(process.env.PORT) || 8124;
const HOST = '127.0.0.1';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

// Resolve a URL path to a file inside ROOT, or null if it escapes ROOT.
function toFile(urlPath) {
  let path;
  try { path = decodeURIComponent(urlPath); } catch { return null; }
  if (path.includes('\0')) return null;
  if (path.endsWith('/')) path += 'index.html';
  const file = resolve(ROOT, '.' + sep + normalize(path));
  return file === ROOT || file.startsWith(ROOT + sep) ? file : null;
}

const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${HOST}`);

  if (req.method === 'POST') {
    req.resume();
    req.on('end', () => (pathname === '/' ? send(res, 200, 'ok') : send(res, 404, 'Not found')));
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');

  const file = toFile(pathname);
  if (!file) return send(res, 404, 'Not found');
  try {
    if (!(await stat(file)).isFile()) return send(res, 404, 'Not found');
    const body = await readFile(file);
    send(res, 200, req.method === 'HEAD' ? '' : body, TYPES[extname(file).toLowerCase()] || 'application/octet-stream');
  } catch {
    send(res, 404, 'Not found');
  }
});

server.listen(PORT, HOST, () => console.log(`serving ${ROOT} on http://${HOST}:${PORT}`));
