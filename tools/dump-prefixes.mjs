import fs from 'node:fs';
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/itemResources.ts', 'utf8');
const grab = (name) => {
  const i = raw.indexOf('export const ' + name);
  if (i < 0) return [];
  const start = raw.indexOf('[', i);
  const end = raw.indexOf('];', start);
  return [...raw.slice(start, end).matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]);
};
const prefixes = grab('ItemPrefixes');
console.log('PREFIXES ' + prefixes.length);
console.log(prefixes.join('|'));
const mats = [...raw.matchAll(/^\s*'?([a-zA-Z]+)'?:\s*\{/gm)].map((m) => m[1]);
console.log('MATSOL?');
