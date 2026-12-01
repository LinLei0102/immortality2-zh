
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const headers = await page.evaluate(() => [...document.querySelectorAll('span')].filter(s => /^(资质|数值|价值|Aptitude|Value)$/.test((s.textContent || '').trim())).map(s => s.textContent.trim()));
console.log('表头:', JSON.stringify(headers));
const box = await page.evaluate(() => { const el = [...document.querySelectorAll('span')].find(s => (s.textContent||'').trim() === '属性' ); if (!el) return null; const r = el.closest('div').getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: 480, h: 260 }; });
if (box) await page.screenshot({ path: 'tools/shots/20-attr-value.png', clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
await browser.close();
