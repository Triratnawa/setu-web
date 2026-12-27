/* 天城文 → IAST / ISO 15919 罗马字（iast/devanagari_reverse.py 的浏览器移植）。
 *
 * 单遍线性扫描：辅音后没有附标也没有 virama 时补固有 a；virama 抑制它；
 * ISO 风格只改元音/附标/符号（ṛ→r̥、ṃ→ṁ 等），辅音表不动。
 */
(function (root) {
  'use strict';

  var VIRAMA = '\u094d';

  var VOWELS = {
    'अ': 'a', 'आ': 'ā', 'इ': 'i', 'ई': 'ī', 'उ': 'u', 'ऊ': 'ū',
    'ऋ': 'ṛ', 'ॠ': 'ṝ', 'ऌ': 'ḷ', 'ॡ': 'ḹ',
    'ऎ': 'e', 'ए': 'e', 'ऐ': 'ai', 'ऒ': 'o', 'ओ': 'o', 'औ': 'au',
    'ऍ': 'ê', 'ऑ': 'ô'
  };

  var MATRAS = {
    'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū',
    'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'ॣ': 'ḹ',
    'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
    'ॆ': 'e', 'ॊ': 'o', 'ॅ': 'ê', 'ॉ': 'ô'
  };

  var CONSONANTS = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ṅ',
    'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'ñ',
    'ट': 'ṭ', 'ठ': 'ṭh', 'ड': 'ḍ', 'ढ': 'ḍh', 'ण': 'ṇ',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v',
    'श': 'ś', 'ष': 'ṣ', 'स': 's', 'ह': 'h', 'ळ': 'ḷ'
  };

  var SIGNS = {
    'ं': 'ṃ',      // anusvāra
    'ः': 'ḥ',      // visarga
    'ँ': 'm̐',      // candrabindu
    'ᳵ': 'ẖ',      // jihvāmūlīya
    'ᳶ': 'ḫ',      // upadhmanīya
    'ऽ': "'",      // avagraha
    'ॐ': 'oṃ'
  };

  var PUNCT = { '।': '|', '॥': '||' };
  var DIGITS = {};
  '०१२३४५६७८९'.split('').forEach(function (ch, i) { DIGITS[ch] = String(i); });
  var ZERO_WIDTH = ['\u200c', '\u200d'];

  var ISO_VALUE_MAP = [['ṛ', 'r̥'], ['ṝ', 'r̥̄'], ['ḷ', 'l̥'], ['ḹ', 'l̥̄'], ['ṃ', 'ṁ']];

  function isoValues(mapping) {
    var out = {};
    Object.keys(mapping).forEach(function (key) {
      var value = mapping[key];
      ISO_VALUE_MAP.forEach(function (pair) {
        value = value.split(pair[0]).join(pair[1]);
      });
      out[key] = value;
    });
    return out;
  }

  var TABLES = {
    iast: [VOWELS, MATRAS, SIGNS],
    iso: [isoValues(VOWELS), isoValues(MATRAS), isoValues(SIGNS)]
  };

  function toIast(text, style) {
    var table = TABLES[String(style || 'iast').toLowerCase()] || TABLES.iast;
    var vowels = table[0], matras = table[1], signs = table[2];
    var out = [];
    var pending = false;
    var chars = Array.from(String(text));
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (Object.prototype.hasOwnProperty.call(CONSONANTS, ch)) {
        if (pending) out.push('a');
        out.push(CONSONANTS[ch]);
        pending = true;
      } else if (ch === VIRAMA) {
        pending = false;
      } else if (Object.prototype.hasOwnProperty.call(matras, ch)) {
        pending = false;
        out.push(matras[ch]);
      } else if (Object.prototype.hasOwnProperty.call(vowels, ch)) {
        if (pending) { out.push('a'); pending = false; }
        out.push(vowels[ch]);
      } else if (Object.prototype.hasOwnProperty.call(signs, ch)) {
        if (pending) { out.push('a'); pending = false; }
        out.push(signs[ch]);
      } else if (Object.prototype.hasOwnProperty.call(DIGITS, ch)) {
        if (pending) { out.push('a'); pending = false; }
        out.push(DIGITS[ch]);
      } else if (Object.prototype.hasOwnProperty.call(PUNCT, ch)) {
        if (pending) { out.push('a'); pending = false; }
        out.push(PUNCT[ch]);
      } else if (ZERO_WIDTH.indexOf(ch) !== -1) {
        continue;
      } else {
        if (pending) { out.push('a'); pending = false; }
        out.push(ch);
      }
    }
    if (pending) out.push('a');
    return out.join('');
  }

  function countDevanagari(text) {
    var n = 0;
    Array.from(String(text)).forEach(function (ch) {
      var cp = ch.codePointAt(0);
      if ((cp >= 0x0900 && cp <= 0x097F)
          || (cp >= 0x1CD0 && cp <= 0x1CFF)
          || (cp >= 0xA8E0 && cp <= 0xA8FF)) n += 1;
    });
    return n;
  }

  var LATIN_LETTER = /[\p{Script=Latin}]/u;
  var LETTER = /\p{L}/u;

  function countLatin(text) {
    var n = 0;
    Array.from(String(text)).forEach(function (ch) {
      if (LATIN_LETTER.test(ch) && LETTER.test(ch)) n += 1;
    });
    return n;
  }

  root.SetuReverse = {
    toIast: toIast,
    countDevanagari: countDevanagari,
    countLatin: countLatin
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = root.SetuReverse;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
