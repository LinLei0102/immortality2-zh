
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
// 找「资质」列头右侧的数值单元格
const cells = await page.evaluate(() => {
  const spans = [...document.querySelectorAll('span, div')].filter(s => /^[0-9.,kM]+$/.test((s.textContent || '').trim()) && s.getBoundingClientRect().width > 10 && s.getBoundingClientRect().width < 200);
  const inAttrPanel = spans.filter(s => { const r = s.getBoundingClientRect(); return r.x > 150 && r.x < 500 && r.y > 250 && r.y < 430; });
  return inAttrPanel.slice(0, 6).map(s => { const r = s.getBoundingClientRect(); return { text: s.textContent.trim(), x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; });
});
console.log('cells', JSON.stringify(cells));
const out = [];
for (const c of cells) {
  await page.mouse.move(c.x, c.y);
  await new Promise(res => setTimeout(res, 900));
  const tip = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerText.trim() : ''; });
  if (tip) out.push(c.text + ' => ' + tip.split('\n').join(' | ').slice(0, 100));
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach(e => e.remove()); });
}
console.log(out.join('\n'));
if (cells[0]) { await page.mouse.move(cells[0].x, cells[0].y); await new Promise(res => setTimeout(res, 900)); await page.screenshot({ path: 'tools/shots/13-aptitude.png' }); }
await browser.close();
