
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1200, height: 800 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const out = await page.evaluate(async () => {
  const cases = [
    { cls: '', text: 'Days of Odd Jobs' },
    { cls: 'mat-icon-button', text: 'Days of Plowing Land' },
    { cls: 'mat-mdc-icon-button', text: 'Days of Farming' },
    { cls: 'statistics-row', text: 'Days of Mining' },
  ];
  const host = document.createElement('div');
  document.body.appendChild(host);
  const els = [];
  for (const c of cases) {
    const d = document.createElement('div');
    if (c.cls) d.className = c.cls;
    const s = document.createElement('span');
    s.textContent = c.text;
    d.appendChild(s);
    host.appendChild(d);
    els.push({ cls: c.cls || '(none)', el: s });
  }
  await new Promise((r) => setTimeout(r, 2400));
  const res = els.map((x) => ({ cls: x.cls, text: x.el.textContent }));
  host.remove();
  return res;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
