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
    const v = (m[1] !== undefined ? m[1] : m[2]).replace(/\s+/g, ' ').trim();
    if (v.length < 6 || v.length > 120) continue;
    if (!/ /.test(v) || !/[A-Za-z]{2,}/.test(v)) continue;
    if (/^[a-z_]+$/.test(v)) continue;
    if (/[:;,=+{}()\[\]|<>]|=>|this\.|\bconst\b|\bfunction\b/.test(v)) continue;
    if (v.split(' ').length < 2) continue;
    if (covered(v)) continue;
    // 只关心像“句子片段”的：小写开头且含常见英文词
    out.set(v, (out.get(v) || 0) + 1);
  }
}
const list = [...out.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
console.log('未覆盖 TS 字符串片段', list.length);
const filtered = list.filter(([s]) => !/^(a|an) [a-z]/.test(s) && /^[A-Z]/.test(s)).map(([s]) => s);
fs.writeFileSync('tools/pending/prose2-new.txt', filtered.join('\n') + (filtered.length ? '\n' : ''));
for (const s of filtered) console.log(s.slice(0, 120));
for (const [s, n] of list) if (!/^[A-Z]/.test(s)) console.log('L|', n, s.slice(0, 100));
