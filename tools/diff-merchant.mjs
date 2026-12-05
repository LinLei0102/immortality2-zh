import fs from 'node:fs';
const get = (p) => {
  const s = fs.readFileSync(p, 'utf8');
  const i = s.indexOf('merchantWork(workstation: Workstation) {');
  if (i < 0) return null;
  let depth = 0, j = s.indexOf('{', i);
  for (let k = j; k < s.length; k++) {
    if (s[k] === '{') depth++;
    else if (s[k] === '}') { depth--; if (depth === 0) return s.slice(i, k + 1); }
  }
  return null;
};
const a = get('.upstream-old/src_app_game-state_home.service.ts');
const b = get('immortalityidle.github.io/src/app/game-state/home.service.ts');
console.log('v2.0.4 长度', a ? a.length : 'N/A', '| v2.0.5 长度', b ? b.length : 'N/A');
console.log('一致:', a === b);
if (a !== b && a && b) {
  const al = a.split('\n'), bl = b.split('\n');
  for (let i = 0; i < Math.max(al.length, bl.length); i++) if (al[i] !== bl[i]) console.log('行', i + 1, '\n  old:', (al[i] || '').trim(), '\n  new:', (bl[i] || '').trim());
}
