
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const pts = [[610, 287], [781, 287], [543, 253]];
for (const [x, y] of pts) {
  await page.mouse.click(x, y);
  await new Promise(r => setTimeout(r, 1400));
  const info = await page.evaluate(() => {
    const d = document.querySelector('mat-dialog-container');
    return d ? d.innerText.replace(/\n{2,}/g, '\n').slice(0, 500) : '(no dialog)';
  });
  console.log('click(' + x + ',' + y + ') =>\n' + info + '\n---');
  if (info !== '(no dialog)') { await page.screenshot({ path: 'tools/shots/15-activity-help.png' }); break; }
}
await browser.close();
