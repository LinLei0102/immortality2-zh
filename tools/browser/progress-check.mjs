
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1200, height: 800 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
const out = await page.evaluate(async () => {
  const p = document.createElement('progress');
  p.setAttribute('value', '0.07 years');
  p.setAttribute('max', '1');
  document.body.appendChild(p);
  const d = document.createElement('div');
  d.textContent = '0.07 years';
  document.body.appendChild(d);
  await new Promise((r) => setTimeout(r, 200));
  const res = { progressAttr: p.getAttribute('value'), textNode: d.textContent };
  p.remove(); d.remove();
  return res;
});
console.log(JSON.stringify(out));
await browser.close();
