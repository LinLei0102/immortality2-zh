import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const P = JSON.parse(g.slice(g.indexOf('[', g.indexOf('window.__ZH_PATTERNS')), g.lastIndexOf('];') + 1)).map((p) => new RegExp(p[0], p[1] || ''));
const N = JSON.parse(g.slice(g.indexOf('{', g.indexOf('window.__ZH_NAMES')), g.lastIndexOf('};') + 1));
const cov = (s) => D[s] !== undefined || N[s] !== undefined || P.some((re) => re.test(s));
const files = [
  'immortalityidle.github.io/src/app/follower-management-panel/follower-management-panel.component.html',
  'immortalityidle.github.io/src/app/followers-panel/followers-panel.component.html',
];
const out = new Map();
for (const f of files) {
  if (!fs.existsSync(f)) { console.log('无文件', f); continue; }
  const raw = fs.readFileSync(f, 'utf8');
  for (let s of raw.split(/<[^>]*>/).map((c) => c.replace(/\{\{[\s\S]*?\}\}/g, '{}'))) {
    s = s.replace(/\s+/g, ' ').trim();
    if (s.length < 2 || !/[A-Za-z]{2,}/.test(s)) continue;
    if (cov(s)) continue;
    out.set(s, f.split('/').pop());
  }
}
console.log('未覆盖', out.size);
for (const [s, f] of out) console.log(' -', f, '|', s.slice(0, 90));
