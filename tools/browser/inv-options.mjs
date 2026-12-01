
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1500, height: 950 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
// 点背包面板的设置图标
const pos = await page.evaluate(() => {
  const icons = [...document.querySelectorAll('mat-icon')];
  const s = icons.find((i) => (i.textContent || '').trim() === 'settings');
  if (!s) return null;
  const r = s.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
if (pos) { await page.mouse.click(pos.x, pos.y); await new Promise(r => setTimeout(r, 1200)); }
const en = await page.evaluate(() => {
  const dlg = document.querySelector('.cdk-overlay-container');
  if (!dlg) return ['(no overlay)'];
  const w = document.createTreeWalker(dlg, NodeFilter.SHOW_TEXT);
  const out = []; let n;
  while ((n = w.nextNode())) {
    const s = (n.data || '').trim();
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    if (/^[a-z0-9_]+$/.test(s)) continue;
    out.push(s.slice(0, 70));
  }
  return [...new Set(out)];
});
console.log(JSON.stringify(en, null, 1).slice(0, 1500));
await page.screenshot({ path: 'tools/shots/30-inv-options.png' });
await browser.close();
