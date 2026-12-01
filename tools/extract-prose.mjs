
import fs from 'node:fs';
import path from 'node:path';
const src = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const dict = JSON.parse(src.split('window.__ZH_DICT = ')[1].split(';\nwindow.__ZH_PATTERNS')[0]);
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);

const clean = (s) => s.replace(/\\n/g, '<br>').replace(/\s+/g, ' ').trim();
const prose = (s) =>
  s.length >= 15 && / /.test(s) && /^[A-Z]/.test(s) &&
  /(\.|!|\?|<br>|\u2026)$/.test(s) &&
  !/[{}]|=>|\$\{|=|;/.test(s);

const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const strRe = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g;
  let m;
  while ((m = strRe.exec(raw))) {
    const v = clean(m[1] !== undefined ? m[1] : m[2]);
    if (!v || Object.prototype.hasOwnProperty.call(dict, v)) continue;
    if (!prose(v)) continue;
    out.set(v, (out.get(v) || 0) + 1);
  }
}
const list = [...out.keys()].sort((a, b) => a.length - b.length);
fs.writeFileSync('tools/pending/prose-new.txt', list.join('\n') + (list.length ? '\n' : ''));
console.log('prose candidates', list.length, 'chars', list.reduce((a, b) => a + b.length, 0));
