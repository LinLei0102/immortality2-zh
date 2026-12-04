import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto('https://linlei0102.github.io/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 6000));
const samples = [
  'You starve to death at the age of 18 years, 40 days.',
  'You die from overwork at the age of 25 years, 3 days.',
  'You succumb to your wounds and die at the age of 40 years, 12 days.',
  'You release your soul from your body at the age of 27 years, 252 days.',
];
const out = await page.evaluate(async (list) => {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const res = [];
  for (const s of list) {
    const el = document.createElement('div');
    el.textContent = s;
    host.appendChild(el);
    await new Promise((r) => setTimeout(r, 120));
    res.push(el.textContent);
  }
  host.remove();
  return { version: (document.body.innerText || '').match(/v\d+\.\d+\.\d+/)?.[0], dict: Object.keys(window.__ZH_DICT).length, res };
}, samples);
console.log(JSON.stringify({ ...out, errs: errs.slice(0, 2) }, null, 1));
await browser.close();