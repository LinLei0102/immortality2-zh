import fs from 'node:fs';
const edits = [
  ['immortalityidle.github.io/src/app/layout-options-modal/layout-options-modal.component.ts', "inputSave = 'Layout #1';", "inputSave = '布局 #1';"],
  ['immortalityidle.github.io/src/app/time-options-panel/time-options-panel.component.ts', "inputSave = 'Saved Schedule #1';", "inputSave = '已存日程 #1';"],
];
for (const [f, from, to] of edits) {
  let s = fs.readFileSync(f, 'utf8');
  if (!s.includes(from)) { console.log('SKIP', f); continue; }
  fs.writeFileSync(f, s.split(from).join(to));
  console.log('OK', f);
}
// 跟随者指派默认名（若存在）
const f2 = 'immortalityidle.github.io/src/app/follower-options-modal/follower-options-modal.component.ts';
if (fs.existsSync(f2)) {
  let s = fs.readFileSync(f2, 'utf8');
  if (s.includes("'Saved Assignments #1'")) { fs.writeFileSync(f2, s.split("'Saved Assignments #1'").join("'已存派遣 #1'")); console.log('OK', f2); }
  else console.log('SKIP follower default');
}
