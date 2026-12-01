
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const target = await page.evaluate(() => {
  const names = [...document.querySelectorAll('div')].filter(d => /^(锻造神链|潜得更深|锻造不破之链|搭建脚手架)$/.test((d.textContent || '').trim()));
  if (!names[0]) return null;
  const card = names[0].closest('div[class*=activity], div');
  const icon = card ? [...card.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'help') : null;
  const el = icon || null;
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
console.log('icon pos', JSON.stringify(target));
if (target) {
  await page.mouse.click(target.x, target.y);
  await new Promise(r => setTimeout(r, 1600));
  const txt = await page.evaluate(() => { const d = document.querySelector('mat-dialog-container'); return d ? d.innerText.replace(/\n{2,}/g, '\n') : ''; });
  console.log('DIALOG:\n' + txt.slice(0, 400));
  await page.screenshot({ path: 'tools/shots/15-activity-help.png' });
}
await browser.close();
