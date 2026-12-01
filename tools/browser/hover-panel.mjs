
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const pos = await page.evaluate(() => {
  const icons = [...document.querySelectorAll('mat-icon')];
  const q = icons.filter(i => (i.textContent || '').trim() === 'help');
  return q.map(i => { const r = i.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; }).slice(0, 6);
});
console.log('help icons', JSON.stringify(pos));
if (pos[0]) {
  await page.mouse.move(pos[0].x, pos[0].y);
  await new Promise(r => setTimeout(r, 1200));
  const tip = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerText.trim() : '(none)'; });
  console.log('TOOLTIP:', JSON.stringify(tip.slice(0, 300)));
  await page.screenshot({ path: 'tools/shots/12-panel-tooltip.png' });
}
await browser.close();
