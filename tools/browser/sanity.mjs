
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 100)));
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const info = await page.evaluate(() => ({
  dict: Object.keys(window.__ZH_DICT || {}).length,
  patterns: (window.__ZH_PATTERNS || []).length,
  logPanel: (document.body.innerText || '').slice(0, 120),
  english: (() => {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const s = (n.data || '').trim();
      if (!/[A-Za-z]{2,}/.test(s)) continue;
      const p = n.parentElement;
      if (p && p.tagName === 'MAT-ICON') continue;
      if (/^[a-z0-9_]+$/.test(s)) continue;
      if (/^(Discord|github)$/.test(s)) continue;
      out.push(s.slice(0, 60));
    }
    return [...new Set(out)].slice(0, 8);
  })(),
}));
console.log(JSON.stringify(info, null, 1));
console.log('错误', errs.length, errs.slice(0, 3));
await browser.close();
