import fs from 'node:fs';
import path from 'node:path';
const src = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const DICT = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('};', src.indexOf('window.__ZH_PATTERNS')) + 1));
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);
const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const re = /\b(?:name|id|displayName)\s*:\s*'([^']{2,40})'/g;
  let m;
  while ((m = re.exec(raw))) {
    const v = m[1];
    if (!/[A-Za-z]/.test(v)) continue;
    if (DICT[v]) continue;
    out.set(v, (out.get(v) || 0) + 1);
  }
}
const list = [...out.keys()].sort((a, b) => a.localeCompare(b));
fs.writeFileSync('tools/pending/items.txt', list.join('\n') + (list.length ? '\n' : ''));
console.log('未译 name/id 词条', list.length);
console.log(list.slice(0, 40).join(' | '));
