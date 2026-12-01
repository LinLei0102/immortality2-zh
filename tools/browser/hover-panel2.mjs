
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const pts = [[1423, 67], [406, 207], [974, 207]];
const out = [];
for (const [x, y] of pts) {
  await page.mouse.move(x, y);
  await new Promise(r => setTimeout(r, 1100));
  const tip = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerText.trim() : '(none)'; });
  out.push(tip.slice(0, 120));
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach(e => e.remove()); });
}
console.log(JSON.stringify(out, null, 1));
await page.mouse.move(1423, 67);
await new Promise(r => setTimeout(r, 1100));
await page.screenshot({ path: 'tools/shots/12-panel-tooltip.png' });
await browser.close();
