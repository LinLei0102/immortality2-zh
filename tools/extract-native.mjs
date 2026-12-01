
import fs from 'node:fs';
import path from 'node:path';
const src = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const dict = JSON.parse(src.split('window.__ZH_DICT = ')[1].split(';\nwindow.__ZH_PATTERNS')[0]);
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);
const out = [];
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const re = /\b(confirm|prompt|alert)\s*\(\s*(['"`])((?:\\.|(?!\2)[\s\S])*?)\2/g;
  let m;
  while ((m = re.exec(raw))) {
    const kind = m[1];
    let text = m[3].replace(/\\n/g, '\n').replace(/\\'/g, "'").replace(/\\"/g, '"');
    text = text.replace(/\s+/g, ' ').trim();
    out.push({ kind, text, file: path.relative(ROOT, f), inDict: Object.prototype.hasOwnProperty.call(dict, text) });
  }
}
const uniq = new Map();
for (const o of out) if (!uniq.has(o.text)) uniq.set(o.text, o);
const list = [...uniq.values()];
fs.writeFileSync('tools/pending/native.txt', list.filter(o => !o.inDict).map(o => o.text).join('\n') + (list.filter(o => !o.inDict).length ? '\n' : ''));
console.log('native dialogs', list.length, '| 未入词典', list.filter(o => !o.inDict).length);
for (const o of list.slice(0, 20)) console.log(o.inDict ? '[OK]' : '[--]', o.kind, '|', o.text.slice(0, 90));
