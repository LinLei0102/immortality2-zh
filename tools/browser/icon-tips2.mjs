
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const icons = await page.evaluate(() => {
  return [...document.querySelectorAll('mat-icon')].map(i => {
    const r = i.getBoundingClientRect();
    return { name: (i.textContent || '').trim(), x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), w: Math.round(r.width) };
  }).filter(i => i.w > 0 && i.y > 200);
});
console.log('面板内图标', icons.length, JSON.stringify(icons.slice(0, 8)));
const results = [];
for (const ic of icons.slice(0, 24)) {
  await page.mouse.move(ic.x, ic.y);
  await new Promise(r => setTimeout(r, 420));
  const tip = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerText : ''; });
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach(e => e.remove()); });
  const en = tip.split('\n').map(s => s.trim()).filter(s => /[A-Za-z]{2,}/.test(s) && !/^(Discord|github)$/.test(s));
  if (en.length) results.push(ic.name + ' => ' + en.join(' | ').slice(0, 90));
}
console.log('含英文的 tooltip:', results.length);
for (const r of results) console.log('  *', r);
await browser.close();
