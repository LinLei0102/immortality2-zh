
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 80)));
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const clicked = await page.evaluate(() => {
  const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'filter_alt');
  if (!el) return false;
  (el.closest('button') || el).click();
  return true;
});
await new Promise(r => setTimeout(r, 1500));
const txt = await page.evaluate(() => { const d = document.querySelector('mat-dialog-container'); return d ? d.innerText : ''; });
console.log('clicked', clicked, '| DIALOG:\n' + txt.slice(0, 300));
await page.screenshot({ path: 'tools/shots/17-logfilter.png' });
await page.keyboard.press('Escape');
console.log('errors', errs.length);
await browser.close();
