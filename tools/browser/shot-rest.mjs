
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const pos = await page.evaluate(() => {
  const nodes = [...document.querySelectorAll('div, span')].filter(d => (d.textContent || '').trim() === '休息');
  for (const node of nodes) {
    let card = node;
    for (let i = 0; i < 4 && card; i++) {
      const icon = [...card.querySelectorAll('mat-icon')].find(x => (x.textContent || '').trim() === 'help');
      if (icon) { const r = icon.getBoundingClientRect(); if (r.width > 0) return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; }
      card = card.parentElement;
    }
  }
  return null;
});
if (pos) { await page.mouse.click(pos.x, pos.y); await new Promise(r => setTimeout(r, 1400)); }
const txt = await page.evaluate(() => { const d = document.querySelector('mat-dialog-container'); return d ? d.innerText : ''; });
console.log(JSON.stringify(txt.slice(0, 300)));
await page.screenshot({ path: 'tools/shots/16-activity-rest.png' });
await browser.close();
