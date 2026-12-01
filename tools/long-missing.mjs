
import fs from 'node:fs';
import path from 'node:path';
const src = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const dict = JSON.parse(src.split('window.__ZH_DICT = ')[1].split(';\nwindow.__ZH_PATTERNS')[0]);
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.html')) files.push(p);}})(ROOT);
const clean = (s) => s.replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const found = new Map();
function push(s){ if(!s || !/[A-Za-z]{2,}/.test(s) || s.length < 100) return; if (Object.prototype.hasOwnProperty.call(dict, s)) return; found.set(s, (found.get(s)||0)+1); }
for (const f of files) {
  const raw = fs.readFileSync(f,'utf8').replace(/<!--[\s\S]*?-->/g,' ');
  const attrRe = /(?:tooltip|matTooltip|placeholder|title|aria-label)="([^"]*)"/g;
  let m; while ((m = attrRe.exec(raw))) push(clean(m[1].replace(/<br\s*\/?>/gi,' ')));
  for (const chunk of raw.split(/<[^>]*>/)) push(clean(chunk.replace(/\{\{[\s\S]*?\}\}/g,' ')));
}
const list = [...found.keys()].sort((a,b)=>a.length-b.length);
fs.writeFileSync('tools/pending/long.txt', list.join('\n') + (list.length?'\n':''));
console.log('long missing', list.length, 'chars', list.reduce((a,b)=>a+b.length,0));
