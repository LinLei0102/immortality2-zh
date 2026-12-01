
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 80)));
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const res = await page.evaluate(() => {
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const s = (n.data || '').trim();
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    const p = n.parentElement;
    if (p && (p.tagName === 'MAT-ICON' || p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) continue;
    if (/^[a-z0-9_]+$/.test(s) || /^(Discord|github)$/.test(s)) continue;
    out.push(s.slice(0, 50));
  }
  return [...new Set(out)];
});
console.log('残留英文:', JSON.stringify(res));
// 切英文再切回
await page.evaluate(() => window.zhSetEnabled(false));
await new Promise(r => setTimeout(r, 400));
const en = await page.evaluate(() => (document.body.innerText || '').includes('Health') || (document.body.innerText || '').includes('Stamina'));
await page.evaluate(() => window.zhSetEnabled(true));
await new Promise(r => setTimeout(r, 400));
const zh = await page.evaluate(() => (document.body.innerText || '').includes('生命'));
console.log('切英文生效:', en, '| 切回中文生效:', zh, '| 错误', errs.length);
await browser.close();
