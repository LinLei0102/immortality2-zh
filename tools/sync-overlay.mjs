import fs from 'node:fs';
import path from 'node:path';
const src = path.resolve('tools/zh-overlay.src.js');
const dst = path.resolve('immortalityidle.github.io/src/assets/zh/zh-overlay.js');
fs.mkdirSync(path.dirname(dst), { recursive: true });
fs.copyFileSync(src, dst);

// 给 index.html 里的中文脚本加版本参数，避免浏览器缓存旧词典
const idx = path.resolve('immortalityidle.github.io/src/index.html');
if (fs.existsSync(idx)) {
  let html = fs.readFileSync(idx, 'utf8');
  const v = Date.now();
  html = html.replace(/assets\/zh\/zh-dict\.js(\?v=\d+)?/g, 'assets/zh/zh-dict.js?v=' + v);
  html = html.replace(/assets\/zh\/zh-overlay\.js(\?v=\d+)?/g, 'assets/zh/zh-overlay.js?v=' + v);
  fs.writeFileSync(idx, html);
}
console.log('overlay synced', fs.statSync(dst).size, 'bytes');