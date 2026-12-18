import fs from 'node:fs';
for (const p of ['offline/desktop/package.json', 'offline/mobile/package.json']) {
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  j.version = '2.0.9';
  fs.writeFileSync(p, JSON.stringify(j, null, 2) + '\n');
  console.log(p, '->', j.version);
}
let g = fs.readFileSync('offline/mobile/android/app/build.gradle', 'utf8');
g = g.replace('versionCode 20050', 'versionCode 20090').replace('versionName "2.0.5"', 'versionName "2.0.9"');
fs.writeFileSync('offline/mobile/android/app/build.gradle', g);
console.log(g.match(/versionCode \d+/)[0], g.match(/versionName "[^"]+"/)[0]);