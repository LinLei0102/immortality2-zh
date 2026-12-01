import fs from 'node:fs';
import path from 'node:path';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const P = JSON.parse(g.slice(g.indexOf('[', g.indexOf('window.__ZH_PATTERNS')), g.lastIndexOf('];') + 1)).map((p) => new RegExp(p[0], p[1] || ''));
const cov = (s) => D[s] !== undefined || P.some((re) => re.test(s));
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.html')) files.push(p);}})(ROOT);
const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const re = /(?:tooltip|matTooltip)\s*=\s*(['"])([\s\S]*?)\1/g;
  let m;
  while ((m = re.exec(raw))) {
    let v = m[2];
    if (v.includes('{{')) continue;
    v = v.replace(/<br\s*\/?>/gi, '<br>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (!v || !/[A-Za-z]{2,}/.test(v)) continue;
    if (cov(v)) continue;
    const parts = v.split('<br>').map((x) => x.trim()).filter(Boolean);
    if (parts.length > 1 && parts.every((x) => cov(x))) continue;
    out.set(v, (out.get(v) || 0) + 1);
  }
}
const list = [...out.keys()].sort();
fs.writeFileSync('tools/pending/tooltips.txt', list.join('\n') + (list.length ? '\n' : ''));
console.log('静态 tooltip 未覆盖', list.length);
for (const s of list.slice(0, 25)) console.log(' -', s.slice(0, 100));
