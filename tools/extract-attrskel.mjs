import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.html')) files.push(p);}})(ROOT);

const out = new Map();
const exprRe = /\{\{[\s\S]*?\}\}/g;
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const attrRe = /(?:tooltip|matTooltip)\s*=\s*(['"])([\s\S]*?)\1/g;
  let m;
  while ((m = attrRe.exec(raw))) {
    let s = m[2];
    if (!s.includes('{{')) continue;
    s = s.replace(exprRe, '{}');
    s = s.replace(/<br\s*\/?>/gi, '<br>').replace(/\s+/g, ' ').trim();
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    out.set(s, (out.get(s) || 0) + 1);
  }
}
const list = [...out.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
fs.writeFileSync('tools/pending/attrs-tpl.txt', list.map((e) => e[0]).join('\n') + (list.length ? '\n' : ''));
console.log('attr skeletons', list.length);
for (const [s, n] of list) console.log(n, '|', s.slice(0, 130));
