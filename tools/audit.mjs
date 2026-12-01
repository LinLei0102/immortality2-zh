
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const dict = JSON.parse(src.split('window.__ZH_DICT = ')[1].split(';\nwindow.__ZH_PATTERNS')[0]);
const has = (s) => Object.prototype.hasOwnProperty.call(dict, s);

const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) files.push(p);
  }
})(ROOT);

const BR = /<br\s*\/?>/i;
const INTERP = /\{\{[\s\S]*?\}\}/g;
const ICONS = new Set(('close help settings change_circle add remove save store filter_alt feed timer bolt paid balance shield ' +
  'auto_mode auto_awesome attach_money currency_exchange fast_forward skip_next play_arrow slow_motion_video pause ' +
  'format_list_numbered_rtl local_library mobile_layout military_tech contact_page favorite bar_chart fitness_center ' +
  'castle directions_run forum self_improvement model_training keyboard_double_arrow_up keyboard_double_arrow_down ' +
  'person_add pets spa school science sports_martial_arts workspaces psychology stars delete file_upload file_download ' +
  'download upload speed people group').split(' '));

const junk = (s) =>
  /^[@}{)\]]/.test(s) || /[{}]/.test(s) || ICONS.has(s) || /^[a-z0-9_]+$/.test(s) || s.length < 3 ||
  /\}\s*>|\)\s*\?|\$event|=>/.test(s);
const clean = (s) => s.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const missing = new Map();
const addMissing = (s) => {
  if (!s || !/[A-Za-z]{2,}/.test(s) || has(s) || junk(s)) return;
  missing.set(s, (missing.get(s) || 0) + 1);
};
function segments(raw) {
  const out = [];
  for (const part of raw.split(INTERP)) for (const seg of part.split(BR)) {
    const t = clean(seg);
    if (t) out.push(t);
  }
  return out;
}

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, ' ');
  const attrRe = /(?:tooltip|matTooltip|placeholder|title|aria-label)="([^"]*)"/g;
  let m;
  while ((m = attrRe.exec(raw))) for (const s of segments(m[1])) addMissing(s);
  for (const chunk of raw.split(/<[^>]*>/)) for (const s of segments(chunk)) addMissing(s);
}

const list = [...missing.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
fs.mkdirSync('tools/pending', { recursive: true });
fs.writeFileSync('tools/pending/seg.txt', list.map((e) => e[0]).join('\n') + (list.length ? '\n' : ''));
console.log('missing segments', list.length);
for (const [s] of list.slice(0, 8)) console.log(' -', s.slice(0, 100));
