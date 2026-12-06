import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto('http://127.0.0.1:4300/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 6000));
const samples = [
  "Mark of the Beast",
  "Fellowship of the Vermillion Mountain",
  "Syndicate of the Azure Lotus",
  "Khadija",
  "Your follower Khadija passed away from old age."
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
  return { dict: Object.keys(window.__ZH_DICT).length, res };
}, samples);
console.log(JSON.stringify({ ...out, errs: errs.slice(0, 2) }, null, 1));
await browser.close();