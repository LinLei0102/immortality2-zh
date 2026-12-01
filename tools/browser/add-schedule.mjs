
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const icons = await page.evaluate(() => [...document.querySelectorAll('mat-icon')].map(i => (i.textContent || '').trim()));
console.log('全部图标:', JSON.stringify([...new Set(icons)]));
// 点活动卡的日历图标：先悬停卡片
const cardCenter = await page.evaluate(() => {
  const el = [...document.querySelectorAll('div')].find(d => (d.textContent || '').trim().startsWith('锻造神链'));
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
console.log('card', JSON.stringify(cardCenter));
await page.mouse.move(cardCenter.x, cardCenter.y);
await new Promise(r => setTimeout(r, 800));
const schedIcon = await page.evaluate(() => {
  const ic = [...document.querySelectorAll('mat-icon')].find(i => ['calendar_month', 'event', 'schedule'].includes((i.textContent || '').trim()));
  if (!ic) return null;
  const r = ic.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), name: (ic.textContent || '').trim() };
});
console.log('schedule icon', JSON.stringify(schedIcon));
if (schedIcon) {
  await page.mouse.click(schedIcon.x, schedIcon.y);
  await new Promise(r => setTimeout(r, 1200));
  const rowText = await page.evaluate(() => {
    const rows = [...document.querySelectorAll('tr[id^="activityLoopIndex"]')];
    return rows.map(r => (r.innerText || '').trim().slice(0, 40));
  });
  console.log('排程行:', JSON.stringify(rowText));
  await page.screenshot({ path: 'tools/shots/21-schedule.png' });
}
await browser.close();
