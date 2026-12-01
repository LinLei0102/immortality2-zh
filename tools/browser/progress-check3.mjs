
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1200, height: 800 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
const out = await page.evaluate(async () => {
  const d = document.createElement('div');
  d.className = 'progress-bar';
  d.setAttribute('value', '0.07 years');
  d.innerHTML = '<span style="width:40%"></span>';
  document.body.appendChild(d);
  await new Promise((r) => setTimeout(r, 200));
  const first = d.getAttribute('value');
  d.setAttribute('value', '0.21 years');
  await new Promise((r) => setTimeout(r, 200));
  const second = d.getAttribute('value');
  d.remove();
  return { first, second };
});
console.log(JSON.stringify(out));
await browser.close();
