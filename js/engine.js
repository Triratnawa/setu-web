/* 规则引擎与两套按键状态机（iast/rule_engine.py、converter.py、deva_converter.py 的移植）。
 *
 * 语义与桌面版一致：序列小写建键、首次出现生效、首字母大小写决定结果大小写、
 * 后缀最长匹配、前缀重叠时等待下一键；天城文模式整词重排 + 最小回删。
 */
(function (root) {
  'use strict';

  var NONE = 'none';
  var PREFIX = 'prefix';
  var EXACT_NOW = 'exact_now';
  var EXACT_PENDING = 'exact_pending';

  var DEV = root.SetuDevanagari;

  /* ---------------- 规则引擎 ---------------- */
  function RuleEngine(list) {
    this.rules = new Map();
    for (var i = 0; i < list.length; i++) {
      var seq = String(list[i].seq || '').trim();
      var result = String(list[i].result || '').trim();
      if (!seq || !result) continue;
      var key = seq.toLowerCase();
      if (!this.rules.has(key)) this.rules.set(key, result);   // 首次出现生效
    }
    this.keys = Array.from(this.rules.keys()).sort(function (a, b) {
      return b.length - a.length;
    });
    this.maxLen = this.keys.reduce(function (m, k) { return Math.max(m, k.length); }, 0);
  }

  RuleEngine.prototype.isPrefixKey = function (lowerKey) {
    for (var i = 0; i < this.keys.length; i++) {
      if (this.keys[i].startsWith(lowerKey)) return true;
    }
    return false;
  };

  RuleEngine.prototype.classify = function (rawSeq) {
    var key = String(rawSeq).toLowerCase();
    if (this.rules.has(key)) {
      for (var i = 0; i < this.keys.length; i++) {
        var k = this.keys[i];
        if (k.length > key.length && k.startsWith(key)) return EXACT_PENDING;
      }
      return EXACT_NOW;
    }
    return this.isPrefixKey(key) ? PREFIX : NONE;
  };

  RuleEngine.prototype.resultFor = function (rawSeq) {
    var result = this.rules.get(String(rawSeq).toLowerCase());
    if (result === undefined) return undefined;
    var chars = Array.from(String(rawSeq));
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (/\p{L}/u.test(ch)) {
        var upper = ch === ch.toUpperCase() && ch !== ch.toLowerCase();
        return upper ? result.toUpperCase() : result;
      }
    }
    return result;
  };

  RuleEngine.prototype.longestPrefixSuffixLen = function (rawSeq) {
    var max = Math.min(String(rawSeq).length - 1, this.maxLen);
    for (var k = max; k > 0; k--) {
      var tail = String(rawSeq).slice(-k).toLowerCase();
      if (this.isPrefixKey(tail)) return k;
    }
    return 0;
  };

  RuleEngine.prototype.size = function () { return this.rules.size; };

  /* ---------------- 动作 ---------------- */
  function Action(deleteN, text) {
    this.deleteN = deleteN;
    this.text = text;
  }

  function merge(a, b) {
    if (!a) return b;
    if (!b) return a;
    return new Action(a.deleteN + b.deleteN, a.text + b.text);
  }

  function diffAction(oldText, newText) {
    var limit = Math.min(oldText.length, newText.length);
    var n = 0;
    while (n < limit && oldText[n] === newText[n]) n += 1;
    var deleteN = oldText.length - n;
    var text = newText.slice(n);
    if (deleteN === 0 && !text) return null;
    return new Action(deleteN, text);
  }

  function applyAction(doc, action) {
    if (!action) return doc;
    return doc.slice(0, Math.max(0, doc.length - action.deleteN)) + action.text;
  }

  /* ---------------- 罗马字模式 ---------------- */
  var SEQ_CHARS = '.,<>';

  function isSeqChar(ch) {
    return (/[a-zA-Z]/.test(ch)) || SEQ_CHARS.indexOf(ch) !== -1;
  }

  var KEY_TEXT = { space: ' ' };

  function keyText(key) {
    if (key.length === 1) return key;
    return KEY_TEXT[key] !== undefined ? KEY_TEXT[key] : null;
  }

  function Converter(engine) {
    this.engine = engine;
    this.buffer = '';
  }

  Converter.prototype.feed = function (key) {
    if (key === 'backspace') {
      this.pop();
      return null;
    }
    if (key.length === 1 && isSeqChar(key)) {
      if (this.pendingBlockedBy(key)) return this.flushThenStart(key);
      this.buffer += key;
      var kind = this.engine.classify(this.buffer);
      if (kind === EXACT_NOW) return this.convert();
      if (kind === NONE) {
        var keep = this.engine.longestPrefixSuffixLen(this.buffer);
        this.buffer = keep ? this.buffer.slice(-keep) : '';
      }
      return null;
    }
    return this.flushKey(key);
  };

  Converter.prototype.pendingBlockedBy = function (key) {
    if (!this.buffer) return false;
    var kind = this.engine.classify(this.buffer);
    if (kind !== EXACT_NOW && kind !== EXACT_PENDING) return false;
    return this.engine.classify(this.buffer + key) === NONE;
  };

  Converter.prototype.flushThenStart = function (key) {
    var raw = this.buffer;
    this.buffer = '';
    var result = this.engine.resultFor(raw);
    this.buffer = this.engine.classify(key) !== NONE ? key : '';
    return new Action(raw.length + 1, result + key);
  };

  Converter.prototype.convert = function () {
    var raw = this.buffer;
    this.buffer = '';
    return new Action(raw.length, this.engine.resultFor(raw));
  };

  Converter.prototype.convertWith = function (key) {
    var raw = this.buffer;
    this.buffer = '';
    if (!raw) return null;
    var kind = this.engine.classify(raw);
    if (kind !== EXACT_NOW && kind !== EXACT_PENDING) return null;
    var text = keyText(key);
    if (text === null) return null;
    return new Action(raw.length + 1, this.engine.resultFor(raw) + text);
  };

  Converter.prototype.flushKey = function (key) {
    return this.buffer ? this.convertWith(key) : null;
  };

  Converter.prototype.pop = function () {
    if (this.buffer) this.buffer = this.buffer.slice(0, -1);
  };

  Converter.prototype.reset = function () { this.buffer = ''; };

  /* ---------------- 天城文模式 ---------------- */
  var WORD_CONTROLS = ['_', '\\', "'", '\u2019'];

  function DevaConverter(engine) {
    this.engine = engine;
    this.buffer = '';
    this.word = '';
    this.doc = '';
    this.lastDanda = false;
  }

  DevaConverter.prototype.feed = function (key) {
    var lastDanda = this.lastDanda;
    this.lastDanda = false;

    if (key === 'backspace') return this.backspace();
    if (key === '|') return this.danda(lastDanda);
    if (key.length === 1 && DEV.DIGITS[key] !== undefined) return this.digit(key);
    if (WORD_CONTROLS.indexOf(key) !== -1) {
      this.absorbBuffer();
      this.word += key;
      return this.sync(key);
    }
    if (key.length === 1 && isSeqChar(key)) return this.sequence(key);
    return this.terminate(key);
  };

  DevaConverter.prototype.reset = function () {
    this.buffer = '';
    this.word = '';
    this.doc = '';
    this.lastDanda = false;
  };

  DevaConverter.prototype.sync = function (key) {
    var target = DEV.render(this.word, false) + this.buffer;
    var old = this.doc + key;
    this.doc = target;
    return diffAction(old, target);
  };

  DevaConverter.prototype.absorbBuffer = function () {
    if (!this.buffer) return;
    var kind = this.engine.classify(this.buffer);
    if (kind === EXACT_NOW || kind === EXACT_PENDING) {
      this.word += this.engine.resultFor(this.buffer);
    } else {
      this.word += this.buffer;
    }
    this.buffer = '';
  };

  DevaConverter.prototype.sequence = function (key) {
    if (this.buffer) {
      var prev = this.engine.classify(this.buffer);
      if ((prev === EXACT_NOW || prev === EXACT_PENDING)
          && this.engine.classify(this.buffer + key) === NONE) {
        this.word += this.engine.resultFor(this.buffer);
        this.buffer = '';
      }
    }
    this.buffer += key;
    var kind = this.engine.classify(this.buffer);
    if (kind === EXACT_NOW) {
      this.word += this.engine.resultFor(this.buffer);
      this.buffer = '';
    } else if (kind === NONE) {
      var keep = this.engine.longestPrefixSuffixLen(this.buffer);
      if (keep) {
        this.word += this.buffer.slice(0, -keep);
        this.buffer = this.buffer.slice(-keep);
      } else {
        this.word += this.buffer;
        this.buffer = '';
      }
    }
    return this.sync(key);
  };

  DevaConverter.prototype.terminate = function (key) {
    var text;
    if (key.length === 1) text = key;
    else text = KEY_TEXT[key] !== undefined ? KEY_TEXT[key] : null;
    if (text === null) {
      this.reset();
      return null;
    }
    this.absorbBuffer();
    var old = this.doc + text;
    var target = DEV.render(this.word, true) + text;
    this.reset();
    return diffAction(old, target);
  };

  DevaConverter.prototype.digit = function (key) {
    this.absorbBuffer();
    var old = this.doc + key;
    var target = DEV.render(this.word, true) + DEV.DIGITS[key];
    this.reset();
    return diffAction(old, target);
  };

  DevaConverter.prototype.danda = function (lastDanda) {
    if (lastDanda) {
      this.reset();
      this.lastDanda = true;
      return new Action(2, DEV.DOUBLE_DANDA);
    }
    this.absorbBuffer();
    var old = this.doc + '|';
    var target = DEV.render(this.word, true) + DEV.DANDA;
    this.reset();
    this.lastDanda = true;
    return diffAction(old, target);
  };

  DevaConverter.prototype.backspace = function () {
    if (this.buffer) {
      this.buffer = this.buffer.slice(0, -1);
      this.doc = this.doc ? this.doc.slice(0, -1) : '';
      return null;
    }
    if (!this.word) return null;
    this.word = this.word.slice(0, Math.max(0, this.word.length - DEV.popCharLen(this.word)));
    var target = DEV.render(this.word, false);
    var old = this.doc ? this.doc.slice(0, -1) : '';
    this.doc = target;
    return diffAction(old, target);
  };

  /* ---------------- 规则存储（localStorage） ---------------- */
  var STORAGE_KEY = 'setu.web.rules.v1';

  function loadRules() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(function (r) {
            return r && typeof r.seq === 'string' && typeof r.result === 'string';
          });
        }
      }
    } catch (e) { /* 隐私模式 / 配额：退回默认规则 */ }
    var defaults = (root.SetuRules && root.SetuRules.DEFAULT_RULES) || [];
    return defaults.map(function (r) { return { seq: r.seq, result: r.result }; });
  }

  function saveRules(list) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
    } catch (e) { /* 忽略：仅本次会话生效 */ }
  }

  function resetRules() {
    try {
      if (root.localStorage) root.localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* 忽略 */ }
    var defaults = (root.SetuRules && root.SetuRules.DEFAULT_RULES) || [];
    return defaults.map(function (r) { return { seq: r.seq, result: r.result }; });
  }

  /** 计算每条规则的显示状态（与桌面规则编辑器一致）。 */
  function annotate(list) {
    var seen = new Map();
    var out = list.map(function (r, i) {
      var key = String(r.seq).toLowerCase();
      var row = { seq: r.seq, result: r.result, index: i, label: i + 1 };
      if (seen.has(key)) {
        var first = seen.get(key);
        row.effective = false;
        row.duplicateOf = first.label;
        row.duplicateSame = first.result === r.result;
      } else {
        row.effective = true;
        row.duplicateOf = 0;
        row.duplicateSame = false;
        seen.set(key, row);
      }
      return row;
    });
    var keys = Array.from(seen.keys());
    out.forEach(function (row) {
      var key = String(row.seq).toLowerCase();
      row.pending = keys.some(function (k) {
        return k.length > key.length && k.startsWith(key);
      });
    });
    return out;
  }

  root.SetuEngine = {
    NONE: NONE, PREFIX: PREFIX, EXACT_NOW: EXACT_NOW, EXACT_PENDING: EXACT_PENDING,
    RuleEngine: RuleEngine, Action: Action, applyAction: applyAction,
    diffAction: diffAction, Converter: Converter, DevaConverter: DevaConverter,
    loadRules: loadRules, saveRules: saveRules, resetRules: resetRules,
    annotate: annotate, STORAGE_KEY: STORAGE_KEY
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = root.SetuEngine;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
