
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const rows = await page.evaluate(() => {
  const cells = [...document.querySelectorAll('[class*=attributeRow], tr, .attributeCell')];
  const spans = [...document.querySelectorAll('span')].filter(s => /^(力量|坚韧|速度|智力|魅力)$/.test((s.textContent || '').trim()));
  return spans.map(s => { const r = s.getBoundingClientRect(); return { label: s.textContent.trim(), x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; });
});
console.log('rows', JSON.stringify(rows));
const tips = [];
for (const r of rows) {
  await page.mouse.move(r.x, r.y);
  await new Promise(res => setTimeout(res, 900));
  const tip = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerText.trim() : ''; });
  tips.push(r.label + ' => ' + tip.split('\n').join(' | ').slice(0, 90));
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach(e => e.remove()); });
}
console.log(tips.join('\n'));
await page.mouse.move(rows[0] ? rows[0].x : 100, rows[0] ? rows[0].y : 200);
await new Promise(res => setTimeout(res, 900));
await page.screenshot({ path: 'tools/shots/13-aptitude.png' });
await browser.close();
