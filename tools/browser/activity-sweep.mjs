
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

async function helpPositions() {
  return page.evaluate(() => {
    const icons = [...document.querySelectorAll('mat-icon')].filter(i => (i.textContent || '').trim() === 'help');
    return icons.map(i => { const r = i.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2), w: Math.round(r.width) }; })
      .filter(p => p.y > 210 && p.w > 0);
  });
}

const first = await helpPositions();
console.log('候选活动帮助图标', first.length);
const bad = [];
let checked = 0;
for (const p of first.slice(0, 14)) {
  await page.mouse.click(p.x, p.y);
  await new Promise(r => setTimeout(r, 1200));
  const txt = await page.evaluate(() => { const d = document.querySelector('mat-dialog-container'); return d ? d.innerText : ''; });
  if (!txt) continue;
  checked++;
  const en = txt.split('\n').map(s => s.trim()).filter(s => /[A-Za-z]{2,}/.test(s) && !/^(Discord|github)$/.test(s));
  if (en.length) bad.push(en.join(' || ').slice(0, 150));
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 700));
}
console.log('检查活动数', checked, '| 仍有英文行', bad.length);
for (const b of bad) console.log('  *', b);
await browser.close();
