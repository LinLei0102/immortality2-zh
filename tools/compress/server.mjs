import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const args = process.argv.slice(2);
const getArg = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const ROOT = path.resolve(getArg('root', '.'));
const OUT = path.resolve(getArg('out', 'compressed'));
const PORT = Number(getArg('port', '4400'));
const ART = path.resolve(getArg('artifacts', 'D:/自制产物/通用/docsmall-分析/artifacts'));
const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const HARNESS = path.join(HERE, 'harness.html');

const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

function listImages() {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (EXT.has(path.extname(e.name).toLowerCase())) out.push(path.relative(ROOT, p).split(path.sep).join('/'));
    }
  })(ROOT);
  out.sort();
  const lim = Number(getArg('limit', '0'));
  return lim > 0 ? out.slice(0, lim) : out;
}

const stats = { done: 0, bytesIn: 0, bytesOut: 0 };

http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const p = parsed.pathname;

  if (p === '/' ) {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    fs.createReadStream(HARNESS).pipe(res); return;
  }
  if (p === '/worker.js') {
    res.writeHead(200, { 'content-type': 'text/javascript' });
    fs.createReadStream(path.join(ART, 'image-compress.worker.js')).pipe(res); return;
  }
  if (p === '/list') {
    const list = listImages();
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(list)); return;
  }
  if (p === '/stats') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(stats)); return;
  }
  if (p.startsWith('/img/')) {
    const rel = decodeURIComponent(p.slice(5));
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end('nf'); return; }
    const buf = fs.readFileSync(file);
    stats.bytesIn += buf.length;
    res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'content-length': buf.length });
    res.end(buf); return;
  }
  if (p === '/save' && req.method === 'POST') {
    const rel = decodeURIComponent(parsed.query.rel || '');
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      const dest = path.join(OUT, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      stats.done += 1; stats.bytesOut += buf.length;
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, bytes: buf.length }));
    });
    return;
  }
  res.writeHead(404); res.end('nf');
}).listen(PORT, '127.0.0.1', () => {
  console.log('harness http://127.0.0.1:' + PORT + ' root=' + ROOT + ' out=' + OUT);
});