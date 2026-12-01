
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1500, height: 950 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const info = await page.evaluate(() => {
  const raw = localStorage.getItem('immortalityIdle2GameState');
  if (!raw) return { has: false };
  const s = JSON.parse(raw);
  return { has: true, keys: Object.keys(s).slice(0, 40), panels: s.panels };
});
console.log(JSON.stringify(info).slice(0, 900));
await browser.close();
