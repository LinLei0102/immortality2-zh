import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.html')) files.push(p);}})(ROOT);

const exprRe = /\{\{[\s\S]*?\}\}/g;
const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, ' ');
  // 文本节点（标签之间）
  for (const chunk of raw.split(/<[^>]*>/)) {
    if (!chunk.includes('{{')) continue;
    let s = chunk.replace(exprRe, '{}').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    if (s === '{}') continue;
    out.set(s, (out.get(s) || 0) + 1);
  }
}
const list = [...out.keys()].sort((a, b) => a.length - b.length);
fs.writeFileSync('tools/pending/textskel.txt', list.join('\n') + (list.length ? '\n' : ''));
console.log('文本节点插值骨架', list.length);
for (const s of list) console.log(' -', s.slice(0, 120));
