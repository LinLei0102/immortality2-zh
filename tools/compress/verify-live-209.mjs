import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
const t0 = Date.now();
await page.goto('https://linlei0102.github.io/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 7000));
const res = await page.evaluate(() => ({
  title: document.title,
  version: (document.body.innerText || '').match(/v\d+\.\d+\.\d+/)?.[0],
  dict: window.__ZH_DICT ? Object.keys(window.__ZH_DICT).length : 0,
  names: window.__ZH_NAMES ? Object.keys(window.__ZH_NAMES).length : 0,
  patterns: window.__ZH_PATTERNS ? window.__ZH_PATTERNS.length : 0,
  head: (document.body.innerText || '').slice(0, 60).replace(/\n+/g, ' | '),
}));
console.log(JSON.stringify({ ...res, ms: Date.now() - t0, errs: errs.slice(0, 3) }, null, 1));
await browser.close();