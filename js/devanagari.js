/* 罗马字（IAST / ISO 15919）→ 天城文 渲染引擎（iast/devanagari.py 的浏览器移植）。
 *
 * 与桌面版逐行对应：元音附标、隐式连字、词尾 virama、oṃ → ॐ、
 * 数字 ०-९、। ॥、avagraha ऽ、candrabindu ँ、吠陀符号 ᳶ ᳵ、
 * `_` 强制 virama、`\` 连字分隔（ZWNJ）。
 */
(function (root) {
  'use strict';

  var VIRAMA = '\u094d';
  var ZWNJ = '\u200c';
  var ANUSVARA = '\u0902';
  var VISARGA = '\u0903';
  var CANDRABINDU = '\u0901';
  var AVAGRAHA = '\u093d';
  var JIHVAMULIYA = '\u1cf5';
  var UPADHMANIYA = '\u1cf6';
  var OM = '\u0950';
  var DANDA = '\u0964';
  var DOUBLE_DANDA = '\u0965';

  var INDEPENDENT = {
    'a': 'अ', 'ā': 'आ', 'i': 'इ', 'ī': 'ई', 'u': 'उ', 'ū': 'ऊ',
    'ṛ': 'ऋ', 'ṝ': 'ॠ', 'ḷ': 'ऌ', 'ḹ': 'ॡ',
    'e': 'ए', 'ai': 'ऐ', 'o': 'ओ', 'au': 'औ'
  };

  var MATRA = {
    'a': '', 'ā': 'ा', 'i': 'ि', 'ī': 'ी', 'u': 'ु', 'ū': 'ू',
    'ṛ': 'ृ', 'ṝ': 'ॄ', 'ḷ': 'ॢ', 'ḹ': 'ॣ',
    'e': 'े', 'ai': 'ै', 'o': 'ो', 'au': 'ौ'
  };

  var CONSONANTS = {
    'k': 'क', 'kh': 'ख', 'g': 'ग', 'gh': 'घ', 'ṅ': 'ङ',
    'c': 'च', 'ch': 'छ', 'j': 'ज', 'jh': 'झ', 'ñ': 'ञ',
    'ṭ': 'ट', 'ṭh': 'ठ', 'ḍ': 'ड', 'ḍh': 'ढ', 'ṇ': 'ण',
    't': 'त', 'th': 'थ', 'd': 'द', 'dh': 'ध', 'n': 'न',
    'p': 'प', 'ph': 'फ', 'b': 'ब', 'bh': 'भ', 'm': 'म',
    'y': 'य', 'r': 'र', 'l': 'ल', 'v': 'व',
    'ś': 'श', 'ṣ': 'ष', 's': 'स', 'h': 'ह'
  };

  var SIGNS = {
    'ṃ': ANUSVARA,
    'ḥ': VISARGA,
    'm̐': CANDRABINDU,
    'ḫ': UPADHMANIYA,
    'ẖ': JIHVAMULIYA,
    "'": AVAGRAHA,
    '’': AVAGRAHA
  };

  var DIGITS = {};
  '०१२३४५६७८९'.split('').forEach(function (ch, i) { DIGITS[String(i)] = ch; });

  var NORMALIZE = [
    ['r\u0325\u0304', 'ṝ'], ['l\u0325\u0304', 'ḹ'],
    ['r\u0325', 'ṛ'], ['l\u0325', 'ḷ'],
    ['\u1e41', 'ṃ'],
    ['h\u032e', 'ḫ'], ['h\u0331', 'ẖ'],
    ['ē', 'e'], ['ō', 'o'],
    ['\u0113', 'e'], ['\u014d', 'o']
  ];

  function buildPatterns() {
    var items = [];
    Object.keys(CONSONANTS).forEach(function (pat) {
      items.push([pat, 'cons', CONSONANTS[pat]]);
    });
    Object.keys(INDEPENDENT).forEach(function (pat) {
      items.push([pat, 'vowel', pat]);
    });
    Object.keys(SIGNS).forEach(function (pat) {
      items.push([pat, 'sign', SIGNS[pat]]);
    });
    items.push(['_', 'virama', VIRAMA]);
    items.push(['\\', 'zwnj', ZWNJ]);
    items.sort(function (a, b) { return b[0].length - a[0].length; });
    return items;
  }

  var PATTERNS = buildPatterns();
  var OM_FORMS = ['oṃ'];

  function normalize(text) {
    var s = String(text).toLowerCase();
    for (var i = 0; i < NORMALIZE.length; i++) {
      var src = NORMALIZE[i][0];
      if (s.indexOf(src) !== -1) s = s.split(src).join(NORMALIZE[i][1]);
    }
    return s;
  }

  function tokenize(text) {
    var toks = [];
    var i = 0;
    var n = text.length;
    while (i < n) {
      var matched = false;
      for (var p = 0; p < PATTERNS.length; p++) {
        var pat = PATTERNS[p][0];
        if (text.startsWith(pat, i)) {
          toks.push([PATTERNS[p][1], PATTERNS[p][2]]);
          i += pat.length;
          matched = true;
          break;
        }
      }
      if (matched) continue;
      var ch = text[i];
      toks.push(['raw', DIGITS[ch] !== undefined ? DIGITS[ch] : ch]);
      i += 1;
    }
    return toks;
  }

  var COMBINING_RE = /\p{M}/u;

  function isCombining(ch) {
    return COMBINING_RE.test(ch);
  }

  function popCharLen(text) {
    if (!text) return 0;
    var k = 1;
    while (k < text.length && isCombining(text[text.length - k])) k += 1;
    return k;
  }

  function render(text, final) {
    var s = normalize(text);
    if (final && OM_FORMS.indexOf(s) !== -1) return OM;

    var out = [];
    var pendingCons = false;
    var toks = tokenize(s);
    for (var i = 0; i < toks.length; i++) {
      var kind = toks[i][0];
      var val = toks[i][1];
      if (kind === 'cons') {
        if (pendingCons) out.push(VIRAMA);
        out.push(val);
        pendingCons = true;
      } else if (kind === 'vowel') {
        if (pendingCons) {
          out.push(MATRA[val]);
          pendingCons = false;
        } else {
          out.push(INDEPENDENT[val]);
        }
      } else if (kind === 'sign') {
        pendingCons = false;
        out.push(val);
      } else if (kind === 'virama') {
        out.push(VIRAMA);
        pendingCons = false;
      } else if (kind === 'zwnj') {
        if (pendingCons) out.push(VIRAMA);
        out.push(ZWNJ);
        pendingCons = false;
      } else {
        pendingCons = false;
        out.push(val);
      }
    }
    if (pendingCons && final) out.push(VIRAMA);
    return out.join('');
  }

  var LETTER_OR_MARK = /\p{L}|\p{M}/u;

  function isWordChar(ch) {
    if (ch === "'" || ch === '’') return true;
    if (ch.charCodeAt(0) < 128) return /[a-zA-Z]/.test(ch);
    return LETTER_OR_MARK.test(ch);
  }

  function toDevanagariText(text) {
    var out = [];
    var i = 0;
    var n = text.length;
    while (i < n) {
      var ch = text[i];
      if (isWordChar(ch)) {
        var j = i + 1;
        while (j < n && isWordChar(text[j])) j += 1;
        out.push(render(text.slice(i, j), true));
        i = j;
        continue;
      }
      if (ch === '|') {
        var k = i;
        while (k < n && text[k] === '|') k += 1;
        var run = k - i;
        out.push(DOUBLE_DANDA.repeat(Math.floor(run / 2)));
        if (run % 2) out.push(DANDA);
        i = k;
        continue;
      }
      out.push(ch);
      i += 1;
    }
    return out.join('');
  }

  root.SetuDevanagari = {
    VIRAMA: VIRAMA, ZWNJ: ZWNJ, OM: OM, DANDA: DANDA, DOUBLE_DANDA: DOUBLE_DANDA,
    DIGITS: DIGITS,
    normalize: normalize, tokenize: tokenize, render: render,
    isCombining: isCombining, popCharLen: popCharLen,
    isWordChar: isWordChar, toDevanagariText: toDevanagariText
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = root.SetuDevanagari;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
