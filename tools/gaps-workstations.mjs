import fs from 'node:fs';
const g = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const D = JSON.parse(g.slice(g.indexOf('{'), g.lastIndexOf('};', g.indexOf('window.__ZH_PATTERNS')) + 1));
const P = JSON.parse(g.slice(g.indexOf('[', g.indexOf('window.__ZH_PATTERNS')), g.lastIndexOf('];') + 1)).map((p) => new RegExp(p[0], p[1] || ''));
const cov = (s) => D[s] !== undefined;
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/home.service.ts', 'utf8');
// workstation 定义里的 name 字段
const seg = raw.slice(raw.indexOf('workstations'), raw.indexOf('workstations') + 40000);
const names = new Set();
const re = /name:\s*'((?:\\.|[^'\\])*)'/g;
let m;
while ((m = re.exec(seg))) names.add(m[1]);
const list = [...names];
const miss = list.filter((n) => !cov(n));
console.log('工作台/相关名', list.length, '| 未覆盖', miss.length);
console.log(JSON.stringify(miss));
