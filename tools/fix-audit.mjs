import fs from 'node:fs';
const p = 'tools/audit.mjs';
const lines = fs.readFileSync(p, 'utf8').split('\n');
const idx = lines.findIndex((l) => l.startsWith('const junk = (s) =>'));
lines[idx] = 'const junk = (s) =>';
lines[idx + 1] = '  /^[@}{)\]]/.test(s) || /[{}]/.test(s) || ICONS.has(s) || /^[a-z0-9_]+$/.test(s) || s.length < 3 ||';
lines[idx + 2] = '  /\\}\\s*>|\\)\\s*\\?|\\$event|=>/.test(s);';
fs.writeFileSync(p, lines.join('\n'));
console.log('patched line', idx);
