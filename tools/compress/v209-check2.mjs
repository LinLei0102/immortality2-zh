import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1400, height: 900 } });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 120)));
await page.goto('http://127.0.0.1:4300/immortality2-zh/', { waitUntil: 'networkidle2', timeout: 90000 });
await new Promise((r) => setTimeout(r, 6000));
const samples = [
  "New herb (ginseng) items:",
  "Sold gem (spirit) items:",
  "Used pill items:",
  "New formationKit (power) items:",
  "New furniture (bed) items:",
  "Costs 1,000 taels.",
  "Statistics dialog now has potentially useful information for what happened in the most recent game day. Fixed an item duplication glitch.",
  "Added haggling discount to the cost display for certain activities. Added discount rate to statistics. Herb snobbery works better now. Some hells should better enforce their rules now.",
  "Auto-selling lower quality gems now only applies to gems of the same element. Storage rings got a buff. Exploit that allowed unlimited item use removed.",
  "Bugfixes: Land prices no longer increase with each reincarnation. Yin/yang icon no longer misbehaves at certain low levels. Consume all pills option is easier to find. Stopped equipment loss when reincarnating from certain hells.",
  "As if the saw-wielding demons weren't bad enough, this place is a haven for fiendish bureaucrats. Huge piles of paper containing the contracts, covenants, bylaws, stipulations, regulations, and heretofor unspecified legal nonsense for this hell. Maybe if you go through them carefully, you can find a loophole to get yourself an audience with the boss.",
  "Requirements: Costs 1,000 taels."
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