import fs from 'node:fs';
import path from 'node:path';
const gsrc = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const DICT = JSON.parse(gsrc.slice(gsrc.indexOf('{'), gsrc.lastIndexOf('};', gsrc.indexOf('window.__ZH_PATTERNS')) + 1));
const RAWP = JSON.parse(gsrc.slice(gsrc.indexOf('[', gsrc.indexOf('window.__ZH_PATTERNS')), gsrc.lastIndexOf('];') + 1));
const PATS = RAWP.map((p) => new RegExp(p[0], p[1] || ''));
const covered = (s) => Object.prototype.hasOwnProperty.call(DICT, s) || PATS.some((re) => re.test(s));
const DL = String.fromCharCode(36);
const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) files.push(p);}})(ROOT);
const statics = new Map();
const skels = new Map();
const callRe = /\.(?:log|injury|fullLog)\(\s*LogTopic\.[A-Z_]+\s*,\s*(?:LogType\.[A-Z_]+\s*,\s*)?([\s\S]{0,500}?)\);/g;
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, ' ');
  let m;
  while ((m = callRe.exec(raw))) {
    const arg = m[1].trim();
    if (!arg.includes('+') && !arg.includes(DL + '{')) {
      const lit = arg.match(/^'((?:\\.|[^'\\])*)'$|^"((?:\\.|[^"\\])*)"$/);
      if (lit) {
        const v = (lit[1] !== undefined ? lit[1] : lit[2]).replace(/\s+/g, ' ').trim();
        if (/[A-Za-z]{2,}/.test(v) && !covered(v)) statics.set(v, (statics.get(v) || 0) + 1);
      }
      continue;
    }
    let skel = '';
    const parts = arg.split(/(['"])((?:\\.|(?!\1)[\s\S])*?)\1/);
    for (let i = 0; i < parts.length; i++) {
      if (i % 3 === 0) { if (parts[i].trim()) skel += '{}'; }
      else if (i % 3 === 2) skel += parts[i];
    }
    skel = skel.replace(/\s+/g, ' ').trim();
    if (/[A-Za-z]{2,}/.test(skel) && !covered(skel)) skels.set(skel, (skels.get(skel) || 0) + 1);
  }
}
console.log('未覆盖静态日志', statics.size, '| 未覆盖拼接骨架', skels.size);
const statList = [...statics.keys()].sort();
fs.writeFileSync('tools/pending/logstatics-new.txt', statList.join('\n') + (statList.length ? '\n' : ''));
for (const s of statList) console.log('  S|', s.slice(0, 120));
for (const s of [...skels.keys()].sort()) console.log('  K|', s.slice(0, 120));
