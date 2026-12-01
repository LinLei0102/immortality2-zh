
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const out = await page.evaluate(async () => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const mk = (tag, text, cls) => { const el = document.createElement(tag); el.textContent = text; if (cls) el.className = cls; host.appendChild(el); return el; };
  const icon = mk('mat-icon', 'shield');
  const plain = mk('span', 'shield');
  const st = mk('span', 'Weapons Master');
  await new Promise((r) => setTimeout(r, 200));
  const res = { icon: icon.textContent, plain: plain.textContent, st: st.textContent };
  host.remove();
  return res;
});
console.log('mat-icon 内连字:', JSON.stringify(out.icon), '| 普通 span:', JSON.stringify(out.plain), '| 普通文案:', JSON.stringify(out.st));
// 现有页面里 mat-icon 是否仍为英文连字
const ligs = await page.evaluate(() => [...new Set([...document.querySelectorAll('mat-icon')].map(i => (i.textContent || '').trim()))].slice(0, 12));
console.log('页面图标连字样本:', JSON.stringify(ligs));
await browser.close();
