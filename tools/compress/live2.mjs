import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url = process.argv[2] || 'https://linlei0102.github.io/immortality2-zh/';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 6000));
const res = await page.evaluate(() => ({
  version: (document.body.innerText || '').match(/v\d+\.\d+\.\d+/)?.[0],
  title: document.title,
  dict: window.__ZH_DICT ? Object.keys(window.__ZH_DICT).length : 0,
  newStrings: ['Panel Customization Options','Customize Panel','Reset Customizations'].map((k) => k + '=' + (window.__ZH_DICT && window.__ZH_DICT[k])),
  head: (document.body.innerText || '').slice(0, 50).replace(/\n/g, ' | '),
}));
console.log(JSON.stringify({ ...res, errs: errs.slice(0, 2) }, null, 1));
await browser.close();