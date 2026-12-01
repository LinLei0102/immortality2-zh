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
const bad = (v) =>
  v.length < 3 || v.length > 120 ||
  !/[A-Za-z]{2,}/.test(v) ||
  /[:;,=+{}()\[\]|<>]|=>|this\.|\bconst\b|\bfunction\b|\\n/.test(v) ||
  /^(a|an) [a-z]/.test(v) ||            // 敌人品质前缀（已有模板）
  /^(Your follower|The power of darklight|You don|Alchemy Success! Created a|and imbued|distilled essences|attribute pills|longevity pills|\. Keep up)/.test(v) ||
  / (a|an|the|of|for|to|from|with)$/.test(v);
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, ' ');
  let m;
  while ((m = strRe.exec(raw))) {
    const v = (m[1] !== undefined ? m[1] : m[2]).replace(/\s+/g, ' ').trim();
    if (bad(v)) continue;
    if (covered(v)) continue;
    if (v.split(' ').length < 2 || v.split(' ').length > 7) continue;
    if (/^[a-z]+[A-Z]/.test(v)) continue;
    if (!/^[A-Z]/.test(v)) continue;
    out.set(v, (out.get(v) || 0) + 1);
  }
}
const list = [...out.keys()].sort((a, b) => a.localeCompare(b));
fs.writeFileSync('tools/pending/names-new.txt', list.join('\n') + (list.length ? '\n' : ''));
console.log('名称类缺口', list.length);
