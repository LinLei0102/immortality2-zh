
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
fs.mkdirSync('tools/shots', { recursive: true });
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

async function sweep(label) {
  const count = await page.evaluate(() => document.querySelectorAll('[tooltip]').length);
  const bad = [];
  for (let i = 0; i < count; i++) {
    const info = await page.evaluate((idx) => {
      const el = document.querySelectorAll('[tooltip]')[idx];
      if (!el) return null;
      el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
      const r = el.getBoundingClientRect();
      return { text: el.getAttribute('tooltip') || '', x: r.x, y: r.y, w: r.width, h: r.height };
    }, i);
    if (!info) continue;
    await new Promise(r => setTimeout(r, 420));
    const tip = await page.evaluate(() => {
      const t = document.querySelector('app-tooltip div');
      return t ? t.innerText.trim() : '';
    });
    await page.evaluate(() => {
      const el = document.querySelector('app-tooltip');
      if (el) el.remove();
    });
    if (/[A-Za-z]{2,}/.test(tip)) {
      bad.push(tip.split('\n').filter(l => /[A-Za-z]{2,}/.test(l)).join(' || ').slice(0, 120));
    }
  }
  console.log('[' + label + '] tooltips:', count, '| with English:', bad.length);
  for (const b of bad.slice(0, 25)) console.log('   *', b);
  return bad;
}

await sweep('主界面');
// 打开游戏选项再扫
await page.evaluate(() => {
  const icons = [...document.querySelectorAll('mat-icon')];
  const gear = icons.find(i => (i.textContent || '').trim() === 'settings');
  (gear.closest('button') || gear).click();
});
await new Promise(r => setTimeout(r, 1200));
await sweep('游戏选项');
await page.keyboard.press('Escape');
await browser.close();
