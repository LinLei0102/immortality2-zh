
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync('tools/corpus.json','utf8'));
const ICON = /^[a-z0-9_]+$/;
const bad = (s) =>
  /[@]/.test(s) || s.includes('{{') || s.includes('}}') || s.includes('&nbsp;') ||
  ICON.test(s) || s.length > 160 || /^[\d\s.,:;%+\-/()]*$/.test(s) ||
  s.startsWith('track ') || /^\W+$/.test(s);
const dedupe = new Map();
for (const k of ['tpl','attr','ts']) {
  for (const e of c[k]) {
    if (bad(e.s)) continue;
    if (!dedupe.has(e.s)) dedupe.set(e.s, { s: e.s, n: 0, sec: [] });
    const d = dedupe.get(e.s);
    d.n += e.n; d.sec.push(k);
  }
}
const all = [...dedupe.values()].sort((a,b)=> b.n - a.n || a.s.length - b.s.length || a.s.localeCompare(b.s));
fs.mkdirSync('tools/pending',{recursive:true});
const groups = { ui: [], ts: [] };
for (const e of all) {
  const isUI = e.sec.some((x)=>x==='tpl'||x==='attr');
  (isUI ? groups.ui : groups.ts).push(e);
}
for (const [k,v] of Object.entries(groups)) {
  fs.writeFileSync('tools/pending/'+k+'.txt', v.map((x)=>x.s).join('\n')+'\n');
  console.log(k, v.length, 'chars', v.reduce((a,b)=>a+b.s.length,0));
}
