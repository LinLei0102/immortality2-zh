
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const samples = [
  'Pouch Food Threshold',
  'Eat Soul Food in your equipment pouches when the selected status gets below this percentage.',
  'Drink potions in your equipment pouches when the status they restore gets below this percentage.',
  'You are limited to eating 5 food per day.',
  '3 techniques',
];
const out = await page.evaluate(async (list) => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const res = [];
  for (const s of list) {
    const el = document.createElement('div');
    el.textContent = s;
    host.appendChild(el);
    await new Promise((r) => setTimeout(r, 120));
    res.push(s + '  =>  ' + el.textContent);
  }
  host.remove();
  return res;
}, samples);
console.log(out.join('\n'));
await browser.close();
