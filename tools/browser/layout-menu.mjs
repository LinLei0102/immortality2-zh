
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1500, height: 950 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
// 打开“布局”菜单（mobile_layout 图标）
const pos = await page.evaluate(() => {
  const ic = [...document.querySelectorAll('mat-icon')].find((i) => (i.textContent || '').trim() === 'mobile_layout');
  if (!ic) return null;
  const r = ic.getBoundingClientRect();
  return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) };
});
if (pos) { await page.mouse.click(pos.x, pos.y); await new Promise(r => setTimeout(r, 800)); }
const menu = await page.evaluate(() => {
  const items = [...document.querySelectorAll('.cdk-overlay-container button, .cdk-overlay-container mat-checkbox, .cdk-overlay-container span')].map((e) => (e.textContent || '').trim()).filter((s) => s && s.length < 20);
  return [...new Set(items)].slice(0, 40);
});
console.log('菜单项:', JSON.stringify(menu).slice(0, 800));
await page.screenshot({ path: 'tools/shots/32-layout-menu.png' });
await browser.close();
