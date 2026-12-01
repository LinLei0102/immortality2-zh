
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
// 悬停第一张卡，等图标浮现，再悬停日历图标
const card = await page.evaluate(() => {
  const d = [...document.querySelectorAll('div')].find(x => (x.textContent || '').trim() === '锻造神链');
  if (!d) return null;
  const r = d.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
await page.mouse.move(card.x, card.y);
await new Promise(r => setTimeout(r, 900));
const cal = await page.evaluate(() => {
  const icon = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'calendar_month' || (i.textContent || '').trim() === 'event');
  if (!icon) return null;
  const r = icon.getBoundingClientRect();
  return r.width > 0 ? { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), name: (icon.textContent || '').trim() } : null;
});
console.log('card', JSON.stringify(card), 'calendar', JSON.stringify(cal));
if (cal) {
  await page.mouse.move(cal.x, cal.y);
  await new Promise(r => setTimeout(r, 1100));
  const tip = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerText : ''; });
  console.log('排程提示:\n' + tip);
  await page.screenshot({ path: 'tools/shots/18-schedule-tooltip.png' });
}
await browser.close();
