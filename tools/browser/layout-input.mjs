
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu'], defaultViewport: { width: 1200, height: 800 } });
const page = await browser.newPage();
await page.goto('http://localhost:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));
const out = await page.evaluate(async () => {
  const mk = async (val) => { const i = document.createElement('input'); i.type = 'text'; i.className = 'inputBox'; i.setAttribute('value', val); document.body.appendChild(i); await new Promise(r => setTimeout(r, 250)); const v = i.getAttribute('value'); i.remove(); return v; };
  const div = document.createElement('div');
  div.textContent = 'Layout #1';
  document.body.appendChild(div);
  await new Promise((r) => setTimeout(r, 250));
  const plain = div.textContent;
  div.remove();
  return { input: await mk('Layout #1'), plain };
});
console.log(JSON.stringify(out));
await browser.close();
