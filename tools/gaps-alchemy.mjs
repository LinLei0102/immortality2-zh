import fs from 'node:fs';
import path from 'node:path';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const P = JSON.parse(g.slice(g.indexOf('[', g.indexOf('window.__ZH_PATTERNS')), g.lastIndexOf('];') + 1)).map((p) => new RegExp(p[0], p[1] || ''));
const cov = (s) => D[s] !== undefined || P.some((re) => re.test(s));
const ROOT = 'immortalityidle.github.io/src/app';
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(/\.(ts|html)$/.test(e.name) && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);
const KW = /alchemy|potion|pill|herb|brewing|cauldron|elixir/i;
const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const isHtml = f.endsWith('.html');
  const items = isHtml
    ? [...raw.split(/<[^>]*>/)].map((c) => c.replace(/\{\{[\s\S]*?\}\}/g, '{}'))
    : [...raw.matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]);
  for (let s of items) {
    s = s.replace(/\s+/g, ' ').trim();
    if (s.length < 4 || s.length > 200) continue;
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    if (!KW.test(s)) continue;
    if (/^[.\/]|\.(ts|html|less|json)$|^[a-z0-9_-]+$/.test(s)) continue;
    if (/[{}()\[\]<>;]|=>|\bthis\b/.test(s)) continue;
    if (cov(s)) continue;
    out.set(s, path.basename(f));
  }
}
console.log('炼丹相关未覆盖', out.size);
for (const [s, f] of out) console.log(' -', f, '|', s.slice(0, 130));
