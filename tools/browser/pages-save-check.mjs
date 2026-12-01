
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
await page.goto('http://127.0.0.1:4300/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 8000));
// 触发一次界面交互，促使存档写入
await page.mouse.click(700, 500);
await new Promise(r => setTimeout(r, 6000));
const out = await page.evaluate(() => {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
  return { keys: keys.filter((k) => k && k.toLowerCase().includes('game')), total: localStorage.length };
});
console.log(JSON.stringify({ ...out, errs: errs.slice(0, 2) }));
await browser.close();
