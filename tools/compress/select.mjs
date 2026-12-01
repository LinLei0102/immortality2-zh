import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const PROJ = path.resolve('.');
const ORIG = path.join(PROJ, 'immortalityidle.github.io/src/assets/images');
const COMP = path.join(PROJ, 'compressed/images');
const FINAL = path.join(PROJ, 'compressed/final');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const MIN_PSNR = 30;

const files = [];
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else files.push(path.relative(COMP,p).split(path.sep).join('/'));}})(COMP);

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'] });
const page = await browser.newPage();
await page.setContent('<body></body>');

const stat = { total: files.length, replaced: 0, kept: 0, bytesOrig: 0, bytesFinal: 0, tooLossy: [], biggerSize: [], psnrSum: 0 };

for (const rel of files) {
  const aPath = path.join(ORIG, rel), bPath = path.join(COMP, rel);
  const a = fs.readFileSync(aPath), b = fs.readFileSync(bPath);
  const dest = path.join(FINAL, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  stat.bytesOrig += a.length;

  const isPng = path.extname(aPath).toLowerCase() === '.png';
  const toUrl = (buf) => 'data:image/' + (isPng ? 'png' : 'jpeg') + ';base64,' + buf.toString('base64');
  const r = await page.evaluate(async (sa, sb) => {
    const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('load')); i.src = src; });
    let ia, ib;
    try { [ia, ib] = await Promise.all([load(sa), load(sb)]); } catch (e) { return { error: 'decode' }; }
    if (ia.width !== ib.width || ia.height !== ib.height) return { error: 'size' };
    const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(ia, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data;
    g.clearRect(0, 0, c.width, c.height); g.drawImage(ib, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
    let mse = 0;
    for (let i = 0; i < da.length; i++) { const d = da[i] - db[i]; mse += d * d; }
    mse /= da.length;
    return { psnr: mse === 0 ? 99 : 10 * Math.log10(65025 / mse) };
  }, toUrl(a), toUrl(b));

  const useCompressed = b.length < a.length && !r.error && r.psnr >= MIN_PSNR;
  const src = useCompressed ? bPath : aPath;
  fs.copyFileSync(src, dest);
  const size = fs.statSync(dest).size;
  stat.bytesFinal += size;
  if (useCompressed) { stat.replaced++; stat.psnrSum += r.psnr; }
  else {
    stat.kept++;
    if (b.length >= a.length) stat.biggerSize.push(rel);
    else if (!r.error && r.psnr < MIN_PSNR) stat.tooLossy.push(rel + ' (' + r.psnr.toFixed(1) + 'dB)');
    else if (r.error) stat.tooLossy.push(rel + ' (' + r.error + ')');
  }
}

await browser.close();
stat.avgPsnr = stat.replaced ? Number((stat.psnrSum / stat.replaced).toFixed(2)) : 0;
stat.mbOrig = (stat.bytesOrig / 1048576).toFixed(1);
stat.mbFinal = (stat.bytesFinal / 1048576).toFixed(1);
stat.savedPct = (100 * (1 - stat.bytesFinal / stat.bytesOrig)).toFixed(1);
stat.tooLossy = stat.tooLossy.slice(0, 10);
stat.biggerSize = stat.biggerSize.slice(0, 10);
console.log(JSON.stringify(stat, null, 1));