import fs from 'node:fs';

// (辅音+元音) 音节表：英文 → 常用音译字
const CV = {};
const add = (list, ch) => list.split(' ').forEach((s) => { CV[s] = ch; });
add('ka ca kha', '卡'); add('ki ci', '基'); add('ke ce', '凯'); add('ko co', '科'); add('ku cu', '库');
add('ga', '加'); add('gi', '吉'); add('ge', '盖'); add('go', '戈'); add('gu', '古');
add('da', '达'); add('di', '迪'); add('de', '德'); add('do', '多'); add('du', '杜');
add('ta', '塔'); add('ti', '蒂'); add('te', '泰'); add('to', '托'); add('tu', '图');
add('ba', '巴'); add('bi', '比'); add('be', '贝'); add('bo', '博'); add('bu', '布');
add('pa', '帕'); add('pi', '皮'); add('pe', '佩'); add('po', '波'); add('pu', '普');
add('ma', '马'); add('mi', '米'); add('me', '梅'); add('mo', '莫'); add('mu', '穆');
add('na', '纳'); add('ni', '尼'); add('ne', '内'); add('no', '诺'); add('nu', '努');
add('la', '拉'); add('li', '利'); add('le', '莱'); add('lo', '洛'); add('lu', '卢');
add('ra', '拉'); add('ri', '里'); add('re', '雷'); add('ro', '罗'); add('ru', '鲁');
add('sa', '萨'); add('si', '西'); add('se', '塞'); add('so', '索'); add('su', '苏');
add('za', '扎'); add('zi', '齐'); add('ze', '泽'); add('zo', '佐'); add('zu', '祖');
add('fa', '法'); add('fi', '菲'); add('fe', '费'); add('fo', '福'); add('fu', '富');
add('va', '瓦'); add('vi', '维'); add('ve', '韦'); add('vo', '沃'); add('vu', '乌');
add('ha', '哈'); add('hi', '希'); add('he', '赫'); add('ho', '霍'); add('hu', '胡');
add('ja', '贾'); add('ji', '吉'); add('je', '杰'); add('jo', '乔'); add('ju', '朱');
add('wa', '瓦'); add('wi', '威'); add('we', '韦'); add('wo', '沃'); add('wu', '武');
add('ya', '亚'); add('yi', '伊'); add('ye', '耶'); add('yo', '约'); add('yu', '尤');
add('cha', '查'); add('che', '切'); add('chi', '奇'); add('cho', '乔'); add('chu', '楚');
add('sha', '沙'); add('she', '谢'); add('shi', '希'); add('sho', '肖'); add('shu', '舒');
add('tha', '萨'); add('the', '瑟'); add('thi', '西'); add('tho', '索'); add('thu', '苏');
add('kha', '哈'); add('khe', '凯'); add('khi', '希'); add('kho', '霍'); add('khu', '胡');
add('ai', '艾'); add('ay', '艾'); add('au', '奥'); add('aw', '奥'); add('ea', '伊'); add('ee', '伊');
add('ei', '埃'); add('ey', '艾'); add('ie', '伊'); add('oa', '奥'); add('oi', '奥伊'); add('oo', '乌');
add('ou', '欧'); add('ow', '奥'); add('oy', '奥伊'); add('ua', '瓦'); add('ue', '尤'); add('ui', '维');
add('uo', '沃'); add('ksa', '克萨'); add('kse', '克塞'); add('ksi', '克西');

const VOWEL = { a: '阿', e: '埃', i: '伊', o: '奥', u: '乌', y: '伊' };
const CODA = { n: '恩', m: '姆', r: '尔', l: '尔', s: '斯', t: '特', k: '克', d: '德', g: '格', p: '普', b: '布', f: '弗', v: '维', z: '兹', x: '克斯', c: '克', h: '' };
const CODA2 = { ng: '昂', sh: '什', ch: '奇', th: '斯', ph: '菲', st: '斯特', nd: '恩德', nt: '恩特', ld: '尔德', lt: '尔特', rd: '尔德', rt: '尔特', lf: '尔夫', rk: '尔克', mp: '姆普', nk: '恩克', sk: '斯克', sp: '斯普', ct: '克特', pt: '普特', ss: '斯', ll: '尔', rr: '尔', nn: '恩', mm: '姆', tt: '特', dd: '德', bb: '布', pp: '普', gg: '格', ff: '夫', kk: '克', cc: '克', zz: '兹', mb: '姆', ck: '克' };
// 词尾整体替换（先于逐音节处理）
const SUFFIX = [['ullahi', '乌拉希'], ['ullah', '乌拉'], ['uddin', '丁'], ['iyya', '娅'], ['ia', '娅'], ['an', '安'], ['on', '翁'], ['ah', '阿'], ['el', '埃尔'], ['in', '因'], ['y', '伊']];

// 少量人工定名（覆盖规则不理想的常见名）
const MANUAL = { Abdullah: '阿卜杜拉', Abdul: '阿卜杜勒', Abdoulaye: '阿卜杜拉耶', Muhammad: '穆罕默德', Mohammed: '穆罕默德', Ahmad: '艾哈迈德', Ahmed: '艾哈迈德', Ali: '阿里', Hassan: '哈桑', Hasan: '哈桑', Hussein: '侯赛因', Fatima: '法蒂玛', Aisha: '阿伊莎', Khadija: '哈蒂佳', Ibrahim: '易卜拉欣', Yusuf: '优素福', Omar: '奥马尔', Umar: '乌马尔', Adam: '亚当', Abraham: '亚伯拉罕', Moses: '摩西', David: '大卫', Joseph: '约瑟夫', Daniel: '丹尼尔', Michael: '迈克尔', Gabriel: '加百列', Peter: '彼得', Paul: '保罗', John: '约翰', James: '詹姆斯', Mary: '玛丽', Anna: '安娜', Sarah: '莎拉', Elizabeth: '伊丽莎白', Thomas: '托马斯', Marco: '马可', Bjorn: '比约恩', Sven: '斯文', Lars: '拉尔斯', Anders: '安德斯', Ingrid: '英格丽德', Yuki: '由纪', Hiroshi: '宏', Kenji: '健二', Ryoko: '凉子', Mei: '梅', Wei: '伟', Weimin: '伟民', Wei: '伟', Min: '敏', Jing: '静', Li: '莉', Wang: '王', Zhang: '张', Liu: '刘', Chen: '陈', Yang: '杨', Xia: '霞', Hong: '红', Ming: '明', Hui: '慧', Jian: '健', Jun: '军', Lei: '磊', Ping: '平', Tao: '涛', Xiang: '翔', Yong: '勇', Yu: '玉', Zhou: '周', Fang: '芳', Yan: '燕', Mei: '梅', Lan: '兰', Lin: '琳', Qing: '清', Rui: '睿', Shan: '珊', Ting: '婷', Xue: '雪', Zhen: '珍' };

export function translit(name) {
  if (MANUAL[name]) return MANUAL[name];
  let s = name.toLowerCase().replace(/[^a-z]/g, '').replace(/([bcdfgklmnprstz])\1+/g, '$1');
  let tail = '';
  for (const [suf, zh] of SUFFIX) {
    if (s.length > suf.length + 1 && s.endsWith(suf)) { tail = zh; s = s.slice(0, -suf.length); break; }
  }
  let out = '';
  let i = 0;
  while (i < s.length) {
    let matched = false;
    for (let len = 3; len >= 2; len--) {
      const chunk = s.substr(i, len);
      if (CV[chunk]) { out += CV[chunk]; i += len; matched = true; break; }
    }
    if (matched) continue;
    if (VOWEL[s[i]]) { out += VOWEL[s[i]]; i += 1; continue; }
    let done = false;
    for (let len = 2; len >= 2; len--) {
      const chunk = s.substr(i, len);
      if (CODA2[chunk] !== undefined) { out += CODA2[chunk]; i += len; done = true; break; }
    }
    if (done) continue;
    if (CODA[s[i]] !== undefined) { out += CODA[s[i]]; i += 1; continue; }
    i += 1;
  }
  out = out + tail;
  return out.replace(/(.)\1+/g, '$1');
}

const src = fs.readFileSync('immortalityidle.github.io/src/app/game-state/followerResources.ts', 'utf8');
const grab = (marker) => {
  const i = src.indexOf(marker);
  const s = src.indexOf('[', i);
  const e = src.indexOf('];', s);
  return [...src.slice(s, e).matchAll(/'((?:\\.|[^'\\])*)'/g)].map((m) => m[1]);
};
const first = grab('export const FirstNames');
const last = grab('export const LastNames');
console.log('FirstNames', first.length, '| LastNames', last.length);
const all = [...new Set([...first, ...last])];
const map = {};
for (const n of all) { const zh = translit(n); if (zh) map[n] = zh; }
fs.writeFileSync('tools/zh/names-zh.json', JSON.stringify(map, null, 0));
console.log('生成', Object.keys(map).length, '条');
const sample = all.slice(0, 26).map((n) => n + '→' + map[n]).join('  ');
console.log(sample);
console.log(['Khadija','Weimin','Abdullah','Aisha','Bjorn','Ngozi','Ximena','Ryoko','Sven','Precious','Tariq'].map((n) => n + '→' + (map[n] || 'N/A')).join('  '));