import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const P = JSON.parse(g.slice(g.indexOf('[', g.indexOf('window.__ZH_PATTERNS')), g.lastIndexOf('];') + 1)).map((p) => new RegExp(p[0], p[1] || ''));
const cov = (s) => D[s] !== undefined || P.some((re) => re.test(s));
const files = ['immortalityidle.github.io/src/app/game-state/followers.service.ts', 'immortalityidle.github.io/src/app/follower-management-panel/follower-management-panel.component.html'];
const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const isHtml = f.endsWith('.html');
  const items = isHtml ? [...raw.split(/<[^>]*>/)].map((c) => c.replace(/\{\{[\s\S]*?\}\}/g, '{}')) : [...raw.matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]);
  for (let s of items) {
    s = s.replace(/\s+/g, ' ').trim();
    if (s.length < 12 || s.length > 160) continue;
    if (!/[A-Za-z]{3,}/.test(s)) continue;
    if (/\s/.test(s) === false) continue;
    if (/^[.\/]|\.(ts|html|less|json)$/.test(s)) continue;
    if (/[{}()\[\]<>;=+$]|=>|\bthis\b|\bfunction\b|:/.test(s)) continue;
    if (cov(s)) continue;
    out.set(s, f.split('/').pop());
  }
}
console.log('追随者句子级未覆盖', out.size);
for (const [s, f] of out) console.log(' -', f, '|', s.slice(0, 120));
