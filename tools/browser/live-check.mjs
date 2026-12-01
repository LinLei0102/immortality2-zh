
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 140)));
await page.goto('https://linlei0102.github.io/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise(r => setTimeout(r, 7000));
const res = await page.evaluate(() => ({
  dict: window.__ZH_DICT ? Object.keys(window.__ZH_DICT).length : 0,
  overlay: typeof window.zhReport === 'function',
  text: (document.body.innerText || '').slice(0, 120).replace(/\n/g, ' | '),
  title: document.title,
}));
console.log(JSON.stringify({ ...res, errs: errs.slice(0, 2) }, null, 1).slice(0, 900));
await page.screenshot({ path: 'tools/shots/41-pages-live.png' });
await browser.close();
