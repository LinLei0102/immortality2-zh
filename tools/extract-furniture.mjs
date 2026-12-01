import fs from 'node:fs';
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/item-repo.service.ts', 'utf8');
const pick = (field) => {
  const re = new RegExp(field + ":\\s*'((?:\\\\.|[^'\\\\])*)'", 'g');
  const out = new Map();
  let m;
  while ((m = re.exec(raw))) out.set(m[1], (out.get(m[1]) || 0) + 1);
  return [...out.entries()].sort((a, b) => b[1] - a[1]);
};
console.log('subtype:', JSON.stringify(pick('subtype').map((x) => x[0])));
console.log('color:', JSON.stringify(pick('color').map((x) => x[0])));
