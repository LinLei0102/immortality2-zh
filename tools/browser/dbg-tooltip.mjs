
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const target = await page.evaluate(() => {
  const els = [...document.querySelectorAll('[tooltip]')];
  const hit = els.find(e => (e.getAttribute('tooltip') || '').includes('Maintaining your health')) ||
              els.find(e => (e.getAttribute('tooltip') || '').includes('record of the events'));
  if (!hit) return null;
  const r = hit.getBoundingClientRect();
  return { tip: hit.getAttribute('tooltip').slice(0, 60), x: r.x + r.width / 2, y: r.y + r.height / 2 };
});
console.log('target', JSON.stringify(target));
if (target) {
  await page.mouse.move(target.x, target.y);
  await new Promise(r => setTimeout(r, 1500));
  const all = await page.evaluate(() => [...document.querySelectorAll('app-tooltip')].map(e => e.innerText.trim().slice(0, 200)));
  console.log('app-tooltip nodes:', JSON.stringify(all, null, 1).slice(0, 800));
  const ov = await page.evaluate(() => [...document.querySelectorAll('.cdk-overlay-container *')].map(e => e.tagName + ':' + (e.className || '')).slice(0, 12));
  console.log('overlay:', JSON.stringify(ov));
  await page.screenshot({ path: 'tools/shots/12-panel-tooltip.png' });
}
await browser.close();
