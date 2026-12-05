import fs from 'node:fs';
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/itemResources.ts', 'utf8');
const grab = (name) => {
  const i = raw.indexOf('export const ' + name);
  if (i < 0) return [];
  const start = raw.indexOf('[', i);
  const end = raw.indexOf('];', start);
  return [...raw.slice(start, end).matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]);
};
for (const n of ['ItemPrefixes', 'WeaponNames', 'WeaponSuffixes', 'WeaponSuffixModifiers', 'ArmorSuffixes', 'ArmorSuffixModifiers', 'ChestArmorNames', 'LegArmorNames', 'ShoeNames', 'HelmetNames']) {
  const list = grab(n);
  console.log(n, list.length, JSON.stringify(list.slice(0, 40)));
}
