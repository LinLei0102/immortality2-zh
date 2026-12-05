import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/itemResources.ts', 'utf8');
const grab = (n) => { const i = raw.indexOf('export const ' + n); const s = raw.indexOf('[', i); const e = raw.indexOf('];', s); return [...raw.slice(s, e).matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]); };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
for (const name of ['WeaponNames', 'WeaponSuffixes', 'WeaponSuffixModifiers', 'ArmorSuffixes', 'ArmorSuffixModifiers', 'ChestArmorNames', 'LegArmorNames', 'ShoeNames', 'HelmetNames']) {
  const list = grab(name);
  const miss = [...new Set(list)].filter((w) => D[cap(w)] === undefined);
  console.log(name, '总', list.length, '缺', miss.length, miss.length <= 40 ? JSON.stringify(miss) : '');
}
