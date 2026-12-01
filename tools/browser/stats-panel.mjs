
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
const res = await page.evaluate(() => {
  const dlg = document.querySelector('.cdk-overlay-container mat-dialog-container') || document.querySelector('.cdk-overlay-container');
  if (!dlg) return { open: false };
  const w = document.createTreeWalker(dlg, NodeFilter.SHOW_TEXT);
  const nodes = []; let n;
  while ((n = w.nextNode())) {
    const s = (n.data || '').trim();
    if (!s) continue;
    if (s.length > 60) continue;
    nodes.push(s);
  }
  return { open: true, nodes: [...new Set(nodes)].slice(0, 60) };
});
console.log(JSON.stringify(res).slice(0, 2000));
await browser.close();
