
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1500, height: 950 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const pos = await page.evaluate(() => {
  const ic = [...document.querySelectorAll('mat-icon')].find((i) => (i.textContent || '').trim() === 'mobile_layout');
  const r = ic.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
await page.mouse.click(pos.x, pos.y);
await new Promise(r => setTimeout(r, 800));
const labels = await page.evaluate(() => [...document.querySelectorAll('.cdk-overlay-container label, .cdk-overlay-container mat-checkbox')].map((e) => (e.textContent || '').trim()).filter(Boolean));
console.log('面板项:', JSON.stringify([...new Set(labels)]).slice(0, 600));
// 勾选“统计”
const clicked = await page.evaluate(() => {
  const lab = [...document.querySelectorAll('.cdk-overlay-container label')].find((e) => (e.textContent || '').trim() === '统计');
  if (!lab) return false;
  lab.click();
  return true;
});
await new Promise(r => setTimeout(r, 800));
await page.keyboard.press('Escape');
await new Promise(r => setTimeout(r, 1200));
const rows = await page.evaluate(() => {
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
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
console.log('勾选统计:', clicked);
console.log('残留英文:', JSON.stringify(rows).slice(0, 1500));
await page.screenshot({ path: 'tools/shots/33-stats-panel.png' });
await browser.close();
