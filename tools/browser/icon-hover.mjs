
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

async function readTip() {
  return page.evaluate(() => {
    const t = document.querySelector('app-tooltip div');
    return t ? t.innerText.trim() : '';
  });
}

const count = await page.evaluate(() => document.querySelectorAll('mat-icon').length);
console.log('mat-icon 数量', count);
const bad = [];
const seen = new Set();
for (let i = 0; i < count; i++) {
  const ok = await page.evaluate((idx) => {
    const el = document.querySelectorAll('mat-icon')[idx];
    if (!el) return false;
    const t = el.closest('button') || el;
    const r = t.getBoundingClientRect();
    if (r.width === 0) return false;
    t.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    return true;
  }, i);
  if (!ok) continue;
  await new Promise(r => setTimeout(r, 420));
  const tip = await readTip();
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach((e) => e.remove()); });
  if (!tip || seen.has(tip)) continue;
  seen.add(tip);
  const en = tip.split('\n').filter((l) => /[A-Za-z]{2,}/.test(l) && !/^(Discord|github|Shaolin Dub|Sir Bastion)$/.test(l.trim()));
  if (en.length) bad.push(tip.slice(0, 120));
}
console.log('不同 tooltip', seen.size, '| 含英文', bad.length);
for (const b of bad.slice(0, 15)) console.log('  *', b.replace(/\n/g, ' / '));
await browser.close();
