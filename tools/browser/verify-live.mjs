
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1200, height: 800 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const out = await page.evaluate(async () => {
  const d = window.__ZH_DICT || {};
  const host = document.createElement('div');
  document.body.appendChild(host);
  const mk = async (s) => { const el = document.createElement('div'); el.textContent = s; host.appendChild(el); await new Promise((r) => setTimeout(r, 100)); return el.textContent; };
  const res = {
    wares: d['Wares'],
    oddJobs: d['Odd Jobs'],
    daysOfOddJobs: await mk('Days of Odd Jobs'),
    daysOfHawking: await mk('Days of Hawking Wares'),
    daysOfBurning: await mk('Days of Burning Things'),
  };
  host.remove();
  return res;
});
console.log(JSON.stringify(out));
await browser.close();
