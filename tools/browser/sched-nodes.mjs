
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1600,1100'], defaultViewport: { width: 1600, height: 1100 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
// 往日程里塞一个活动：点击活动卡的日历按钮不方便，直接读现有行
const info = await page.evaluate(() => {
  const rows = [...document.querySelectorAll('tr[id^="activityLoopIndex"]')];
  const out = [];
  for (const r of rows.slice(0, 3)) {
    const cells = [...r.querySelectorAll('td')];
    const first = cells[0];
    if (!first) continue;
    const w = document.createTreeWalker(first, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = w.nextNode())) if (n.data.trim()) nodes.push(JSON.stringify(n.data));
    out.push(nodes);
  }
  return out;
});
console.log('排程行文本节点:', JSON.stringify(info, null, 1).slice(0, 800));
await browser.close();
