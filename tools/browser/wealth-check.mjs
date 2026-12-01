
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const txt = await page.evaluate(() => {
  const p = [...document.querySelectorAll('div')].find(d => (d.textContent || '').includes('财富'));
  if (!p) return '(未找到)';
  return (p.innerText || '').split('\n').slice(0, 6).join(' | ');
});
console.log('财富区:', txt);
const en = await page.evaluate(() => {
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const s = (n.data || '').trim();
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    const pe = n.parentElement;
    if (pe && pe.tagName === 'MAT-ICON') continue;
    if (/^[a-z0-9_]+$/.test(s) || /^(Discord|github)$/.test(s)) continue;
    out.push(s.slice(0, 60));
  }
  return [...new Set(out)];
});
console.log('全页残留英文:', JSON.stringify(en));
await browser.close();
