#!/usr/bin/env node
// 校验本地 immortalityidle.github.io/ 与上游指定提交是否一致（防止拉树被截断而漏文件）
// 用法: node tools/verify-upstream.mjs <ref> [--strict]
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ref = process.argv[2];
if (!ref) { console.error('用法: node tools/verify-upstream.mjs <ref>'); process.exit(2); }

const GH = process.env.GH_BIN || (fs.existsSync('C:/Users/Administrator/.workbuddy/connectors/github-cli/bin/gh.exe')
  ? 'C:/Users/Administrator/.workbuddy/connectors/github-cli/bin/gh.exe'
  : 'gh');
const json = execFileSync(GH, ['api', 'repos/immortalityidle/immortalityidle.github.io/git/trees/' + ref + '?recursive=1'], { maxBuffer: 64 * 1024 * 1024 }).toString();
const tree = JSON.parse(json);
if (tree.truncated) { console.error('GitHub 返回的树被截断，无法校验'); process.exit(2); }

// 本地有意修改 / 新增的文件（不属于上游原样）
const EXPECTED = new Set([
  'package.json',
  'src/index.html',
  'src/app/options-modal/options-modal.component.html',
  'src/app/options-modal/options-modal.component.ts',
  'src/app/layout-options-modal/layout-options-modal.component.ts',
  'src/app/time-options-panel/time-options-panel.component.ts',
  'src/app/follower-management-panel/follower-management-panel.component.ts',
  'src/app/game-state/game-state.service.ts',
]);
const isImg = (p) => /\.(png|jpg|jpeg|webp|gif|ico)$/i.test(p);
const base = 'immortalityidle.github.io/';
const rows = tree.tree.filter((x) => x.type === 'blob' && !x.path.startsWith('docs/'));
const missing = [], changed = [], unexpected = [];
for (const { sha, path } of rows) {
  const p = base + path;
  if (!fs.existsSync(p)) { missing.push(path); if (!EXPECTED.has(path)) unexpected.push('缺失 ' + path); continue; }
  const b = fs.readFileSync(p);
  const h = crypto.createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex');
  if (h !== sha) {
    if (EXPECTED.has(path)) changed.push(path);
    else if (!isImg(path)) { missing.push(path); unexpected.push('内容落后 ' + path); }
  }
}
console.log('上游非 docs 文件', rows.length, '| 有意修改', changed.length, '| 图片压缩', '（忽略）', '| 未同步', unexpected.length);
for (const u of unexpected) console.log('  !!', u);
if (unexpected.length) { console.log('存在漏同步文件，请补齐后重新构建。'); process.exit(1); }
console.log('OK：上游文件已全部同步');
