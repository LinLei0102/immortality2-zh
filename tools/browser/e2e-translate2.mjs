
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const samples = [
  'It costs 0 taels per day to maintain your home',
  'Costs 12 Taels per day to maintain',
  'Automatically restores 5 health each night',
  'You can add 3 more workstations to this home',
  'You have 2 avatar identities available.',
  'Next rank requires 100 spirituality and a grade 3 or higher gem.',
  'Auto-Sell All Gem Items in Inventory',
  'You are currently supporting 5 followers. You can support up to 12.',
];
const out = await page.evaluate(async (list) => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const results = [];
  for (const s of list) {
    const el = document.createElement('div');
    el.textContent = s;
    host.appendChild(el);
    await new Promise((r) => setTimeout(r, 120));
    results.push(s + '  =>  ' + el.textContent);
  }
  host.remove();
  return results;
}, samples);
console.log(out.join('\n'));
await browser.close();
