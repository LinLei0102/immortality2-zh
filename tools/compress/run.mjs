import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const args = process.argv.slice(2);
const getArg = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const PROJ = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '../..');
const ROOT = path.resolve(PROJ, getArg('root', 'immortalityidle.github.io/src/assets/images'));
const OUT = path.resolve(PROJ, getArg('out', 'compressed/images'));
const PORT = getArg('port', '4400');
const LIMIT = getArg('limit', '0');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const SERVER = fileURLToPath(new URL('./server.mjs', import.meta.url));
const srv = spawn(process.execPath, [SERVER, '--root', ROOT, '--out', OUT, '--port', PORT, '--limit', LIMIT], { stdio: 'inherit' });
await new Promise((r) => setTimeout(r, 1200));

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox', '--disable-gpu', '--js-flags=--max-old-space-size=4096'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error('[page]', e.message.slice(0, 120)));
await page.goto('http://127.0.0.1:' + PORT + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });

const t0 = Date.now();
await page.waitForFunction('window.__result !== undefined', { timeout: 0, polling: 1000 });
const res = await page.evaluate(() => window.__result);

const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
console.log(JSON.stringify({
  ...res,
  failures: res.failures.slice(0, 5),
  sizeIn: mb(res.bytesIn),
  sizeOut: mb(res.bytesOut),
  saved: (100 * (1 - res.bytesOut / res.bytesIn)).toFixed(1) + '%',
  seconds: ((Date.now() - t0) / 1000).toFixed(0),
}, null, 1));

await browser.close();
srv.kill();