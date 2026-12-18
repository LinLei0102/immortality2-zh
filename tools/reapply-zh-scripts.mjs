import fs from 'node:fs';
const p = 'immortalityidle.github.io/package.json';
const j = JSON.parse(fs.readFileSync(p, 'utf8'));
Object.assign(j.scripts, {
  'zh:dict': 'cd .. && node tools/build-dict.mjs && node tools/sync-overlay.mjs',
  'zh:build': 'ng build --configuration production --base-href ./',
  'zh:pages': 'bash ../scripts/publish-pages.sh https://github.com/LinLei0102/immortality2-zh.git gh-pages',
  'zh:offline': 'bash ../tools/rebuild-offline.sh',
  'zh:upload': 'cd .. && bash tools/upload-release.sh',
  'zh:release': 'npm run zh:dict && npm run zh:build && npm run zh:pages && npm run zh:offline',
});
fs.writeFileSync(p, JSON.stringify(j, null, 2) + '\n');
console.log('version', j.version, '| scripts', Object.keys(j.scripts).join(' '));