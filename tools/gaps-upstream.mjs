import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const P = JSON.parse(g.slice(g.indexOf('[', g.indexOf('window.__ZH_PATTERNS')), g.lastIndexOf('];') + 1)).map((p) => new RegExp(p[0], p[1] || ''));
const cov = (s) => D[s] !== undefined || P.some((re) => re.test(s));
const files = fs.readFileSync('tools/upstream-files.txt', 'utf8').split('\n').filter(Boolean);
const out = new Map();
for (const f of files) {
  const p = 'immortalityidle.github.io/' + f;
  if (!fs.existsSync(p)) continue;
  const raw = fs.readFileSync(p, 'utf8');
  const isHtml = f.endsWith('.html');
  const items = isHtml
    ? [...raw.split(/<[^>]*>/)].map((c) => c.replace(/\{\{[\s\S]*?\}\}/g, '{}'))
    : [...raw.matchAll(/'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g)].map((m) => (m[1] !== undefined ? m[1] : m[2]));
  for (let s of items) {
    s = s.replace(/\s+/g, ' ').trim();
    if (s.length < 3 || s.length > 160) continue;
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    if (/^[a-z0-9_]+$/.test(s)) continue;
    if (/[@{}]|=>|this\.|\$event|::|\.css|\.ts|\.html|[\w-]+-[\w-]+/.test(s) && !isHtml && /[{}()\[\]<>]/.test(s)) continue;
    if (cov(s)) continue;
    out.set(s, f);
  }
}
console.log('新增/未覆盖字符串', out.size);
for (const [s, f] of [...out.entries()].sort()) console.log(' -', f.split('/').pop(), '|', s.slice(0, 110));
