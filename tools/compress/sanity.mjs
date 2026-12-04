import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox', '--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 5000));
const res = await page.evaluate(() => ({
  dict: window.__ZH_DICT ? Object.keys(window.__ZH_DICT).length : 0,
  title: document.title,
  text: (document.body.innerText || '').slice(0, 60).replace(/\n/g, ' | '),
}));
console.log(JSON.stringify({ ...res, errs: errs.slice(0, 2) }));
await browser.close();