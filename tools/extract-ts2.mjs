
import fs from 'node:fs';
import path from 'node:path';
const src = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const dict = JSON.parse(src.split('window.__ZH_DICT = ')[1].split(';\nwindow.__ZH_PATTERNS')[0]);
const has = (s) => Object.prototype.hasOwnProperty.call(dict, s);
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);

const clean = (s) => s.replace(/\\n/g, '<br>').replace(/\s+/g, ' ').trim();
const out = new Map();
const add = (s) => { if (!s || !/[A-Za-z]{2,}/.test(s) || s.length < 3) return; if (has(s)) return; if (/\{\{|\$\{|=>|\breturn\b|\bfunction\b/.test(s)) return; out.set(s, (out.get(s) || 0) + 1); };

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  // 单值展示字段（不设长度上限）
  const re = /(?:name|displayName|description|label|title|text|message|tooltip|singular|plural|effectDescription|flavor)\s*[:=]\s*(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
  let m;
  while ((m = re.exec(raw))) add(clean(m[2]));
  // 数组形式
  const arrRe = /(?:name|description|consequenceDescription|effectDescription|tooltipText)\s*:\s*\[([\s\S]{0,6000}?)\]\s*,/g;
  while ((m = arrRe.exec(raw))) {
    const strRe = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g;
    let s2;
    while ((s2 = strRe.exec(m[1]))) add(clean(s2[1] !== undefined ? s2[1] : s2[2]));
  }
}
const list = [...out.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
fs.writeFileSync('tools/pending/ts2.txt', list.map((e) => e[0]).join('\n') + (list.length ? '\n' : ''));
console.log('ts missing', list.length, 'chars', list.reduce((a, b) => a + b[0].length, 0));
for (const [s] of list.slice(0, 10)) console.log('  -', s.slice(0, 110));
