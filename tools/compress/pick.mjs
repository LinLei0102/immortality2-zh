import fs from 'node:fs';
import path from 'node:path';
const COMP = path.resolve('compressed/images');
const all = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else all.push(path.relative(COMP,p).split(path.sep).join('/'));}})(COMP);
const out = [];
for (let i = 0; i < 12; i++) out.push(all[Math.floor((i + 0.5) * all.length / 12)]);
fs.writeFileSync('tools/compress/sample-list.txt', out.join('\n'));
console.log(out.join('\n'));