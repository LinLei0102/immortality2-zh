import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto('https://linlei0102.github.io/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 6000));
const samples = [
  "Things that happened yesterday",
  "Income:",
  "Expenses:",
  "Price Reduction:",
  "Inventory Automation",
  "New herb (ginseng) items:",
  "Sold gem (spirit) items:",
  "Used pill items:",
  "New formationKit (power) items:",
  "Ring of Holding",
  "Finger TARDIS",
  "Your storage ring has improved to be able to preserve five stacks of items for your next reincarnation.",
  "Statistics dialog now has potentially useful information for what happened in the most recent game day. Fixed an item duplication glitch.",
  "Costs 1,000 taels.",
  "Vermillion Mountain Fellowship",
  "Power Formation Kit",
  "Khadija"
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