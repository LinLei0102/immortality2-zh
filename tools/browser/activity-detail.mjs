
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
// 点击第一张活动卡
const clicked = await page.evaluate(() => {
  const cards = [...document.querySelectorAll('div, button')].filter(el => /锻造神链|潜得更深|锻造不破之链/.test((el.textContent || '').trim()) && el.getBoundingClientRect().width < 300 && el.getBoundingClientRect().width > 80);
  const card = cards[cards.length - 1];
  if (!card) return false;
  card.click();
  return true;
});
await new Promise(r => setTimeout(r, 1600));
const info = await page.evaluate(() => {
  const d = document.querySelector('mat-dialog-container');
  return d ? d.innerText.slice(0, 600) : '(no dialog)';
});
console.log('clicked', clicked);
console.log('DIALOG:\n' + info);
await page.screenshot({ path: 'tools/shots/14-activity-detail.png' });
await browser.close();
