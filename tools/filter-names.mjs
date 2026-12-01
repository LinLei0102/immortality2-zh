import fs from 'node:fs';
const lines = fs.readFileSync('tools/pending/items.txt', 'utf8').split('\n').filter(Boolean);
const isCamel = (s) => /^[a-z]+([A-Z][a-z0-9]*)+$/.test(s);
const ok = lines.filter((s) => !isCamel(s) && (/ /.test(s) || s.length >= 4));
fs.writeFileSync('tools/pending/items2.txt', ok.join('\n') + (ok.length ? '\n' : ''));
console.log('可显示名称', ok.length);
console.log(ok.join(' | ').slice(0, 1800));
