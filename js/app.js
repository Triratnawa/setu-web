/* 梵桥 Setu —— 页面逻辑：试打框、优点列表、键位表、规则编辑、中英切换。 */
(function () {
  'use strict';

  var I = window.SetuI18n;
  var DEV = window.SetuDevanagari;
  var ENG = window.SetuEngine;
  var REV = window.SetuReverse;

  var LETTERS = ['ā', 'ī', 'ū', 'ṛ', 'ṝ', 'ḷ', 'ḹ', 'ṃ', 'ḥ', 'ṅ', 'ñ', 'ṭ',
                 'ḍ', 'ṇ', 'ś', 'ṣ', 'm̐'];
  var SAMPLES = ['sample.1', 'sample.2', 'sample.3', 'sample.4', 'sample.5', 'sample.6'];
  /* 预留页面地址：留空表示“尚未提供”，点击会给出提示。
   * 以后把真实地址填进来（例如 './download.html'、'README.md'、'ai-log.html'），
   * 页面上所有带 data-page 的链接会自动生效，无需改动 HTML。 */
  var PAGES = {
    download: 'https://github.com/Triratnawa/setu/releases/latest',
    readme: 'readme.html',      // README 页（目标用户 / 用法 / AI 工具 / 用户反馈）
    log: 'ai-log.html'          // AI 协作日志（已提供）
  };

  var ADV_COUNT = 8;                     // 与 README「主要特性」一致
  /* 带「桌面版」标签的条目一律排在最后：7 = 写进任何程序，8 = 桌面版体量与离线 */
  var DESKTOP_ONLY = [7, 8];

  window.SetuPages = PAGES;             // 可在页面里内联覆盖：SetuPages.download = '...'

  var state = {
    mode: 'roman',
    convertDir: 'auto',
    composing: false,          // 输入法组字中（含组字结束后的短暂保护期）
    composingTimer: null,
    rules: ENG.loadRules(),
    engine: null,
    romanConv: null,
    devaConv: null,
    caret: null
  };

  var el = {};

  /* ---------------- 初始化 ---------------- */
  function init() {
    cache();
    I.setLang(I.detect());
    bindStaticHandlers();
    rebuildEngine();
    applyI18n();
    buildSamples();
    buildLetters();
    updateModeButtons();
    refreshDerived();
    /* 打开页面时保持顶部：不自动聚焦试打框（聚焦会把页面滚到那儿） */
    try {
      if (window.history && 'scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      window.scrollTo(0, 0);
    } catch (e) { /* ignore */ }
  }

  function cache() {
    el.typebox = document.getElementById('typebox');
    el.buffer = document.getElementById('buffer');
    el.samples = document.getElementById('samples');
    el.letters = document.getElementById('letters');
    el.advGrid = document.getElementById('adv-grid');
    el.keyBody = document.querySelector('#key-table tbody');
    el.ruleBody = document.querySelector('#rule-table tbody');
    el.ruleCount = document.getElementById('rule-count');
    el.ruleErr = document.getElementById('rule-err');
    el.addForm = document.getElementById('add-form');
    el.newSeq = document.getElementById('new-seq');
    el.newResult = document.getElementById('new-result');
    el.convertBox = document.getElementById('convertbox');
    el.convertStyle = document.getElementById('convert-style');
    el.toast = document.getElementById('toast');
  }

  function bindStaticHandlers() {
    document.querySelectorAll('.lang-switch button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        I.setLang(btn.dataset.lang);
        applyI18n();
        buildSamples();
        updateModeButtons();
        refreshDerived();
      });
    });

    document.querySelectorAll('.seg button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.dataset.mode;
        resetConvs();
        updateModeButtons();
        el.typebox.focus();
      });
    });

    bindPageLinks();

    el.typebox.addEventListener('keydown', onKeyDown);
    el.typebox.addEventListener('paste', onPaste);
    /* 输入法组字：组字期间以及刚结束的一小段时间里都不做转换，
       避免组字首键（keyCode 229）或 compositionend 紧跟的按键被当成普通字母。 */
    el.typebox.addEventListener('compositionstart', function () {
      state.composing = true;
      if (state.composingTimer) {
        window.clearTimeout(state.composingTimer);
        state.composingTimer = null;
      }
      resetConvs();
    });
    el.typebox.addEventListener('compositionend', function () {
      resetConvs();
      if (state.composingTimer) window.clearTimeout(state.composingTimer);
      state.composingTimer = window.setTimeout(function () {
        state.composing = false;
        state.composingTimer = null;
      }, 50);
    });
    el.typebox.addEventListener('input', function () {
      /* 输入法组字 / 拖放等非键盘改动：状态可能不同步，直接复位 */
      resetConvs();
    });
    /* 鼠标点选或方向键移动光标后，待定序列就不再成立 */
    ['click', 'select', 'mouseup'].forEach(function (ev) {
      el.typebox.addEventListener(ev, resetIfCaretMoved);
    });
    el.typebox.addEventListener('keyup', function (e) {
      var nav = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
                 'Home', 'End', 'PageUp', 'PageDown'];
      if (nav.indexOf(e.key) !== -1) resetIfCaretMoved();
    });

    document.getElementById('btn-clear').addEventListener('click', function () {
      setDoc('', 0);
      resetConvs();
      el.typebox.focus();
    });

    document.getElementById('btn-copy').addEventListener('click', function () {
      var text = el.typebox.value;
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          toast(I.t('try.copied'));
        }, function () { legacyCopy(text); });
      } else {
        legacyCopy(text);
      }
    });

    /* 换写法 */
    document.querySelectorAll('.convert-dirs button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.convertDir = btn.dataset.dir;
        document.querySelectorAll('.convert-dirs button').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.dataset.dir === state.convertDir));
        });
      });
    });
    document.getElementById('btn-convert').addEventListener('click', runConvert);
    document.getElementById('btn-convert-clear').addEventListener('click', function () {
      el.convertBox.value = '';
      el.convertBox.focus();
    });
    document.getElementById('btn-convert-sample').addEventListener('click', function () {
      el.convertBox.value = I.t('convert.sampleText');
      el.convertBox.focus();
    });

    document.getElementById('btn-add').addEventListener('click', function () {
      el.addForm.classList.toggle('open');
      el.ruleErr.textContent = '';
      if (el.addForm.classList.contains('open')) el.newSeq.focus();
    });
    document.getElementById('btn-cancel').addEventListener('click', function () {
      el.addForm.classList.remove('open');
      el.ruleErr.textContent = '';
      clearForm();
    });
    document.getElementById('btn-save').addEventListener('click', onAddRule);
    el.newSeq.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); el.newResult.focus(); }
    });
    el.newResult.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); onAddRule(); }
    });

    document.getElementById('btn-reset').addEventListener('click', function () {
      if (!window.confirm(I.t('rules.resetConfirm'))) return;
      state.rules = ENG.resetRules();
      rebuildEngine();
      refreshDerived();
      toast(I.t('rules.reset.done'));
    });
  }

  /* ---------- 预留页面链接 ---------- */
  function bindPageLinks() {
    document.querySelectorAll('[data-page]').forEach(function (link) {
      var url = PAGES[link.dataset.page];
      if (url) {
        link.setAttribute('href', url);
        link.removeAttribute('data-page-pending');
      } else {
        link.setAttribute('data-page-pending', '1');
        link.setAttribute('title', I.t('link.soon'));
      }
    });
  }

  function onPageLinkClick(e) {
    var node = e.target;
    while (node && node !== document) {
      if (node.dataset && node.dataset.page) break;
      node = node.parentNode;
    }
    if (!node || !node.dataset || !node.dataset.page) return;
    var url = PAGES[node.dataset.page];
    if (url) return;                     // 已有地址：交给浏览器正常打开
    e.preventDefault();
    toast(I.t('link.soon'));
  }

  /* ---------- 换写法（天城文 ↔ 罗马字） ---------- */
  function convertDirection(text) {
    if (state.convertDir === 'toDeva') return 'toDeva';
    if (state.convertDir === 'toRoman') return 'toRoman';
    var deva = REV.countDevanagari(text);
    var latin = REV.countLatin(text);
    if (deva === 0 && latin === 0) return 'toDeva';
    return deva >= latin ? 'toRoman' : 'toDeva';
  }

  function runConvert() {
    var text = el.convertBox.value;
    if (!text.trim()) {
      toast(I.t('convert.empty'));
      el.convertBox.focus();
      return;
    }
    var dir = convertDirection(text);
    var out = dir === 'toRoman' ? REV.toIast(text, el.convertStyle.value)
                                : DEV.toDevanagariText(text);
    if (out === text) {
      toast(I.t('convert.same'));
      return;
    }
    el.convertBox.value = out;
    try { el.convertBox.setSelectionRange(out.length, out.length); }
    catch (e) { /* ignore */ }
    toast(I.t('convert.done'));
  }

  function legacyCopy(text) {
    var holder = document.createElement('textarea');
    holder.value = text;
    document.body.appendChild(holder);
    holder.select();
    try { document.execCommand('copy'); toast(I.t('try.copied')); } catch (e) { /* ignore */ }
    document.body.removeChild(holder);
    el.typebox.focus();
  }

  /* ---------------- 试打：光标与选区 ---------------- */
  function activeConv() {
    return state.mode === 'deva' ? state.devaConv : state.romanConv;
  }

  function resetConvs() {
    state.romanConv.reset();
    state.devaConv.reset();
    updateBuffer();
  }

  function resetIfCaretMoved() {
    if (el.typebox.selectionStart !== state.caret) {
      resetConvs();
      state.caret = el.typebox.selectionStart;
    }
  }

  function setDoc(doc, caret) {
    el.typebox.value = doc;
    var pos = (caret === undefined || caret === null) ? doc.length : caret;
    try {
      el.typebox.setSelectionRange(pos, pos);
      el.typebox.scrollTop = el.typebox.scrollHeight;
    } catch (e) { /* ignore */ }
    state.caret = pos;
  }

  /** 有选区时先像普通文本框一样把选区删掉；返回是否删过。 */
  function deleteSelection() {
    var ta = el.typebox;
    var start = ta.selectionStart;
    var end = ta.selectionEnd;
    if (start === end) return false;
    var doc = ta.value;
    resetConvs();
    setDoc(doc.slice(0, start) + doc.slice(end), start);
    return true;
  }

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;      // 保留复制 / 粘贴 / 撤销
    /* 输入法组字：isComposing 在组字首键上并不可靠（Chrome/Edge 首键 keyCode 为 229），
       再叠加 composition 标志位与短暂保护期，任何情况下都让浏览器自己处理这些按键。 */
    if (e.isComposing || e.keyCode === 229 || state.composing) return;

    var key = null;
    var raw = null;
    if (e.key === 'Backspace') {
      key = 'backspace';
    } else if (e.key === 'Delete') {
      key = 'delete-forward';
    } else if (e.key === 'Enter') {
      key = '\n';
      raw = '\n';
    } else if (e.key === ' ' || e.key === 'Spacebar') {
      key = 'space';
      raw = ' ';
    } else if (e.key.length === 1) {
      key = e.key;
      raw = e.key;
    } else {
      return;                                            // 方向键 / Tab 等交给浏览器
    }

    var hasSelection = el.typebox.selectionStart !== el.typebox.selectionEnd;
    if (key === 'delete-forward') {
      if (!hasSelection) return;                         // 无选区时交给浏览器原生删除
      e.preventDefault();
      deleteSelection();
      return;
    }
    e.preventDefault();
    if (hasSelection) deleteSelection();                 // 键入 / 退格都替换选区
    typeKey(key, raw);
  }

  function typeKey(key, raw) {
    var ta = el.typebox;
    var doc = ta.value;
    var caret = ta.selectionStart;

    /* 1) 目标程序先收到按键本身（在光标处） */
    if (key === 'backspace') {
      if (caret > 0) {
        doc = doc.slice(0, caret - 1) + doc.slice(caret);
        caret -= 1;
      }
    } else if (raw !== null && raw !== undefined) {
      doc = doc.slice(0, caret) + raw + doc.slice(caret);
      caret += raw.length;
    }

    /* 2) 转换器给出“回删 + 输出”动作，作用在光标之前 */
    var action = activeConv().feed(key);
    if (action) {
      var start = Math.max(0, caret - action.deleteN);
      doc = doc.slice(0, start) + action.text + doc.slice(caret);
      caret = start + action.text.length;
    }
    setDoc(doc, caret);
    updateBuffer();
  }

  function onPaste(e) {
    var clip = e.clipboardData || window.clipboardData;
    if (!clip) return;
    var text = clip.getData('text');
    if (!text) return;
    e.preventDefault();
    var converted = state.mode === 'deva' ? DEV.toDevanagariText(text) : text;
    var ta = el.typebox;
    var start = ta.selectionStart;
    var end = ta.selectionEnd;
    var doc = ta.value;
    var next = doc.slice(0, start) + converted + doc.slice(end);
    resetConvs();
    setDoc(next, start + converted.length);
  }

  function updateBuffer() {
    var conv = activeConv();
    var pending = conv.buffer || '';
    el.buffer.textContent = pending || I.t('try.none');
  }

  function updateModeButtons() {
    document.querySelectorAll('.seg button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.mode));
    });
  }

  function buildSamples() {
    el.samples.innerHTML = '';
    var label = document.createElement('span');
    label.className = 'tip';
    label.textContent = I.t('try.samples') + '：';
    el.samples.appendChild(label);
    SAMPLES.forEach(function (key) {
      var text = I.t(key);
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = text;
      chip.addEventListener('click', function () {
        resetConvs();
        setDoc(el.typebox.value, el.typebox.value.length);
        Array.from(text).forEach(function (ch) {
          typeKey(ch === ' ' ? 'space' : ch, ch === ' ' ? ' ' : ch);
        });
        el.typebox.focus();
      });
      el.samples.appendChild(chip);
    });
  }

  function buildLetters() {
    el.letters.innerHTML = '';
    LETTERS.forEach(function (ch) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = ch;
      btn.addEventListener('click', function () {
        var input = el.newResult;
        var start = input.selectionStart === null ? input.value.length : input.selectionStart;
        var end = input.selectionEnd === null ? start : input.selectionEnd;
        var value = input.value;
        input.value = value.slice(0, start) + ch + value.slice(end);
        input.focus();
        try { input.setSelectionRange(start + ch.length, start + ch.length); }
        catch (e) { /* ignore */ }
      });
      el.letters.appendChild(btn);
    });
  }

  /* ---------------- 优点列表 ---------------- */
  function renderAdvantages() {
    if (!el.advGrid) return;
    el.advGrid.innerHTML = '';
    for (var i = 1; i <= ADV_COUNT; i++) {
      var card = document.createElement('article');
      card.className = 'adv-card';

      var h = document.createElement('h3');
      var num = document.createElement('span');
      num.className = 'adv-num';
      num.textContent = (i < 10 ? '0' : '') + i;
      h.appendChild(num);
      h.appendChild(document.createTextNode(I.t('adv.' + i + '.title')));
      if (DESKTOP_ONLY.indexOf(i) !== -1) {
        var tag = document.createElement('span');
        tag.className = 'adv-tag';
        tag.textContent = I.t('adv.tag');
        h.appendChild(tag);
      }
      card.appendChild(h);

      var body = document.createElement('p');
      body.textContent = I.t('adv.' + i + '.body');
      card.appendChild(body);
      el.advGrid.appendChild(card);
    }
  }

  /* ---------------- 键位表 ---------------- */
  function statusOf(row) {
    if (row.effective) {
      if (row.pending) return { cls: 'pending', text: I.t('status.effective') + ' · ' + I.t('status.pending') };
      return { cls: 'effective', text: I.t('status.effective') };
    }
    if (row.duplicateSame) return { cls: 'duplicate', text: I.t('status.duplicate') };
    return { cls: 'overridden', text: I.t('status.overridden') + ' #' + row.duplicateOf };
  }

  function renderKeyTable() {
    var rows = ENG.annotate(state.rules);
    el.keyBody.innerHTML = '';
    rows.forEach(function (row) {
      var tr = document.createElement('tr');

      var td1 = document.createElement('td');
      td1.className = 'seq';
      td1.textContent = row.seq;

      var td2 = document.createElement('td');
      td2.className = 'result';
      td2.textContent = row.result;

      var td3 = document.createElement('td');
      td3.className = 'deva';
      td3.textContent = DEV.render(row.result, true);

      var td4 = document.createElement('td');
      var st = statusOf(row);
      var badge = document.createElement('span');
      badge.className = 'status ' + st.cls;
      badge.textContent = st.text;
      td4.appendChild(badge);

      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
      el.keyBody.appendChild(tr);
    });
  }

  /* ---------------- 规则编辑 ---------------- */
  function rebuildEngine() {
    state.engine = new ENG.RuleEngine(state.rules);
    state.romanConv = new ENG.Converter(state.engine);
    state.devaConv = new ENG.DevaConverter(state.engine);
    updateBuffer();
  }

  function persist() {
    ENG.saveRules(state.rules);
  }

  function renderRuleTable() {
    var rows = ENG.annotate(state.rules);
    el.ruleBody.innerHTML = '';
    rows.forEach(function (row, index) {
      var tr = document.createElement('tr');

      var tdSeq = document.createElement('td');
      var inSeq = document.createElement('input');
      inSeq.className = 'cell-input';
      inSeq.value = row.seq;
      inSeq.maxLength = 8;
      inSeq.spellcheck = false;
      inSeq.setAttribute('aria-label', I.t('rules.col.seq'));
      inSeq.addEventListener('change', function () { editRule(index, inSeq.value, null); });
      tdSeq.appendChild(inSeq);

      var tdRes = document.createElement('td');
      var inRes = document.createElement('input');
      inRes.className = 'cell-input latin';
      inRes.value = row.result;
      inRes.spellcheck = false;
      inRes.setAttribute('aria-label', I.t('rules.col.result'));
      inRes.addEventListener('change', function () { editRule(index, null, inRes.value); });
      tdRes.appendChild(inRes);

      var tdDeva = document.createElement('td');
      tdDeva.className = 'deva';
      tdDeva.textContent = DEV.render(row.result, true);

      var tdStatus = document.createElement('td');
      var st = statusOf(row);
      var badge = document.createElement('span');
      badge.className = 'status ' + st.cls;
      badge.textContent = st.text;
      tdStatus.appendChild(badge);

      var tdDel = document.createElement('td');
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'row-del';
      del.textContent = I.t('rules.delete');
      del.addEventListener('click', function () { deleteRule(index); });
      tdDel.appendChild(del);

      tr.appendChild(tdSeq); tr.appendChild(tdRes); tr.appendChild(tdDeva);
      tr.appendChild(tdStatus); tr.appendChild(tdDel);
      el.ruleBody.appendChild(tr);
    });
    el.ruleCount.textContent = I.t('rules.count', { n: state.rules.length });
  }

  function refreshDerived() {
    renderKeyTable();
    renderRuleTable();
    updateBuffer();
  }

  function validateRule(seq, result, ignoreIndex) {
    if (!/^[A-Za-z.,<>]{1,8}$/.test(seq)) return 'rules.err.seq';
    if (!result || /[\s\u3000]/.test(result) || /[【】]/.test(result)) return 'rules.err.result';
    var key = seq.toLowerCase();
    for (var i = 0; i < state.rules.length; i++) {
      if (i === ignoreIndex) continue;
      if (String(state.rules[i].seq).toLowerCase() === key) return 'rules.err.dup';
    }
    return null;
  }

  function editRule(index, seq, result) {
    var row = state.rules[index];
    var nextSeq = seq === null ? row.seq : String(seq).trim();
    var nextResult = result === null ? row.result : String(result).trim();
    if (nextSeq === row.seq && nextResult === row.result) return;
    var err = validateRule(nextSeq, nextResult, index);
    if (err) {
      el.ruleErr.textContent = I.t(err);
      renderRuleTable();
      return;
    }
    el.ruleErr.textContent = '';
    state.rules[index] = { seq: nextSeq, result: nextResult };
    persist();
    rebuildEngine();
    refreshDerived();
  }

  function deleteRule(index) {
    state.rules.splice(index, 1);
    persist();
    rebuildEngine();
    refreshDerived();
    toast(I.t('rules.deleted'));
  }

  function onAddRule() {
    var seq = el.newSeq.value.trim();
    var result = el.newResult.value.trim();
    var err = validateRule(seq, result, -1);
    if (err) {
      el.ruleErr.textContent = I.t(err);
      return;
    }
    el.ruleErr.textContent = '';
    state.rules.push({ seq: seq, result: result });
    persist();
    rebuildEngine();
    refreshDerived();
    clearForm();
    el.addForm.classList.remove('open');
    toast(I.t('rules.added') + '：' + seq + ' → ' + result);
  }

  function clearForm() {
    el.newSeq.value = '';
    el.newResult.value = '';
  }

  /* ---------------- 文案应用 ---------------- */
  function formatHtml(text) {
    var out = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    /* 只放行少数几个无属性的行内标签（署名块要用 <strong>/<br>），其余一律转义 */
    out = out.replace(/&lt;(\/?)(strong|b|em|i|br)&gt;/gi, '<$1$2>');
    out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return out;
  }

  function applyI18n() {
    document.documentElement.lang = I.lang() === 'en' ? 'en' : 'zh';
    document.title = I.t('doc.title');
    document.querySelectorAll('[data-i18n]').forEach(function (node) {
      node.textContent = I.t(node.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (node) {
      node.innerHTML = formatHtml(I.t(node.dataset.i18nHtml));
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (node) {
      node.placeholder = I.t(node.dataset.i18nPh);
    });
    document.querySelectorAll('.lang-switch button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === I.lang()));
    });
    renderAdvantages();
    bindPageLinks();
    updateBuffer();
  }

  var toastTimer = null;
  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove('show');
    }, 1800);
  }

  document.addEventListener('click', onPageLinkClick);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
