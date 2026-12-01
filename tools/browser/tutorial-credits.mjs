
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

async function grabDialog(label, openIcon, tabCount) {
  await page.evaluate((name) => {
    const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === name);
    (el.closest('button') || el).click();
  }, openIcon);
  await new Promise(r => setTimeout(r, 1400));
  const out = [];
  for (let i = 0; i < tabCount; i++) {
    if (i > 0) {
      await page.evaluate((idx) => { const t = document.querySelectorAll('.mat-mdc-tab'); if (t[idx]) t[idx].click(); }, i);
      await new Promise(r => setTimeout(r, 700));
    }
    const nodes = await page.evaluate(() => {
      const root = document.querySelector('mat-dialog-container');
      if (!root) return [];
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const res = []; let n;
      while ((n = w.nextNode())) {
        const s = (n.data || '').trim();
        if (/[A-Za-z]{2,}/.test(s) && s.length > 3 && !/^[a-z0-9_]+$/.test(s)) res.push(s);
      }
      return [...new Set(res)];
    });
    out.push({ tab: i, nodes });
  }
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 800));
  console.log('### ' + label);
  for (const sec of out) for (const nd of sec.nodes) console.log('[tab' + sec.tab + ']', nd.slice(0, 300));
}

await grabDialog('教程', 'help', 8);
await grabDialog('制作名单', 'contact_page', 1);
await browser.close();
