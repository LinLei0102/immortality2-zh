import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const PROJ = path.resolve('.');
const ORIG = path.join(PROJ, 'immortalityidle.github.io/src/assets/images');
const COMP = path.join(PROJ, 'compressed/images');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const files = [];
const listed = fs.readFileSync(path.join(PROJ, 'tools/compress/sample-list.txt'), 'utf8').split('\n').filter(Boolean);
files.push(...listed);

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage();
await page.setContent('<body></body>');

const out = [];
for (const rel of files) {
  const aPath = path.join(ORIG, rel), bPath = path.join(COMP, rel);
  const a = fs.readFileSync(aPath), b = fs.readFileSync(bPath);
  const toUrl = (buf) => 'data:image/' + (path.extname(aPath).toLowerCase() === '.png' ? 'png' : 'jpeg') + ';base64,' + buf.toString('base64');
  const r = await page.evaluate(async (sa, sb) => {
    const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('load')); i.src = src; });
    let ia, ib;
    try { [ia, ib] = await Promise.all([load(sa), load(sb)]); } catch (e) { return { error: 'decode' }; }
    if (ia.width !== ib.width || ia.height !== ib.height) return { error: 'size', a: [ia.width, ia.height], b: [ib.width, ib.height] };
    const c = document.createElement('canvas'); c.width = ia.width; c.height = ia.height;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(ia, 0, 0); const da = g.getImageData(0, 0, c.width, c.height).data;
    g.clearRect(0, 0, c.width, c.height); g.drawImage(ib, 0, 0); const db = g.getImageData(0, 0, c.width, c.height).data;
    let mse = 0, maxDiff = 0;
    for (let i = 0; i < da.length; i += 4) for (let k = 0; k < 4; k++) { const d = Math.abs(da[i + k] - db[i + k]); mse += d * d; if (d > maxDiff) maxDiff = d; }
    mse /= da.length;
    const psnr = mse === 0 ? 99 : 10 * Math.log10(65025 / mse);
    return { w: c.width, h: c.height, psnr: Number(psnr.toFixed(2)), maxDiff };
  }, toUrl(a), toUrl(b));
  out.push({ rel, inKB: Math.round(a.length / 1024), outKB: Math.round(b.length / 1024), ...r });
}
console.log(JSON.stringify(out, null, 1));
await browser.close();