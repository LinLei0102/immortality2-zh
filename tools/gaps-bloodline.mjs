import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/store.service.ts', 'utf8');
const bl = [...raw.matchAll(/'(End your current life[^']*)'/g)].map((m) => m[1]);
const uniq = [...new Set(bl)];
uniq.forEach((b, i) => console.log(i + '|' + (D[b] ? 'OK ' : 'MISS ') + b));
