import fs from 'node:fs';
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/followers.service.ts', 'utf8');
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const grabArray = (marker) => {
  const i = raw.indexOf(marker);
  const s = raw.indexOf('[', i);
  const e = raw.indexOf('];', s);
  return [...raw.slice(s, e).matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]);
};
for (const [label, marker] of [['adjectives', 'const adjectives'], ['nouns', 'const nouns'], ['organizations', 'const organizations']]) {
  const arr = grabArray(marker);
  const miss = [...new Set(arr)].filter((w) => D[w] === undefined);
  console.log(label, arr.length, '缺', miss.length, JSON.stringify(miss));
}
const jobs = [...raw.matchAll(/^    (\w+): \{$/gm)].map((m) => m[1]);
console.log('jobs:', JSON.stringify([...new Set(jobs)].slice(0, 30)));
