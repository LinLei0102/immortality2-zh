
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
// 悬停第一张活动卡
const pos = await page.evaluate(() => {
  const name = [...document.querySelectorAll('div')].find(d => (d.textContent || '').trim() === '锻造神链' && d.getBoundingClientRect().width < 300 && d.getBoundingClientRect().width > 60);
  if (!name) return null;
  const r = name.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
console.log('pos', JSON.stringify(pos));
if (pos) {
  await page.mouse.move(pos.x, pos.y);
  await new Promise(r => setTimeout(r, 1400));
  const html = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerHTML.slice(0, 700) : '(none)'; });
  const nodes = await page.evaluate(() => {
    const t = document.querySelector('app-tooltip');
    if (!t) return [];
    const w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    const out = []; let n;
    while ((n = w.nextNode())) { const s = n.data; if (s.trim()) out.push(JSON.stringify(s.slice(0, 60))); }
    return out;
  });
  console.log('HTML:', html);
  console.log('TEXT NODES:', JSON.stringify(nodes, null, 1).slice(0, 1500));
  await page.screenshot({ path: 'tools/shots/14-activity-tooltip.png' });
}
await browser.close();
