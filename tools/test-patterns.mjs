import fs from 'node:fs';
const src = fs.readFileSync('immortalityidle.github.io/src/assets/zh/zh-dict.js', 'utf8');
const DICT = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('};', src.indexOf('window.__ZH_PATTERNS')) + 1));
const PATS = JSON.parse(src.slice(src.indexOf('[', src.indexOf('window.__ZH_PATTERNS')), src.lastIndexOf('];') + 1));
const WORD_KEYS = Object.keys(DICT).filter((k) => /^[A-Z][A-Za-z0-9 '!?,.\-]{2,}$/.test(k) && !/^(Discord|Shaolin Dub)$/.test(k)).sort((a, b) => b.length - a.length);
function escRe(s) { let o = ''; for (const c of s) o += '.^$*+?()[]{}|\\'.includes(c) ? '\\' + c : c; return o; }
function wordPass(s) {
  if (!/[A-Za-z]{2,}/.test(s)) return s;
  let out = s;
  for (const k of WORD_KEYS) {
    const re = new RegExp('(^|[^A-Za-z])' + escRe(k) + '(?![A-Za-z])', 'gi');
    if (!re.test(out)) continue;
    re.lastIndex = 0;
    out = out.replace(re, (m, p1) => p1 + DICT[k]);
  }
  return out.replace(/([\u4e00-\u9fff]) +([\u4e00-\u9fff])/g, '$1$2');
}
const patterns = PATS.map((p) => [new RegExp(p[0], p[1] || ''), p[2]]);
function tr(text) {
  const lead = text.match(/^\s*/)[0];
  const trail = text.match(/\s*$/)[0];
  const core = text.slice(lead.length, text.length - trail.length);
  if (DICT[core]) return lead + wordPass(DICT[core]) + trail;
  for (const [re, to] of patterns) if (re.test(core)) return lead + wordPass(core.replace(re, to)) + trail;
  return null;
}
const samples = [
  "Resting (1 day)",
  "Odd Jobs (3 days)",
  "Disable this activity on the schedule.",
  "Spiritual Projection"
];
for (const s of samples) {
  const out = tr(s);
  console.log(JSON.stringify(s), '=>', out === null ? '(未命中)' : JSON.stringify(out));
}
