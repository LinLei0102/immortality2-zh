import fs from 'node:fs';
import path from 'node:path';
const BT = String.fromCharCode(96);
const DL = String.fromCharCode(36);
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);

function scanTemplates(raw) {
  const res = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] !== BT) continue;
    let j = i + 1;
    let buf = '';
    while (j < raw.length) {
      const c = raw[j];
      if (c === '\\') { buf += raw[j] + raw[j + 1]; j += 2; continue; }
      if (c === BT) break;
      buf += c;
      j++;
    }
    res.push(buf);
    i = j;
  }
  return res;
}

const exprRe = new RegExp('\\' + DL + '\\{[\\s\\S]*?\\}', 'g');
const out = new Map();
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  for (const t of scanTemplates(raw)) {
    if (!t.includes(DL + '{')) continue;
    let s = t.replace(exprRe, '{}');
    s = s.split('\\n').join('<br>').replace(/\s+/g, ' ').trim();
    if (!/[A-Za-z]{2,}/.test(s) || !/ /.test(s) || s.length < 8 || s.length > 400) continue;
    out.set(s, (out.get(s) || 0) + 1);
  }
}
const list = [...out.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
fs.writeFileSync('tools/pending/tpl-str.txt', list.map((e) => e[0]).join('\n') + (list.length ? '\n' : ''));
console.log('template skeletons', list.length);
for (const [s, n] of list.slice(0, 30)) console.log(n, '|', s.slice(0, 110));
