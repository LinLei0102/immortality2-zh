
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

const points = await page.evaluate(() => {
  const pts = [];
  const push = (el, label) => { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) pts.push({ x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), label }); };
  document.querySelectorAll('mat-icon').forEach((el) => push(el, 'icon'));
  document.querySelectorAll('div').forEach((el) => {
    const txt = (el.textContent || '').trim();
    if (txt.length < 12 || txt.length > 40) return;
    const r = el.getBoundingClientRect();
    if (r.width < 80 || r.width > 260 || r.height < 40) return;
    push(el, 'card:' + txt.slice(0, 20));
  });
  return pts;
});
console.log('hover 点', points.length);

const bad = new Set();
for (const p of points.slice(0, 120)) {
  await page.mouse.move(p.x, p.y);
  await new Promise(r => setTimeout(r, 380));
  const tip = await page.evaluate(() => {
    const t = document.querySelector('app-tooltip');
    return t ? t.innerText : '';
  });
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach(e => e.remove()); });
  if (!tip) continue;
  for (const line of tip.split('\n')) {
    const s = line.trim();
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    if (/^(Discord|github)$/.test(s)) continue;
    if (/^[a-z0-9_]+$/.test(s)) continue;
    bad.add(s.slice(0, 110));
  }
}
console.log('残留英文 tooltip 行:', bad.size);
for (const b of [...bad].slice(0, 40)) console.log('  *', b);
await browser.close();
