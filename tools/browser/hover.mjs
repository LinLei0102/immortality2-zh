
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
fs.mkdirSync('tools/shots', { recursive: true });
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1400,1000'], defaultViewport: { width: 1400, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
await page.evaluate(() => {
  const icons = [...document.querySelectorAll('mat-icon')];
  const gear = icons.find(i => (i.textContent || '').trim() === 'settings');
  (gear.closest('button') || gear).click();
});
await new Promise(r => setTimeout(r, 1200));
// 悬停「简单模式」行拿 tooltip
const box = await page.evaluate(() => {
  const label = [...document.querySelectorAll('mat-dialog-container label')].find(l => /Easy Mode|简单模式/.test(l.textContent || ''));
  if (!label) return null;
  const r = label.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
if (box) { await page.mouse.move(box.x, box.y); await new Promise(r => setTimeout(r, 1200)); }
const tips = await page.evaluate(() => [...document.querySelectorAll('.mat-mdc-tooltip, mat-tooltip-component, .tooltip')].map(e => e.innerText.trim()).filter(Boolean));
console.log('TOOLTIPS:', JSON.stringify(tips, null, 1).slice(0, 1200));
await page.screenshot({ path: 'tools/shots/07-tooltip-zh.png' });
await browser.close();
