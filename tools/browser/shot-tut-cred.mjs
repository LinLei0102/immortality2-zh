
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
await page.evaluate(() => { const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'help'); (el.closest('button') || el).click(); });
await new Promise(r => setTimeout(r, 1400));
await page.evaluate(() => { const t = document.querySelectorAll('.mat-mdc-tab'); if (t[1]) t[1].click(); });
await new Promise(r => setTimeout(r, 900));
await page.screenshot({ path: 'tools/shots/09-tutorial-zh.png' });
await page.keyboard.press('Escape');
await new Promise(r => setTimeout(r, 800));
await page.evaluate(() => { const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'contact_page'); (el.closest('button') || el).click(); });
await new Promise(r => setTimeout(r, 1400));
await page.screenshot({ path: 'tools/shots/10-credits-zh.png' });
await browser.close();
