
import fs from 'node:fs';
const lines = fs.readFileSync('tools/pending/seg.txt','utf8').split('\n').filter(Boolean);
const junk = (s) =>
  /^[@}{)\]]/.test(s) || /[{}()\[\]"]/.test(s) || /^(close|help|settings.*|change_circle|add|remove|save|store|filter_alt|feed|timer|bolt|paid|balance|shield|auto_mode|auto_awesome|attach_money|currency_exchange|fast_forward|skip_next|play_arrow|slow_motion_video|pause|format_list_numbered_rtl|local_library|mobile_layout|military_tech|contact_page|favorite|bar_chart|fitness_center|castle|directions_run|forum|self_improvement|model_training|keyboard_double_arrow_up|keyboard_double_arrow_down|person_add|pets|spa|school|science|sports_martial_arts|workspaces|psychology|stars|bolt|delete|file_upload|file_download|download|upload)$/.test(s) ||
  /^[a-z0-9_]+$/.test(s) || s.length < 3;
const real = lines.filter((s) => !junk(s));
fs.writeFileSync('tools/pending/seg2.txt', real.join('\n') + '\n');
console.log('filtered', real.length);
