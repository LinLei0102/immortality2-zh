
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.evaluateOnNewDocument(() => { try { localStorage.setItem('zh_overlay_enabled', '0'); } catch (e) {} });
const seen = [];
page.on('dialog', async (d) => { seen.push({ type: d.type(), message: d.message().slice(0, 140) }); await d.dismiss(); });
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
await page.evaluate(() => { const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'settings'); (el.closest('button') || el).click(); });
await new Promise(r => setTimeout(r, 1300));
const ok = await page.evaluate(() => { const b = [...document.querySelectorAll('mat-dialog-container button')].find(x => /Reincarnate/i.test(x.textContent || '')); if (!b) return false; b.click(); return true; });
await new Promise(r => setTimeout(r, 1200));
console.log('clicked', ok, 'DIALOGS', JSON.stringify(seen));
await browser.close();
