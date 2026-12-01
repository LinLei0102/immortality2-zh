
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
const seen = [];
page.on('dialog', async (d) => {
  seen.push({ type: d.type(), message: d.message().slice(0, 160) });
  await d.dismiss();
});
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

async function openOptions() {
  await page.evaluate(() => {
    const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === 'settings');
    (el.closest('button') || el).click();
  });
  await new Promise(r => setTimeout(r, 1200));
}
async function clickButton(re) {
  return page.evaluate((src) => {
    const rx = new RegExp(src);
    const b = [...document.querySelectorAll('mat-dialog-container button')].find(x => rx.test(x.textContent || ''));
    if (!b) return false;
    b.click();
    return true;
  }, re);
}

await openOptions();
console.log('重生按钮:', await clickButton('重生|Rebirth'));
await new Promise(r => setTimeout(r, 1200));
// 关掉可能残留的对话框
await page.keyboard.press('Escape');
await new Promise(r => setTimeout(r, 800));

// 切英文再试一次
await openOptions();
await page.evaluate(() => { const cb = document.querySelector('#zhOverlay'); if (cb) cb.click(); });
await new Promise(r => setTimeout(r, 600));
console.log('EN 模式重生按钮:', await clickButton('Rebirth|重生'));
await new Promise(r => setTimeout(r, 1200));
console.log('DIALOGS:', JSON.stringify(seen, null, 1).slice(0, 1200));
await browser.close();
