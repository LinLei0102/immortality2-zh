
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message.slice(0, 120)));
page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 120)); });
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
console.log('href:', await page.evaluate(() => location.href));
console.log('错误数:', errs.length);
for (const e of errs.slice(0, 6)) console.log('  -', e);
// 点保存按钮
const clicked = await page.evaluate(() => {
  const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'save');
  if (!el) return false;
  (el.closest('button') || el).click();
  return true;
});
await new Promise(r => setTimeout(r, 1500));
const keys = await page.evaluate(() => Object.keys(localStorage).map(k => k + ' (' + (localStorage.getItem(k) || '').length + ' 字节)'));
console.log('点保存:', clicked, '| localStorage:', JSON.stringify(keys));
await browser.close();
