
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 80)));
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
// 状态面板内的生命/体力/营养/真气单元格
const cells = await page.evaluate(() => {
  const labels = [...document.querySelectorAll('span, div')].filter(s => /^(生命|体力|营养|真气)$/.test((s.textContent || '').trim()));
  return labels.map(l => { const r = l.getBoundingClientRect(); return { name: l.textContent.trim(), x: Math.round(r.x + r.width / 2), y: Math.round(r.y + 24) }; });
});
console.log('cells', JSON.stringify(cells));
const tips = [];
for (const c of cells) {
  await page.mouse.move(c.x, c.y);
  await new Promise(r => setTimeout(r, 700));
  const tip = await page.evaluate(() => { const t = document.querySelector('app-tooltip'); return t ? t.innerText : ''; });
  await page.evaluate(() => { document.querySelectorAll('app-tooltip').forEach(e => e.remove()); });
  const en = tip.split('\n').map(s => s.trim()).filter(s => /[A-Za-z]{2,}/.test(s));
  tips.push(c.name + ': ' + (en.length ? 'EN[' + en.join(' | ') + ']' : 'OK'));
}
console.log(tips.join('\n'));
console.log('errors', errs.length);
await page.screenshot({ path: 'tools/shots/19-status-tips.png' });
await browser.close();
