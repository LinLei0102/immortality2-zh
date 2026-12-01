
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 80)));
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
// 卡片悬停后图标才出现：先悬停卡片，再找 calendar 图标
const card = { x: 543, y: 253 };
await page.mouse.move(card.x, card.y);
await new Promise(r => setTimeout(r, 900));
const icons = await page.evaluate(() => [...document.querySelectorAll('mat-icon')].map(i => {
  const r = i.getBoundingClientRect();
  return { name: (i.textContent || '').trim(), x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), w: Math.round(r.width), y2: Math.round(r.y) };
}).filter(i => i.w > 0 && i.y2 > 190 && i.y2 < 460));
console.log('卡片区图标:', JSON.stringify(icons));
const out = [];
for (const ic of icons) {
  if (ic.name !== 'calendar_month' && ic.name !== 'event' && ic.name !== 'help') continue;
  await page.mouse.move(ic.x, ic.y);
  await new Promise(r => setTimeout(r, 700));
  const tip = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerText : ''; });
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach(e => e.remove()); });
  if (tip.trim()) out.push(ic.name + ':\n' + tip);
}
console.log(out.join('\n---\n').slice(0, 900));
console.log('errors', errs.length);
await browser.close();
