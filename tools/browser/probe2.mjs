
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
fs.mkdirSync('tools/shots', { recursive: true });
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1400,1000'], defaultViewport: { width: 1400, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const clicked = await page.evaluate(() => {
  const icons = [...document.querySelectorAll('mat-icon')];
  const gear = icons.find(i => (i.textContent || '').trim() === 'settings');
  if (!gear) return 'no settings icon';
  (gear.closest('button') || gear).click();
  return 'clicked';
});
await new Promise(r => setTimeout(r, 1500));
const dialog = await page.evaluate(() => {
  const d = document.querySelector('mat-dialog-container');
  return d ? d.innerText.slice(0, 900) : 'NO DIALOG';
});
console.log('CLICK:', clicked);
console.log('DIALOG:', dialog);
await page.screenshot({ path: 'tools/shots/05-options-zh.png' });
// 取消勾选验证切回英文
const toggled = await page.evaluate(() => {
  const cb = document.querySelector('#zhOverlay');
  if (!cb) return 'no checkbox';
  cb.click();
  return String(cb.checked);
});
await new Promise(r => setTimeout(r, 800));
const after = await page.evaluate(() => {
  const d = document.querySelector('mat-dialog-container');
  return { checked: (document.querySelector('#zhOverlay') || {}).checked, text: d ? d.innerText.slice(0, 200) : '' };
});
console.log('TOGGLED to', toggled, JSON.stringify(after));
await page.screenshot({ path: 'tools/shots/06-options-en.png' });
await browser.close();
