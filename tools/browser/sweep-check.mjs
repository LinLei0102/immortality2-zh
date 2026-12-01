
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1500, height: 950 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 100)));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 100)); });
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const perf = await page.evaluate(() => {
  const t0 = performance.now();
  // 模拟一个大表：200 行统计
  const host = document.createElement('div');
  for (let i = 0; i < 200; i++) {
    const d = document.createElement('div');
    d.textContent = 'Days of ' + ['Odd Jobs', 'Plowing Land', 'Gathering Herbs', 'Body Cultivation'][i % 4];
    host.appendChild(d);
  }
  document.body.appendChild(host);
  return { insertMs: Math.round(performance.now() - t0), rows: host.children.length };
});
await new Promise(r => setTimeout(r, 2600));
const out = await page.evaluate(() => {
  const host = [...document.body.children].pop();
  return [...host.children].slice(0, 4).map((e) => e.textContent);
});
console.log('插入行数', perf.rows, '| 翻译结果', JSON.stringify(out), '| errors', errs.length);
await browser.close();
