import fs from 'node:fs';
const p = 'tools/audit.mjs';
let lines = fs.readFileSync(p, 'utf8').split('\n');
const idx = lines.findIndex((l) => l.startsWith('const junk = (s) =>'));
lines.splice(idx, 3,
  'const junk = (s) =>',
  '  /^[@}{)\\]]/.test(s) || /[{}]/.test(s) || ICONS.has(s) || /^[a-z0-9_]+$/.test(s) || s.length < 3 ||',
  '  /\\}\\s*>|\\)\\s*\\?|\\$event|=>/.test(s);',
  "const clean = (s) => s.replace(/&nbsp;/g, ' ').replace(/\\s+/g, ' ').trim();"
);
fs.writeFileSync(p, lines.join('\n'));
console.log('ok');
