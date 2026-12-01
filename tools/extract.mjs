import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('immortalityidle.github.io/src/app');
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(html|ts)$/.test(e.name) && !e.name.endsWith('.spec.ts')) files.push(p);
  }
})(ROOT);

const hasLatin = (s) => /[A-Za-z]/.test(s);
const clean = (s) => s.replace(/\s+/g, ' ').trim();
const tpl = new Map(); const attr = new Map(); const tsFields = new Map();

function add(map, s, file) {
  if (!s || !hasLatin(s) || s.length < 2) return;
  const cur = map.get(s) || { s, n: 0, files: new Set() };
  cur.n++;
  cur.files.add(path.relative(ROOT, file));
  map.set(s, cur);
}

const INTERP = new RegExp('\\{\\{[\\s\\S]*?\\}\\}', 'g');

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  if (f.endsWith('.html')) {
    const src = raw.replace(/<!--[\s\S]*?-->/g, ' ');
    const chunks = src.split(/<[^>]*>/);
    for (const c of chunks) {
      const parts = c.split(INTERP);
      for (const frag of parts) {
        const t = clean(frag);
        if (t && hasLatin(t)) add(tpl, t, f);
      }
    }
    const attrRe = /(?:matTooltip|tooltip|placeholder|title|aria-label|label|alt)="([^"]*)"/g;
    let m;
    while ((m = attrRe.exec(src))) {
      const v = m[1];
      if (v.includes('{{')) continue;
      const t = clean(v);
      if (t && hasLatin(t)) add(attr, t, f);
    }
  } else {
    const re = /(?:name|displayName|description|label|title|text|message|tooltip|singular|plural|effectDescription|flavor)\s*[:=]\s*(['"\`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
    let m;
    while ((m = re.exec(raw))) {
      const v = m[2];
      if (v.includes('${')) continue;
      const t = clean(v);
      if (t && hasLatin(t) && t.length < 300) add(tsFields, t, f);
    }
    const logRe = /\blog(?:Service)?\??\.log\(\s*(['"\`])((?:\\.|(?!\1)[\s\S])*?)\1/g;
    while ((m = logRe.exec(raw))) {
      const t = clean(m[2]);
      if (t && hasLatin(t)) add(tsFields, t, f);
    }
  }
}

const ser = (map) => [...map.values()].map((v) => ({ s: v.s, n: v.n, f: [...v.files].slice(0, 3) })).sort((a, b) => b.n - a.n || a.s.length - b.s.length);
const out = { tpl: ser(tpl), attr: ser(attr), ts: ser(tsFields) };
fs.mkdirSync('tools', { recursive: true });
fs.writeFileSync('tools/corpus.json', JSON.stringify(out, null, 1));
console.log('tpl', out.tpl.length, 'attr', out.attr.length, 'ts', out.ts.length);
console.log('tplchars', out.tpl.reduce((a,b)=>a+b.s.length,0), 'tschars', out.ts.reduce((a,b)=>a+b.s.length,0));