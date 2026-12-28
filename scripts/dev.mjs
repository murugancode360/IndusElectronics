import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// Load .env.local or .env without external deps
for (const envFile of ['.env', '.env.local']) {
  const full = path.join(ROOT, envFile);
  if (!fs.existsSync(full)) continue;
  for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const val = m[2].replace(/^['"]|['"]$/g, '');
    process.env[m[1]] = val;
  }
}

const useDist = process.argv.includes('--dist');
const SERVE_DIR = useDist ? path.join(ROOT, 'dist') : ROOT;
const PORT = Number(process.env.PORT || (useDist ? 4173 : 5501));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon'
};

const { POST: chatPost } = await import('../api/chat.js');

const server = http.createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath === '/api/chat') {
      if (req.method !== 'POST') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
      }
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const rawBody = Buffer.concat(chunks).toString('utf8');
      try {
        const pyRes = await fetch('http://127.0.0.1:8000/indus/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: rawBody
        });
        if (pyRes.ok) {
          const pyText = await pyRes.text();
          res.writeHead(pyRes.status, { 'Content-Type': pyRes.headers.get('content-type') || 'application/json' });
          res.end(pyText);
          return;
        }
      } catch (_) {}
      const webReq = new Request(`http://127.0.0.1:${PORT}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': req.headers['content-type'] || 'application/json' },
        body: rawBody
      });
      const webRes = await chatPost(webReq);
      const text = await webRes.text();
      res.writeHead(webRes.status, { 'Content-Type': webRes.headers.get('content-type') || 'application/json' });
      res.end(text);
      return;
    }

    let filePath = path.join(SERVE_DIR, urlPath.replace(/^\/+/, ''));
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!filePath.startsWith(SERVE_DIR) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(String(err?.message || err));
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Serving ${useDist ? 'dist/' : 'workspace'} + /api/chat at http://127.0.0.1:${PORT}/`);
});
