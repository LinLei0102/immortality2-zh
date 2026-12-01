
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
await page.evaluate(() => {
  const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'format_list_numbered_rtl');
  (el.closest('button') || el).click();
});
await new Promise(r => setTimeout(r, 1800));
await page.screenshot({ path: 'tools/shots/08-stats-zh.png' });
await browser.close();
