
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
// 打开第一张卡的帮助弹窗
const pos = await page.evaluate(() => {
  const icons = [...document.querySelectorAll('mat-icon')].filter(i => (i.textContent || '').trim() === 'help');
  const r = icons[1] ? icons[1].getBoundingClientRect() : null;
  return r ? { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) } : null;
});
if (pos) { await page.mouse.click(pos.x, pos.y); await new Promise(r => setTimeout(r, 1500)); }
const txt = await page.evaluate(() => { const d = document.querySelector('mat-dialog-container'); return d ? d.innerText : ''; });
console.log('DIALOG:', JSON.stringify(txt.slice(0, 400)));
await page.screenshot({ path: 'tools/shots/15-activity-help.png' });
await page.keyboard.press('Escape');
await new Promise(r => setTimeout(r, 800));
// 面板整体复扫
const residual = await page.evaluate(() => {
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const s = (n.data || '').trim();
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    const p = n.parentElement;
    if (p && (p.tagName === 'MAT-ICON' || p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) continue;
    if (/^[a-z0-9_]+$/.test(s)) continue;
    if (/^(Discord|github|Shaolin Dub|Sir Bastion)$/.test(s)) continue;
    out.push(s.slice(0, 90));
  }
  return [...new Set(out)];
});
console.log('主界面残留英文节点:', residual.length, JSON.stringify(residual.slice(0, 10)));
await browser.close();
