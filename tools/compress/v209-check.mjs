import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto('http://127.0.0.1:4300/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 6000));
const samples = [
  "Show daily activity statistics (pausing strongly recommended)",
  "Things that happened yesterday",
  "Income:",
  "Expenses:",
  "Food items you ate:",
  "Meals you ate:",
  "Food items your followers ate:",
  "Price Reduction:",
  "Inventory Automation",
  "New herb items:",
  "New herb (ginseng) items:",
  "New food (meat) items:",
  "New potion items:",
  "New equipment items:",
  "Sold gem (spirit) items:",
  "Used pill items:",
  "New formationKit (power) items:",
  "New furniture (bed) items:",
  "New techniqueEssence items:",
  "New sellable items:",
  "New wildMeat items:",
  "New hellcrown items:",
  "Costs 1,000 taels.",
  "Costs 1.5M taels.",
  "Ring of Holding",
  "Finger TARDIS",
  "Your storage ring has improved to be able to preserve five stacks of items for your next reincarnation.",
  "Your storage ring has improved to be able to preserve seven stacks of items for your next reincarnation.",
  "Burns a huge pile of mortal money. Gives you some hell money.",
  "Gives you a small chance of finding a follower, if you are powerful enough to attract any."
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