
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1200, height: 800 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4000));
const out = await page.evaluate(async () => {
  const i = document.createElement('input');
  i.type = 'text';
  i.setAttribute('value', 'Saved Schedule #1');
  document.body.appendChild(i);
  const n = document.createElement('input');
  n.type = 'number';
  n.setAttribute('value', '300');
  document.body.appendChild(n);
  const d = document.createElement('span');
  d.textContent = ' as ';
  document.body.appendChild(d);
  await new Promise((r) => setTimeout(r, 250));
  const res = { textInput: i.getAttribute('value'), numberInput: n.getAttribute('value'), asNode: d.textContent };
  // 模拟 Angular 重写
  i.setAttribute('value', 'Saved Schedule #2');
  await new Promise((r) => setTimeout(r, 250));
  res.rewritten = i.getAttribute('value');
  i.remove(); n.remove(); d.remove();
  return res;
});
console.log(JSON.stringify(out));
await browser.close();
