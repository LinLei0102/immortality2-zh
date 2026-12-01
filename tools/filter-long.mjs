import fs from 'node:fs';
const lines = fs.readFileSync('tools/pending/long.txt','utf8').split('\n').filter(Boolean);
const code = (s) => /@if|@for|@else|\{\{|\}\}|\|\s*\w+\s*\}|description\) :|\$event|\$index|\$first|track |=>|='|\?\s*:/.test(s);
const prose = lines.filter((s) => !code(s));
fs.writeFileSync('tools/pending/long2.txt', prose.join('\n') + (prose.length ? '\n' : ''));
console.log('prose', prose.length);
