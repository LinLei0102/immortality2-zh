import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const P = JSON.parse(g.slice(g.indexOf('[', g.indexOf('window.__ZH_PATTERNS')), g.lastIndexOf('];') + 1)).map((p) => new RegExp(p[0], p[1] || ''));
const cov = (s) => D[s] !== undefined || P.some((re) => re.test(s));
const RE = /'((?:\\.|[^'\\])*)'/g;
const files = [['character.service.ts','game-state'], ['game-state.service.ts','game-state'], ['home.service.ts','game-state'], ['common-buttons.service.ts','']];
const out = new Map();
for (const [name, dir] of files) {
  const oldPath = dir ? `.upstream-old/src_app_${dir}_${name}` : `.upstream-old/src_app_${name}`;
  const old = fs.existsSync(oldPath) ? fs.readFileSync(oldPath, 'utf8') : '';
  const curPath = dir ? `immortalityidle.github.io/src/app/${dir}/${name}` : `immortalityidle.github.io/src/app/${name}`;
  const cur = fs.readFileSync(curPath, 'utf8');
  const oldSet = new Set(Array.from(old.matchAll(RE), (m) => m[1]));
  for (const m of cur.matchAll(RE)) {
    let s = m[1].replace(/\s+/g, ' ').trim();
    if (oldSet.has(m[1])) continue;
    if (s.length < 4 || s.length > 200) continue;
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    if (/^[.\/]|\.(ts|html|less|json)$|^[a-z0-9_-]+$/.test(s)) continue;
    if (/[{}()\[\]<>;]|=>|\bthis\b|\bfunction\b/.test(s)) continue;
    if (cov(s)) continue;
    out.set(s, name);
  }
}
console.log('服务层新增未译字符串', out.size);
for (const [s, f] of out) console.log(' -', f, '|', s.slice(0, 120));