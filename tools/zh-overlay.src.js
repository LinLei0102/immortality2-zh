(function () {
  'use strict';
  var DICT = window.__ZH_DICT || {};
  var RAW = window.__ZH_PATTERNS || [];
  var PATTERNS = [];
  for (var i = 0; i < RAW.length; i++) {
    try { PATTERNS.push([new RegExp(RAW[i][0], RAW[i][1] || ''), RAW[i][2]]); } catch (e) {}
  }
  var enabled = true;
  var origData = new WeakMap();
  var SKIP = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, TEXTAREA: 1, INPUT: 1, SVG: 1, PATH: 1 };
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

  var NAMES = window.__ZH_NAMES || {};
  var NAME_RE = /[A-Z][a-z]+(?:['-][A-Za-z][a-z]*)?/g;

  var WORD_KEYS = [];
  (function () {
    var keys = Object.keys(DICT);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!/^[A-Z][A-Za-z0-9 '!?,.\-]{2,}$/.test(k)) continue;
      if (/^(Discord|Shaolin Dub|Sir Bastion|Christian Bradley)$/.test(k)) continue;
      WORD_KEYS.push(k);
    }
    WORD_KEYS.sort(function (a, b) { return b.length - a.length; });
  })();

  function escapeRe(s) {
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      out += '.^$*+?()[]{}|\\'.indexOf(c) >= 0 ? '\\' + c : c;
    }
    return out;
  }

  function tidy(s) {
    return s
      .replace(/\s+([,.;:!?。，、！？：；])/g, '$1')
      .replace(/([\u4e00-\u9fff]) +([\u4e00-\u9fff])/g, '$1$2')
      .replace(/([\u4e00-\u9fff]) +\(/g, '$1（')
      .replace(/\) +([\u4e00-\u9fff])/g, '）$1')
      .replace(/([\u4e00-\u9fff])\(([^()]+)\)/g, '$1（$2）')
      .replace(/(（[^（）()]*)\)/g, '$1）');
  }

  function wordPass(s) {
    if (!/[A-Za-z]{2,}/.test(s)) return s;
    var out = s;
    for (var i = 0; i < WORD_KEYS.length; i++) {
      var k = WORD_KEYS[i];
      // 键内的空格容忍任意空白（游戏里存在 “Odd  Jobs” 这种双空格写法）
      var pat = escapeRe(k).split(' ').join('\\s+');
      var plural = k.indexOf(' ') < 0 && /[A-Za-z]$/.test(k) ? '(s|es)?' : '';
            var re = new RegExp('(^|[^A-Za-z])' + pat + plural + '(?![A-Za-z])', 'gi');
      if (!re.test(out)) continue;
      re.lastIndex = 0;
      out = out.replace(re, function (m, p1) { return p1 + DICT[k]; });
    }
    out = out.replace(/\s*grade\s*(\d+)/gi, '（$1 级）');
    out = out.replace(NAME_RE, function (m) { return NAMES[m] || m; });
    out = out.replace(/\b[A-Z][a-z]+(?:[A-Z][a-z]+)+\b/g, function (m) {
      var sp = splitCamel(m);
      var t = DICT[sp] || LOWER_DICT[sp.toLowerCase()] || NAMES[m];
      return typeof t === 'string' && t ? t : m;
    });
    return out.replace(/([\u4e00-\u9fff]) +([\u4e00-\u9fff])/g, '$1$2');
  }

  function tryCore(core) {
    if (Object.prototype.hasOwnProperty.call(DICT, core)) {
      var v = DICT[core];
      if (typeof v === 'string' && v) return tidy(wordPass(v));
    }
    var squeezed = core.replace(/\s+/g, ' ');
    if (squeezed !== core && Object.prototype.hasOwnProperty.call(DICT, squeezed)) {
      var v2 = DICT[squeezed];
      if (typeof v2 === 'string' && v2) return tidy(wordPass(v2));
    }
    for (var i = 0; i < PATTERNS.length; i++) {
      var p = PATTERNS[i];
      if (!p[0].test(core)) continue;
      var out = core.replace(p[0], p[1]);
      if (!out) continue;
      if (out !== core) return tidy(wordPass(out));
      // 模板本身不改写文字（如 “X #1” 只为了让词级兜底有机会翻 X），也放行词级翻译
      var wp = wordPass(out);
      if (wp && wp !== core) return tidy(wp);
    }
    return null;
  }

  var LOWER_DICT = {};
  (function () {
    var keys = Object.keys(DICT);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (!/^[A-Za-z][A-Za-z '\-]{1,}$/.test(k)) continue;
      var lk = k.toLowerCase();
      if (!(lk in LOWER_DICT)) LOWER_DICT[lk] = DICT[k];
    }
  })();

  // 全部单词都在词典里时才逐词拼译（如 "Steel Sword" → 钢剑），避免把整句英文拆成半中半英
  function translateByWords(core) {
    var words = core.split(/\s+/);
    if (words.length < 2 || words.length > 3) return null;
    var parts = [];
    for (var i = 0; i < words.length; i++) {
      var w = words[i].replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, '');
      if (!w) return null;
      var v = DICT[w] || LOWER_DICT[w.toLowerCase()];
      if (typeof v !== 'string' || !v) return null;
      parts.push(v);
    }
    return parts.join('');
  }
  function tryHeadTail(core) {
    var sp = core.indexOf(' ');
    while (sp > 0) {
      var head = core.substring(0, sp);
      var rest = core.substring(sp + 1);
      if (DICT[head] && DICT[rest]) return tidy(DICT[head] + DICT[rest]);
      sp = core.indexOf(' ', sp + 1);
    }
    return null;
  }

  // 对核心串做一轮完整匹配：词典 → 前缀+短语 → 3 词以内逐词
  function splitCamel(c) {
    return c.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  function matchCore(c) {
    if (Object.prototype.hasOwnProperty.call(NAMES, c)) return NAMES[c];
    var h = tryCore(c);
    if (h === null) h = tryHeadTail(c);
    if (h === null) h = translateByWords(c);
    if (h === null) {
      var camel = splitCamel(c);
      if (camel !== c) h = tryCore(camel) || translateByWords(camel);
    }
    return h;
  }

  function translateString(s) {
    if (!s || s.length < 2) return null;
    if (!/[A-Za-z]{2,}/.test(s)) return null;
    var lead = s.match(/^\s*/)[0];
    var trail = s.match(/\s*$/)[0];
    var end = s.length - trail.length;
    if (end <= lead.length) return null;
    var core = s.substring(lead.length, end);

    var hit = matchCore(core);

    // 项目符号等前缀（"- Apricot"）
    if (hit === null) {
      var pm = core.match(/^([^A-Za-z0-9]+)([A-Za-z0-9].*)$/);
      if (pm) {
        var bare = matchCore(pm[2]);
        if (bare !== null) hit = pm[1] + bare;
      }
    }

    // 结尾句号：去掉后再匹配一次，命中则补中文句号
    if (hit === null && core.length > 2 && core.charAt(core.length - 1) === '.') {
      var inner = matchCore(core.substring(0, core.length - 1));
      if (inner !== null) hit = inner + '。';
    }

    // 已半中半英：继续做词级替换（自愈）
    if (hit === null && /[\u4e00-\u9fff]/.test(core)) {
      var wp2 = wordPass(core);
      if (wp2 && wp2 !== core) hit = wp2;
    }

    if (hit === null) return null;
    return lead + hit + trail;
  }
  function translateMultiline(d) {
    if (d.indexOf('\n') < 0) return null;
    var parts = d.split('\n');
    var changed = false;
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var t = translateString(parts[i]);
      if (t !== null) { changed = true; out.push(t); } else { out.push(parts[i]); }
    }
    return changed ? out.join('\n') : null;
  }

  function isIconish(el) {
    if (!el || !el.tagName) return false;
    if (el.tagName === 'MAT-ICON' || el.tagName === 'I') return true;
    var cls = el.getAttribute ? (el.getAttribute('class') || '') : '';
    return /\b(material-icons|material-symbols|mat-icon|notranslate)\b/.test(cls);
  }

  function handleText(node) {
    try { handleTextInner(node); } catch (e) {}
  }

  function handleTextInner(node) {
    var d = node.data;
    var out = translateString(d);
    if (out === null) out = translateMultiline(d);
    if (out === null || out === d) return;
    if (!origData.has(node)) origData.set(node, d);
    node.data = out;
  }

  function handleElement(el) {
    if (el.hasAttribute && el.hasAttribute('data-zh-ui')) return;
    if (isIconish(el)) return;
    // 进度条把 value 属性用 CSS attr(value) 渲染成条内文字（<progress> 或 .progress-bar）
    var isProgress = el.tagName === 'PROGRESS' ||
      (el.getAttribute && /(^|\s)progress(-bar)?(\s|$)/.test(el.getAttribute('class') || ''));
    if (isProgress) {
      var pv = el.getAttribute('value');
      if (pv) {
        var pvOut = translateString(pv);
        if (pvOut !== null) el.setAttribute('value', pvOut);
      }
    }
    // 文本框的默认值（如“Saved Schedule #1”）也渲染成可见文字，type=text 时翻译 value
    if (el.tagName === 'INPUT') {
      var itype = (el.getAttribute('type') || 'text').toLowerCase();
      if (itype === 'text') {
        var iv = el.getAttribute('value');
        if (iv) { var ivOut = translateString(iv); if (ivOut !== null) el.setAttribute('value', ivOut); }
      }
    }
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var val = el.getAttribute ? el.getAttribute(a) : null;
      if (!val) continue;
      var o = translateString(val);
      if (o !== null) el.setAttribute(a, o);
    }
  }

  function walk(node) {
    if (node.nodeType === 3) {
      if (isIconish(node.parentElement)) return;
      handleText(node);
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.tagName === 'INPUT') { handleElement(node); return; }
    if (SKIP[node.tagName]) return;
    if (node.hasAttribute && node.hasAttribute('data-zh-ui')) return;
    try { handleElement(node); } catch (e) {}
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }

  var mo = new MutationObserver(function (muts) {
    if (!enabled) return;
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'characterData') { handleText(m.target); continue; }
      if (m.type === 'attributes') { handleElement(m.target); continue; }
      for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
    }
  });

  function restore(node) {
    if (node.nodeType === 3) {
      var o = origData.get(node);
      if (o !== undefined) node.data = o;
      return;
    }
    if (node.nodeType !== 1) return;
    for (var c = node.firstChild; c; c = c.nextSibling) restore(c);
  }

  function zhNative(msg) {
    if (!enabled || typeof msg !== 'string') return msg;
    var out = translateString(msg);
    return out === null ? msg : out;
  }

  function installNativeHooks() {
    if (window.__zhNativeHooked) return;
    window.__zhNativeHooked = true;
    var c = window.confirm.bind(window);
    var p = window.prompt.bind(window);
    var a = window.alert.bind(window);
    window.confirm = function (msg) { return c(zhNative(msg)); };
    window.prompt = function (msg, def) { return p(zhNative(msg), def); };
    window.alert = function (msg) { return a(zhNative(msg)); };
  }

  function translateTitle() {
    try {
      var t = document.title;
      if (!t || !/[A-Za-z]{2,}/.test(t)) return;
      var tt = translateString(t);
      if (tt && tt !== t) document.title = tt;
    } catch (e) {}
  }

  function setEnabled(v) {
    enabled = !!v;
    if (enabled) { walk(document.body); translateTitle(); } else restore(document.body);
    try { localStorage.setItem('zh_overlay_enabled', enabled ? '1' : '0'); } catch (e) {}
  }

  function boot() {
    var pref = null;
    try { pref = localStorage.getItem('zh_overlay_enabled'); } catch (e) {}
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['value', 'placeholder', 'title', 'aria-label', 'alt'] });
    enabled = pref === '0' ? false : true;
    if (enabled) { walk(document.body); translateTitle(); }
    // 周期性兜底：任何遗漏/后插入的节点 2 秒内一定被处理
    function translateTextInputs() {
      try {
        var els = document.querySelectorAll('input');
        for (var i = 0; i < els.length; i++) {
          var el = els[i];
          if ((el.getAttribute('type') || 'text').toLowerCase() !== 'text') continue;
          var v = el.getAttribute('value');
          if (!v) continue;
          var o = translateString(v);
          if (o !== null) el.setAttribute('value', o);
        }
      } catch (e) {}
    }

    setInterval(function () {
      if (!enabled || document.hidden) return;
      try { walk(document.body); } catch (e) {}
      translateTextInputs();
    }, 2000);
    window.zhSweepNow = function () { try { walk(document.body); } catch (e) {} };
    window.zhReport = function () {
      var out = [];
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var n;
      while ((n = w.nextNode())) {
        var s = (n.data || '').trim();
        if (!/[A-Za-z]{3,}/.test(s)) continue;
        var p = n.parentElement;
        if (p && (p.tagName === 'MAT-ICON' || p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) continue;
        if (/^[a-z0-9_]+$/.test(s)) continue;
        out.push({ text: s.slice(0, 60), tag: p ? p.tagName : '', cls: p ? (p.getAttribute('class') || '').slice(0, 40) : '' });
      }
      return out;
    };
    window.zhSetEnabled = setEnabled;
    window.zhIsEnabled = function () { return enabled; };
    installNativeHooks();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();