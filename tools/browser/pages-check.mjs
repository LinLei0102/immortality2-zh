
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto('http://127.0.0.1:4300/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 6000));
const res = await page.evaluate(() => {
  const dict = window.__ZH_DICT ? Object.keys(window.__ZH_DICT).length : 0;
  const bodyText = (document.body.innerText || '').slice(0, 200);
  let saveKey = null;
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.includes('GameState')) saveKey = k; }
  return { dict, hasOverlay: typeof window.zhReport === 'function', bodyText, saveKey };
});
console.log(JSON.stringify({ ...res, errs: errs.slice(0, 3) }, null, 1).slice(0, 1200));
await page.screenshot({ path: 'tools/shots/40-pages-sim.png' });
await browser.close();
