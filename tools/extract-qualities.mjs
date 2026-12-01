import fs from 'node:fs';
const raw = fs.readFileSync('immortalityidle.github.io/src/app/game-state/battle.service.ts', 'utf8');
const start = raw.indexOf('private monsterQualities = [');
const end = raw.indexOf('];', start);
const block = raw.slice(start, end);
const list = [...block.matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]);
console.log('qualities', list.length);
console.log(JSON.stringify(list, null, 0));
