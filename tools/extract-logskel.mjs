import fs from 'node:fs';
import path from 'node:path';
const DL = String.fromCharCode(36);
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);

const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const callRe = /\.log\(\s*LogTopic\.[A-Z_]+\s*,([\s\S]{0,400}?)\);/g;
  let m;
  while ((m = callRe.exec(raw))) {
    const arg = m[1];
    if (!arg.includes('+') && !arg.includes(DL + '{')) continue;
    let skel = '';
    const parts = arg.split(/(['"])((?:\\.|(?!\1)[\s\S])*?)\1/);
    for (let i = 0; i < parts.length; i++) {
      if (i % 3 === 0) { if (parts[i].trim()) skel += '{}'; }
      else if (i % 3 === 2) { skel += parts[i]; }
    }
    skel = skel.replace(/\s+/g, ' ').trim();
    if (!/[A-Za-z]{2,}/.test(skel)) continue;
    out.set(skel, (out.get(skel) || 0) + 1);
  }
}
const list = [...out.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
fs.writeFileSync('tools/pending/logskel.txt', list.map((e) => e[0]).join('\n') + (list.length ? '\n' : ''));
console.log('log skeletons', list.length);
for (const [s, n] of list) console.log(n, '|', s.slice(0, 130));
