import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/activity.service.ts', 'utf8');
const names = new Set();
const re = /name:\s*(\[[^\]]*\]|'(?:\\.|[^'\\])*')/g;
let m;
while ((m = re.exec(raw))) for (const q of m[1].matchAll(/'((?:\\.|[^'\\])*)'/g)) names.add(q[1]);
const camelToTitle = (s) => s.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()).replace(/\s+/g, ' ').trim();
const shown = new Set();
for (const n of names) { if (!/[A-Za-z]/.test(n) || n.length < 3) continue; shown.add(camelToTitle(n)); }
const miss = [...shown].filter((n) => D[n] === undefined);
console.log('显示名', shown.size, '| 未覆盖', miss.length);
fs.writeFileSync('tools/pending/activitynames.txt', miss.join('\n') + (miss.length ? '\n' : ''));
console.log(JSON.stringify(miss));
