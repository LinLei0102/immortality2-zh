
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1200, height: 800 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
const out = await page.evaluate(async () => {
  const p = document.createElement('progress');
  p.setAttribute('value', '0.07 years');
  document.body.appendChild(p);
  await new Promise((r) => setTimeout(r, 200));
  const first = p.getAttribute('value');
  // 模拟 Angular 每帧重写属性
  p.setAttribute('value', '0.12 years');
  await new Promise((r) => setTimeout(r, 200));
  const second = p.getAttribute('value');
  p.remove();
  const d = document.createElement('div');
  d.textContent = 'Immortality Idle 2 is loading...';
  document.body.appendChild(d);
  await new Promise((r) => setTimeout(r, 200));
  const loading = d.textContent;
  d.remove();
  return { first, second, loading };
});
console.log(JSON.stringify(out));
await browser.close();
