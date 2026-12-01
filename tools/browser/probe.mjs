
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const out = process.argv[2] || 'tools/shots/01-start.png';
fs.mkdirSync('tools/shots', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--window-size=1600,1000', '--lang=zh-CN'],
  defaultViewport: { width: 1600, height: 1000 },
});
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 6000));

const info = await page.evaluate(() => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const leftovers = [];
  let total = 0;
  let n;
  while ((n = walker.nextNode())) {
    const t = n.data;
    if (!/[A-Za-z]{2,}/.test(t)) continue;
    total++;
    if (leftovers.length < 80) {
      const p = n.parentElement;
      leftovers.push((p ? p.tagName + '.' + (p.className || '').toString().slice(0, 30) : '?') + ' :: ' + t.trim().slice(0, 80));
    }
  }
  return {
    title: document.title,
    dictSize: Object.keys(window.__ZH_DICT || {}).length,
    overlayLoaded: typeof window.zhSetEnabled === 'function',
    bodyLen: document.body.innerText.length,
    latinNodes: total,
    leftovers,
    sample: document.body.innerText.slice(0, 700),
  };
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: out, fullPage: false });
console.log('SHOT', out);
if (errs.length) console.log('ERRS', errs.slice(0, 8).join('\n'));
await browser.close();
