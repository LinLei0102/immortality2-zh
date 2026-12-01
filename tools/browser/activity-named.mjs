
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

const targets = ['研究御风', '驯服风', '学会飞行', '休息', '移动星辰', '锻造神链'];
for (const name of targets) {
  const pos = await page.evaluate((n) => {
    const nodes = [...document.querySelectorAll('div, span')].filter(d => (d.textContent || '').trim() === n);
    for (const node of nodes) {
      let card = node;
      for (let i = 0; i < 4 && card; i++) {
        const icon = [...card.querySelectorAll('mat-icon')].find(x => (x.textContent || '').trim() === 'help');
        if (icon) { const r = icon.getBoundingClientRect(); if (r.width > 0) return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; }
        card = card.parentElement;
      }
    }
    return null;
  }, name);
  if (!pos) { console.log(name, '=> (未找到卡)'); continue; }
  await page.mouse.click(pos.x, pos.y);
  await new Promise(r => setTimeout(r, 1200));
  const txt = await page.evaluate(() => { const d = document.querySelector('mat-dialog-container'); return d ? d.innerText.replace(/\n{2,}/g, '\n') : ''; });
  const en = txt.split('\n').map(s => s.trim()).filter(s => /[A-Za-z]{2,}/.test(s) && s !== 'close');
  console.log(name + ' => ' + (en.length ? 'EN: ' + en.join(' || ') : 'OK'));
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 700));
}
await browser.close();
