
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
await page.evaluate(() => {
  const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'help');
  (el.closest('button') || el).click();
});
await new Promise(r => setTimeout(r, 1500));
// 切到第二个标签
await page.evaluate(() => {
  const tabs = [...document.querySelectorAll('.mat-mdc-tab')];
  if (tabs[1]) tabs[1].click();
});
await new Promise(r => setTimeout(r, 1200));
const dump = await page.evaluate(() => {
  const sec = document.querySelectorAll('.tutorialSection')[1] || document.querySelector('.tutorialSection');
  if (!sec) return { err: 'no section' };
  const out = [];
  const w = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) out.push({ len: n.data.length, head: n.data.slice(0, 60), tail: n.data.slice(-40) });
  return { html: sec.innerHTML.slice(0, 300), nodes: out };
});
console.log(JSON.stringify(dump, null, 1).slice(0, 2500));
await browser.close();
