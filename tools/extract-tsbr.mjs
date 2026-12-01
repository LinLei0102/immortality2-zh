import fs from 'node:fs';
import path from 'node:path';
const gsrc = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const DICT = JSON.parse(gsrc.slice(gsrc.indexOf('{'), gsrc.lastIndexOf('};', gsrc.indexOf('window.__ZH_PATTERNS')) + 1));
const RAWP = JSON.parse(gsrc.slice(gsrc.indexOf('[', gsrc.indexOf('window.__ZH_PATTERNS')), gsrc.lastIndexOf('];') + 1));
const PATS = RAWP.map((p) => new RegExp(p[0], p[1] || ''));
const covered = (s) => Object.prototype.hasOwnProperty.call(DICT, s) || PATS.some((re) => re.test(s));
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);
const out = new Map();
const strRe = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g;
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, ' ');
  let m;
  while ((m = strRe.exec(raw))) {
    const v = m[1] !== undefined ? m[1] : m[2];
    if (!v.includes('<br')) continue;
    for (let seg of v.split(/<br\s*\/?>/i)) {
      seg = seg.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
      if (!seg || !/[A-Za-z]{2,}/.test(seg)) continue;
      if (seg.length < 3 || seg.length > 200 || /[{}]/.test(seg)) continue;
      if (covered(seg)) continue;
      out.set(seg, (out.get(seg) || 0) + 1);
    }
  }
}
const list = [...out.keys()].sort((a, b) => a.localeCompare(b));
fs.writeFileSync('tools/pending/tsbr.txt', list.join('\n') + (list.length ? '\n' : ''));
console.log('TS <br> 片段缺口（含模板判定）', list.length);
for (const s of list) console.log(' -', s.slice(0, 120));
