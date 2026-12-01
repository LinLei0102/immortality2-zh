import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/activity.service.ts', 'utf8');
// activity 定义里的 name: ['a','b'] 或 name: 'a'
const names = new Set();
const re = /name:\s*(\[[^\]]*\]|'(?:\\.|[^'\\])*')/g;
let m;
while ((m = re.exec(raw))) {
  const chunk = m[1];
  for (const q of chunk.matchAll(/'((?:\\.|[^'\\])*)'/g)) names.add(q[1]);
}
const list = [...names].filter((n) => /[A-Za-z]/.test(n) && n.length > 2);
const miss = list.filter((n) => !D[n]);
console.log('活动名', list.length, '| 未覆盖', miss.length);
console.log(JSON.stringify(miss.slice(0, 80)));
