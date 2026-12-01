
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const pos = await page.evaluate(() => {
  const ic = [...document.querySelectorAll('mat-icon')].find((i) => (i.textContent || '').trim() === 'mobile_layout');
  const r = ic.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
await page.mouse.click(pos.x, pos.y);
await new Promise(r => setTimeout(r, 1200));
const info = await page.evaluate(() => {
  const i = document.querySelector('.cdk-overlay-container input[type="text"]');
  return i ? { value: i.getAttribute('value'), prop: i.value } : { none: true };
});
console.log(JSON.stringify(info));
await browser.close();
