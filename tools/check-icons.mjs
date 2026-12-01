import fs from 'node:fs';
import path from 'node:path';
const gsrc = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const DICT = JSON.parse(gsrc.slice(gsrc.indexOf('{'), gsrc.lastIndexOf('};', gsrc.indexOf('window.__ZH_PATTERNS')) + 1));
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.html')) files.push(p);}})(ROOT);
const ligs = new Set();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const re = /<mat-icon[^>]*>([^<]+)<\/mat-icon>/g;
  let m;
  while ((m = re.exec(raw))) {
    const t = m[1].trim();
    if (/^[a-z0-9_]+$/.test(t)) ligs.add(t);
  }
}
const hit = [...ligs].filter((l) => DICT[l] !== undefined);
console.log('模板内图标连字', ligs.size, '| 与词典冲突', hit.length);
console.log(hit.map((l) => l + ' → ' + DICT[l]).join('\n'));
