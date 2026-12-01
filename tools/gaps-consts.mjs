import fs from 'node:fs';
import path from 'node:path';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const P = JSON.parse(g.slice(g.indexOf('[', g.indexOf('window.__ZH_PATTERNS')), g.lastIndexOf('];') + 1)).map((p) => new RegExp(p[0], p[1] || ''));
const cov = (s) => D[s] !== undefined || P.some((re) => re.test(s));
const ROOT = path.resolve('immortalityidle.github.io/src/app/game-state');
const out = new Map();
for (const f of fs.readdirSync(ROOT)) {
  if (!f.endsWith('.ts') || f.endsWith('.spec.ts')) continue;
  const raw = fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const m of raw.matchAll(/export const ([A-Z][A-Z0-9_]+)\s*=\s*'((?:\\.|[^'\\])*)'/g)) {
    const v = m[2];
    if (!/[A-Za-z]{2,}/.test(v) || v.length < 3) continue;
    if (cov(v)) continue;
    out.set(v, m[1]);
  }
}
const list = [...out.entries()];
console.log('导出字符串常量未覆盖', list.length);
for (const [v, k] of list.slice(0, 40)) console.log(' -', k, '|', v.slice(0, 80));
fs.writeFileSync('tools/pending/consts.txt', list.map(([v]) => v).join('\n') + (list.length ? '\n' : ''));
