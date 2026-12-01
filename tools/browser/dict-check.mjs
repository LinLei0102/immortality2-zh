
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1200, height: 800 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
const out = await page.evaluate(() => {
  const d = window.__ZH_DICT || {};
  return {
    alias: d['An activity is available'],
    withColon: d['An activity is available:'],
    hasKey: Object.prototype.hasOwnProperty.call(d, 'An activity is available'),
  };
});
console.log(JSON.stringify(out));
await browser.close();
