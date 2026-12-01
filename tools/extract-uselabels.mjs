import fs from 'node:fs';
import path from 'node:path';
const gsrc = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const DICT = JSON.parse(gsrc.slice(gsrc.indexOf('{'), gsrc.lastIndexOf('};', gsrc.indexOf('window.__ZH_PATTERNS')) + 1));
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);
const fields = ['useLabel', 'useDescription', 'useDesc'];
const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  for (const fld of fields) {
    const re = new RegExp(fld + "\\s*:\\s*'((?:\\\\.|[^'\\\\])*)'", 'g');
    let m;
    while ((m = re.exec(raw))) {
      const v = m[1];
      if (!/[A-Za-z]/.test(v) || DICT[v]) continue;
      out.set(v, (out.get(v) || 0) + 1);
    }
  }
}
console.log('未译 useLabel/useDescription', out.size);
for (const [k, n] of [...out.entries()].sort((a, b) => b[1] - a[1])) console.log(n, '|', k.slice(0, 90));
