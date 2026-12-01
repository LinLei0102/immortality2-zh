
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 5000));
const info = await page.evaluate(() => {
  const hits = [];
  const all = document.querySelectorAll('*');
  for (const el of all) {
    const v = el.getAttribute && el.getAttribute('value');
    if (v && /year/i.test(v)) hits.push({ tag: el.tagName, value: v, cls: el.className, outer: el.outerHTML.slice(0, 200) });
  }
  // 也找文本节点
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  const texts = [];
  while ((n = w.nextNode())) {
    if (/years/i.test(n.data)) texts.push({ text: n.data, parent: n.parentElement && n.parentElement.tagName, cls: n.parentElement && n.parentElement.className });
  }
  return { hits, texts };
});
console.log(JSON.stringify(info, null, 1).slice(0, 2000));
await browser.close();
