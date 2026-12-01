
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const samples = ['Resting (1 day)', 'Odd Jobs (3 days)', 'Disable this activity on the schedule.', 'Spiritual Projection', 'You currently have 55 of 100 stamina.'];
const out = await page.evaluate(async (list) => {
  const host = document.createElement('div');
  host.id = 'zh-test-host';
  document.body.appendChild(host);
  const results = [];
  for (const s of list) {
    const el = document.createElement('div');
    el.textContent = s;
    host.appendChild(el);
    await new Promise((r) => setTimeout(r, 120));
    results.push(s + ' => ' + el.textContent);
  }
  host.remove();
  return results;
}, samples);
console.log(out.join('\n'));
await browser.close();
