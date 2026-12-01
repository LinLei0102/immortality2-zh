
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);
  }
})(ROOT);

const camelToTitle = (s) => {
  const spaced = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

const tsArr = new Map();
const gen = new Map();
const add = (m, s) => { if (!s || !/[A-Za-z]/.test(s)) return; m.set(s, (m.get(s) || 0) + 1); };

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  // 数组形式的展示字段
  const arrRe = /(?:name|description|consequenceDescription|effectDescription|tooltipText)\s*:\s*\[([\s\S]{0,4000}?)\]\s*,/g;
  let m;
  while ((m = arrRe.exec(raw))) {
    const inner = m[1];
    const strRe = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g;
    let s2;
    while ((s2 = strRe.exec(inner))) {
      const v = (s2[1] !== undefined ? s2[1] : s2[2]).replace(/\s+/g, ' ').trim();
      if (v && v.length > 1 && v.length < 400) add(tsArr, v);
    }
  }
  // 枚举成员
  const enRe = /export enum (\w+) \{([\s\S]*?)\n\}/g;
  while ((m = enRe.exec(raw))) {
    const body = m[2];
    const memRe = /^\s*(\w+)\s*(?:=|,)/gm;
    let s3;
    while ((s3 = memRe.exec(body))) add(gen, camelToTitle(s3[1]));
  }
}

const fsOut = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([s, n]) => ({ s, n }));
const corpus = JSON.parse(fs.readFileSync('tools/corpus.json', 'utf8'));
const known = new Set();
for (const k of ['tpl', 'attr', 'ts']) for (const e of corpus[k]) known.add(e.s);

const arrList = fsOut(tsArr).filter((e) => !known.has(e.s));
const genList = fsOut(gen).filter((e) => !known.has(e.s));

fs.writeFileSync('tools/pending/arr.txt', arrList.map((e) => e.s).join('\n') + '\n');
fs.writeFileSync('tools/pending/gen.txt', genList.map((e) => e.s).join('\n') + '\n');
console.log('arr', arrList.length, 'chars', arrList.reduce((a, b) => a + b.s.length, 0));
console.log('gen', genList.length, 'chars', genList.reduce((a, b) => a + b.s.length, 0));
