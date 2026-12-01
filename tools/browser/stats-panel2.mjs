
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1500, height: 950 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const pos = await page.evaluate(() => {
  const ic = [...document.querySelectorAll('mat-icon')].find((i) => (i.textContent || '').trim() === 'bar_chart');
  if (!ic) return null;
  const r = ic.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
if (pos) { await page.mouse.click(pos.x, pos.y); await new Promise(r => setTimeout(r, 1500)); }
const lines = await page.evaluate(() => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const out = []; let n;
  while ((n = w.nextNode())) {
    const s = (n.data || '').trim();
    if (!/[A-Za-z]{3,}/.test(s)) continue;
    if (/^[a-z0-9_]+$/.test(s)) continue;
    const p = n.parentElement;
    if (p && p.tagName === 'MAT-ICON') continue;
    if (/(Discord|github|Shaolin|Bastion)/.test(s)) continue;
    out.push(s.slice(0, 60));
  }
  return [...new Set(out)];
});
console.log(JSON.stringify(lines, null, 1).slice(0, 2500));
await page.screenshot({ path: 'tools/shots/31-stats.png' });
await browser.close();
