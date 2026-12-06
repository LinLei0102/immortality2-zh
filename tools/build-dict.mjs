import fs from 'node:fs';
const DL = String.fromCharCode(36);
const manifest = JSON.parse(fs.readFileSync('tools/zh/manifest.json', 'utf8'));
const dict = {};
const problems = [];
let assigned = 0;
for (const item of manifest) {
  if (!item.list) {
    const obj = JSON.parse(fs.readFileSync('tools/zh/' + item.file, 'utf8'));
    for (const [en, zh] of Object.entries(obj)) {
      if (typeof zh !== 'string' || !zh) { problems.push(item.file + ' empty for ' + en); continue; }
      if (dict[en] !== undefined && dict[en] !== zh) problems.push('conflict ' + en);
      dict[en] = zh; assigned++;
    }
    continue;
  }
  const src = fs.readFileSync('tools/pending/' + item.list + '.txt', 'utf8').split('\n');
  if (src.length && src[src.length - 1] === '') src.pop();
  const arr = JSON.parse(fs.readFileSync('tools/zh/' + item.file, 'utf8'));
  const slice = src.slice(item.start, item.start + arr.length);
  if (slice.length !== arr.length) problems.push(item.file + ' length mismatch ' + arr.length + ' vs ' + slice.length);
  for (let i = 0; i < arr.length; i++) {
    const en = slice[i];
    const zh = arr[i];
    if (typeof zh !== 'string' || !zh) { problems.push(item.file + ' empty #' + (item.start + i)); continue; }
    if (dict[en] !== undefined && dict[en] !== zh) problems.push('conflict ' + en);
    dict[en] = zh; assigned++;
  }
}

const BR = /<br\s*\/?>/i;
const expanded = {};
let splitAdded = 0;
for (const [en, zh] of Object.entries(dict)) {
  expanded[en] = zh;
  if (!BR.test(en)) continue;
  const enParts = en.split(BR);
  const zhParts = zh.split(BR);
  if (enParts.length !== zhParts.length) continue;
  for (let i = 0; i < enParts.length; i++) {
    const a = enParts[i].trim();
    const b = zhParts[i].trim();
    if (!a || !/[A-Za-z]{2,}/.test(a) || !b) continue;
    if (Object.prototype.hasOwnProperty.call(expanded, a) && expanded[a] !== b) continue;
    if (!Object.prototype.hasOwnProperty.call(expanded, a)) splitAdded++;
    expanded[a] = b;
  }
}

let flatAdded = 0;
for (const [en, zh] of Object.entries(expanded)) {
  if (!BR.test(en)) continue;
  const enFlat = en.replace(/<br\s*\/?>/gi, ' ').replace(/\s+/g, ' ').trim();
  const zhFlat = zh.replace(/<br\s*\/?>/gi, '').replace(/\s{2,}/g, ' ').trim();
  if (!enFlat || enFlat === en) continue;
  if (Object.prototype.hasOwnProperty.call(expanded, enFlat)) continue;
  expanded[enFlat] = zhFlat;
  flatAdded++;
}

let aliasAdded = 0;
for (const [en, zh] of Object.entries(expanded)) {
  const squeezed = en.replace(/\s+/g, ' ').trim();
  if (squeezed !== en && !Object.prototype.hasOwnProperty.call(expanded, squeezed)) {
    expanded[squeezed] = zh;
    aliasAdded++;
  }
}


// 标签别名：词条 "Feng Shui Score:" → 同时注册无冒号形式 "Feng Shui Score"，供 "Label: value" 模板后的词级兜底使用
let labelAlias = 0;
for (const [en, zh] of Object.entries(expanded)) {
  if (!/:$/.test(en) || typeof zh !== 'string') continue;
  const bare = en.slice(0, -1).trim();
  const zhBare = zh.replace(/[：:]$/, '').trim();
  if (!bare || !zhBare) continue;
  if (Object.prototype.hasOwnProperty.call(expanded, bare)) continue;
  expanded[bare] = zhBare;
  labelAlias++;
}


// 源码里的 \' 转义：DOM 里是普通撇号，补一条去转义别名
let escAlias = 0;
for (const [en, zh] of Object.entries(expanded)) {
  if (en.indexOf(String.fromCharCode(92) + "'") < 0) continue;
  const plain = en.split(String.fromCharCode(92) + "'").join("'");
  if (Object.prototype.hasOwnProperty.call(expanded, plain)) continue;
  expanded[plain] = zh;
  escAlias++;
}


// 全词首字母大写别名："Manual of Pelt Perception" → "Manual Of Pelt Perception"（titlecase 管道会这样输出）
let allTitleAlias = 0;
for (const [en, zh] of Object.entries(expanded)) {
  if (!/ /.test(en)) continue;
  if (!/^[A-Za-z]/.test(en)) continue;
  const allTitle = en.split(' ').map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(' ');
  if (allTitle === en) continue;
  if (Object.prototype.hasOwnProperty.call(expanded, allTitle)) continue;
  expanded[allTitle] = zh;
  allTitleAlias++;
}


// camelCase → "Camel Case" 别名（camelToTitle 管道会把 oddJobs 显示成 Odd Jobs）
let camelAlias = 0;
const camelToTitle = (s) => s.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()).trim();
for (const [en, zh] of Object.entries(expanded)) {
  if (!/^[a-z]+(?:[A-Z][a-z]*)+$/.test(en)) continue;
  const alt = camelToTitle(en);
  if (alt === en) continue;
  if (Object.prototype.hasOwnProperty.call(expanded, alt)) continue;
  expanded[alt] = zh;
  camelAlias++;
}


// 仅首字母大写别名（titlecase 管道对 jack-o-lantern → Jack-o-lantern）
let firstCapAlias = 0;
for (const [en, zh] of Object.entries(expanded)) {
  if (typeof zh !== 'string' || !zh) continue;
  if (!/^[a-z][a-z0-9'\-\/ ]*$/.test(en)) continue;
  if (en.length < 3) continue;
  const alt = en.charAt(0).toUpperCase() + en.slice(1);
  if (alt === en) continue;
  if (Object.prototype.hasOwnProperty.call(expanded, alt)) continue;
  expanded[alt] = zh;
  firstCapAlias++;
}

let titleAlias = 0;
const titleCase = (s) => s.split(' ').map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w)).join(' ');
for (const [en, zh] of Object.entries(expanded)) {
  if (!/^[a-z][a-z ]*$/.test(en)) continue;
  if (en.length < 3) continue;
  const tc = titleCase(en);
  if (tc === en || Object.prototype.hasOwnProperty.call(expanded, tc)) continue;
  expanded[tc] = zh;
  titleAlias++;
}

const SPECIALS = new Set(['.', '*', '+', '?', '^', DL, '{', '}', '(', ')', '|', '[', ']', '\\']);
function escRe(s) {
  let out = '';
  for (const ch of s) out += SPECIALS.has(ch) ? '\\' + ch : ch;
  return out;
}

const readJson = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : []);

// 句子片段 + 后续名称：词典里以 the/a/an/of/for/to/with/and 结尾的片段，
// 额外生成 “片段 + 空格 + 任意内容” 的模板，用于 “… unlocked the <手册名>” 这类拼接。
const fragPats = [];
for (const [en, zh] of Object.entries(expanded)) {
  if (typeof zh !== 'string' || !zh) continue;
  if (en.length < 20) continue;
  if (!/(the|a|an|of|for|to|with|and|by|from)$/i.test(en)) continue;
  if (/[{}]/.test(en)) continue;
  fragPats.push({ re: '^' + escRe(en) + ' (.+)' + DL, to: zh + DL + '1' });
}

const qualityPats = readJson('tools/zh/monster-quality.json')
  .slice()
  .sort((a, b) => b.en.length - a.en.length)
  .map((q) => ({ re: '^' + escRe(q.en) + ' (.+)' + DL + '', to: q.zh + DL + '1' }));
const logPats = readJson('tools/zh/log-patterns.json').map((p) => {
  if (p.re) return { re: p.re, to: p.to };
  const src = p.skel.split('{}').map((x) => escRe(x)).join('(.+?)');
  return { re: '^' + src + DL, to: p.to };
});
const basePatterns = readJson('tools/zh/patterns.json');
// 顺序即优先级：敌人品质 → 日志骨架（最具体）→ 片段拼接 → 手写界面模板
const patterns = qualityPats.concat(logPats.concat(fragPats.concat(basePatterns)));

fs.mkdirSync('immortalityidle.github.io/src/assets/zh', { recursive: true });
const namesPath = 'tools/zh/names-zh.json';
const names = fs.existsSync(namesPath) ? JSON.parse(fs.readFileSync(namesPath, 'utf8')) : {};
fs.writeFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js',
  'window.__ZH_DICT = ' + JSON.stringify(expanded) + ';\n' +
  'window.__ZH_PATTERNS = ' + JSON.stringify(patterns.map((p) => [p.re, p.flags || '', p.to])) + ';\n' +
  'window.__ZH_NAMES = ' + JSON.stringify(names) + ';\n');
console.log('names', Object.keys(names).length);
console.log('dict', Object.keys(expanded).length, '| assigned', assigned, '| br-split', splitAdded, '| flat-br', flatAdded, '| ws-alias', aliasAdded, '| title-alias', titleAlias, '| first-cap', firstCapAlias, '| camel-alias', camelAlias, '| all-title', allTitleAlias, '| esc-alias', escAlias, '| label-alias', labelAlias, '| frag-pats', fragPats.length, '| patterns', patterns.length, '(quality', qualityPats.length, '/ log', logPats.length + ')');
if (problems.length) { console.log('PROBLEMS', problems.length); console.log(problems.slice(0, 10).join('\n')); }
