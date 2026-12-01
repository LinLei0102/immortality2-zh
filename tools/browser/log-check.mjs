
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const en = await page.evaluate(() => {
  const panel = [...document.querySelectorAll('div')].find(d => (d.textContent || '').includes('最新消息显示在顶部'));
  if (!panel) return ['(未找到日志面板)'];
  const w = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
  const out = []; let n;
  while ((n = w.nextNode())) {
    const s = (n.data || '').trim();
    if (!/[A-Za-z]{2,}/.test(s)) continue;
    if (/^[a-z0-9_]+$/.test(s)) continue;
    out.push(s.slice(0, 80));
  }
  return [...new Set(out)];
});
console.log('日志面板英文行:', JSON.stringify(en, null, 1).slice(0, 800));
await browser.close();
