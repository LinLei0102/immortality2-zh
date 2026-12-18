import fs from 'node:fs';
const edits = [
  ['immortalityidle.github.io/src/app/layout-options-modal/layout-options-modal.component.ts', "inputSave = 'Layout #1';", "inputSave = '布局 #1';", "inputSave = '布局 #1'"],
  ['immortalityidle.github.io/src/app/time-options-panel/time-options-panel.component.ts', "inputSave = 'Saved Schedule #1';", "inputSave = '已存日程 #1';", "inputSave = '已存日程 #1'"],
  ['immortalityidle.github.io/src/app/follower-management-panel/follower-management-panel.component.ts', "inputSave = 'Saved Assignments #1';", "inputSave = '已存派遣 #1';", "inputSave = '已存派遣 #1'"],
];
for (const [p, from, to, already] of edits) {
  let s = fs.readFileSync(p, 'utf8');
  if (s.includes(already)) { console.log('已存在', p); continue; }
  if (!s.includes(from)) { console.log('未找到标记', p); continue; }
  s = s.replace(from, to);
  fs.writeFileSync(p, s);
  console.log('已改写', p);
}