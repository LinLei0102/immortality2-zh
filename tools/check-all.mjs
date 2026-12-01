import { execSync } from 'node:child_process';
const run = (cmd) => { try { return execSync(cmd, { encoding: 'utf8' }); } catch (e) { return String(e.stdout || e.message); } };
console.log(run('node tools/build-dict.mjs'));
console.log('--- 模板审计 ---');
console.log(run('node tools/audit.mjs'));
console.log('--- TS 展示字段审计 ---');
console.log(run('node tools/extract-ts2.mjs').split('\n').slice(0, 3).join('\n'));
console.log('--- TS 散文审计 ---');
console.log(run('node tools/extract-prose.mjs'));
