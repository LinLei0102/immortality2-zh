import fs from 'node:fs';
import path from 'node:path';

const gsrc = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const DICT = JSON.parse(gsrc.slice(gsrc.indexOf('{'), gsrc.lastIndexOf('};', gsrc.indexOf('window.__ZH_PATTERNS')) + 1));
const RAWP = JSON.parse(gsrc.slice(gsrc.indexOf('[', gsrc.indexOf('window.__ZH_PATTERNS')), gsrc.lastIndexOf('];') + 1));
const PATS = RAWP.map((p) => new RegExp(p[0], p[1] || ''));
const coveredOne = (s) => Object.prototype.hasOwnProperty.call(DICT, s) || PATS.some((re) => re.test(s));
const covered = (s) => {
  if (coveredOne(s)) return true;
  if (!/<br/i.test(s)) return false;
  return s.split(/<br\s*\/?>/i).map((x) => x.trim()).filter(Boolean).every((x) => coveredOne(x));
};

const ROOT = path.resolve('immortalityidle.github.io/src/app');
const html = [], ts = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.html')) html.push(p); else if(e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) ts.push(p);}})(ROOT);

const exprRe = /\{\{[\s\S]*?\}\}/g;
const icons = new Set('help close settings store local_library save contact_page favorite bar_chart fitness_center castle directions_run forum self_improvement feed filter_alt timer format_list_numbered_rtl mobile_layout military_tech add remove delete download upload search edit clear pause play_arrow fast_forward skip_next slow_motion_video bolt paid balance shield auto_mode auto_awesome attach_money currency_exchange model_training person_add pets spa school science speed people group person star stars monetization_on sell inventory_2 book menu_book visibility tune grading emoji_events workspaces psychology public nature local_fire_department water_drop grass landscape sailing directions_boat directions_walk hotel home house storefront shopping_cart payments savings account_balance trending_up insights calendar_month event schedule'.split(' '));
const out = new Map();
const add = (kind, s) => {
  if (!s || !/[A-Za-z]{2,}/.test(s) || s.length < 3 || s.length > 240) return;
  if (/^[a-z0-9_]+$/.test(s)) return;
  if (/\{\}/.test(s) && !/[A-Za-z]{2,}/.test(s.replace(/\{\}/g, ''))) return;
  if (covered(s)) return;
  const key = kind + ' | ' + s;
  out.set(key, (out.get(key) || 0) + 1);
};

// 1) 模板文本节点插值
for (const f of html) {
  const raw = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, ' ');
  for (const chunk of raw.split(/<[^>]*>/)) {
    if (!chunk.includes('{{')) continue;
    const s = chunk.replace(exprRe, '{}').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (s !== '{}') add('TEXT', s);
  }
  // 1b) 纯静态文本节点（不含插值）
  for (const chunk of raw.split(/<[^>]*>/)) {
    if (chunk.includes('{{')) continue;
    const s = chunk.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s || s.length < 3) continue;
    if (/^[a-z0-9_]+$/.test(s)) continue;
    if (icons.has(s)) continue;
    if (/[@{}]|=>|\$index|\$event|\$first|track |\|\s*keyvalue|\?\s*'|:\s*''/.test(s)) continue;
    if (s.length > 70) continue;
    add('STATIC', s);
  }
  // 2) tooltip 属性插值
  const attrRe = /(?:tooltip|matTooltip)\s*=\s*(['"])([\s\S]*?)\1/g;
  let m;
  while ((m = attrRe.exec(raw))) {
    if (!m[2].includes('{{')) continue;
    const s = m[2].replace(exprRe, '{}').replace(/<br\s*\/?>/gi, '<br>').replace(/\s+/g, ' ').trim();
    add('ATTR', s);
  }
}
// 3) TS 里 <br> 分段
const strRe = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"/g;
for (const f of ts) {
  const raw = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, ' ');
  let m;
  while ((m = strRe.exec(raw))) {
    const v = m[1] !== undefined ? m[1] : m[2];
    if (!v.includes('<br')) continue;
    for (let seg of v.split(/<br\s*\/?>/i)) add('BR', seg.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim());
  }
}
// 4) 日志拼接骨架
const logRe = /\.log\(\s*LogTopic\.[A-Z_]+\s*,([\s\S]{0,400}?)\);/g;
for (const f of ts) {
  const raw = fs.readFileSync(f, 'utf8');
  let m;
  while ((m = logRe.exec(raw))) {
    const arg = m[1];
    if (!arg.includes('+') && !arg.includes(String.fromCharCode(36) + '{')) continue;
    let skel = '';
    const parts = arg.split(/(['"])((?:\\.|(?!\1)[\s\S])*?)\1/);
    for (let i = 0; i < parts.length; i++) {
      if (i % 3 === 0) { if (parts[i].trim()) skel += '{}'; }
      else if (i % 3 === 2) skel += parts[i];
    }
    add('LOG', skel.replace(/\s+/g, ' ').trim());
  }
}
const list = [...out.keys()].sort();
fs.writeFileSync('tools/pending/gaps.txt', list.join('\n') + (list.length ? '\n' : ''));
console.log('未覆盖条目', list.length);
for (const s of list) console.log(' -', s.slice(0, 150));
