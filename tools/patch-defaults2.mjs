import fs from 'node:fs';
const f = 'immortalityidle.github.io/src/app/follower-management-panel/follower-management-panel.component.ts';
let s = fs.readFileSync(f, 'utf8');
if (s.includes("'Saved Assignments #1'")) { fs.writeFileSync(f, s.split("'Saved Assignments #1'").join("'已存派遣 #1'")); console.log('OK assignments'); }
else console.log('no match');
