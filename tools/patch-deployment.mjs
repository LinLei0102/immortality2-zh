import fs from 'node:fs';
const f = 'immortalityidle.github.io/src/app/game-state/game-state.service.ts';
const s = fs.readFileSync(f, 'utf8');
const start = s.indexOf('  getDeploymentFlavor() {');
const end = s.indexOf('  public joinTheGodsClick()');
if (start < 0 || end < 0) { console.log('markers not found'); process.exit(1); }
const repl = fs.readFileSync('tools/patch/deployment-new.txt', 'utf8');
fs.writeFileSync(f, s.slice(0, start) + repl + s.slice(end));
console.log('patched getDeploymentFlavor');