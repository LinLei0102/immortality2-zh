import fs from 'node:fs';
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/itemResources.ts', 'utf8');
const grab = (n) => { const i = raw.indexOf('export const ' + n); const s = raw.indexOf('[', i); const e = raw.indexOf('];', s); return [...raw.slice(s, e).matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]); };
const list = grab('WeaponNames');
console.log(JSON.stringify(list));
