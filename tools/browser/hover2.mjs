
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

const total = await page.evaluate(() => document.querySelectorAll('[tooltip]').length);
const bad = [];
for (let i = 0; i < total; i++) {
  const ok = await page.evaluate((idx) => {
    const el = document.querySelectorAll('[tooltip]')[idx];
    if (!el) return false;
    el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    return true;
  }, i);
  if (!ok) continue;
  await new Promise(r => setTimeout(r, 450));
  const tip = await page.evaluate(() => {
    const t = document.querySelector('.cdk-overlay-container app-tooltip div') || document.querySelector('app-tooltip div');
    return t ? t.innerText.trim() : '';
  });
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach((e) => e.remove()); });
  const en = tip.split('\n').filter((l) => /[A-Za-z]{2,}/.test(l) && !/^(Discord|github)$/.test(l.trim()));
  if (en.length) bad.push(en.join(' || ').slice(0, 110));
}
console.log('tooltips:', total, '| 有英文:', bad.length);
for (const b of bad.slice(0, 25)) console.log('  *', b);
await page.screenshot({ path: 'tools/shots/11-after-ts2.png' });
await browser.close();
