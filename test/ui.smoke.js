/* 无浏览器冒烟测试：用极简 DOM 桩加载 app.js，验证试打与规则编辑的接线。
 *
 * 运行：node web/test/ui.smoke.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const here = __dirname;

/* ---------------- 极简 DOM 桩 ---------------- */
function makeEl(id) {
  const listeners = {};
  const node = {
    id: id || '',
    textContent: '',
    innerHTML: '',
    placeholder: '',
    title: '',
    style: {},
    dataset: {},
    attributes: {},
    children: [],
    scrollHeight: 0,
    scrollTop: 0,
    selectionStart: 0,
    selectionEnd: 0,
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      toggle(c, force) {
        const on = force === undefined ? !this._set.has(c) : force;
        if (on) this._set.add(c); else this._set.delete(c);
        return on;
      },
      contains(c) { return this._set.has(c); }
    },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    dispatch(type, event) { (listeners[type] || []).forEach(fn => fn(event)); },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k]; },
    removeAttribute(k) { delete this.attributes[k]; },
    appendChild(child) { this.children.push(child); return child; },
    focusCount: 0,
    focus() { this.focusCount += 1; }, blur() {}, select() {},
    setSelectionRange(start, end) {
      this.selectionStart = start;
      this.selectionEnd = end === undefined ? start : end;
    },
    remove() {},
    querySelector() { return null; },
    querySelectorAll() { return []; }
  };
  // 与真实 textarea 一致：给 value 赋值会把光标移到末尾
  let _value = '';
  Object.defineProperty(node, 'value', {
    get() { return _value; },
    set(v) {
      _value = String(v);
      node.selectionStart = _value.length;
      node.selectionEnd = _value.length;
    }
  });
  return node;
}

const ids = ['typebox', 'buffer', 'samples', 'letters', 'rule-count', 'rule-err',
  'add-form', 'new-seq', 'new-result', 'toast', 'btn-add', 'btn-cancel',
  'btn-save', 'btn-reset', 'btn-clear', 'btn-copy', 'lang-zh', 'lang-en',
  'mode-roman', 'mode-deva'];
const els = {};
ids.forEach(id => { els[id] = makeEl(id); });

const modeButtons = [makeEl('mode-roman'), makeEl('mode-deva')];
modeButtons[0].dataset.mode = 'roman';
modeButtons[1].dataset.mode = 'deva';
const langButtons = [makeEl('lang-zh'), makeEl('lang-en')];
langButtons[0].dataset.lang = 'zh';
langButtons[1].dataset.lang = 'en';

const pageLinks = ['download', 'readme', 'log'].map(key => {
  const link = makeEl('link-' + key);
  link.dataset.page = key;
  link.parentNode = null;
  return link;
});

const convertButtons = ['auto', 'toDeva', 'toRoman'].map(dir => {
  const btn = makeEl('cdir-' + dir);
  btn.dataset.dir = dir;
  return btn;
});

const keyTbody = makeEl('key-tbody');
const ruleTbody = makeEl('rule-tbody');

const documentStub = {
  readyState: 'complete',
  title: '',
  documentElement: { lang: 'zh' },
  getElementById(id) {
    if (!els[id]) els[id] = makeEl(id);
    return els[id];
  },
  querySelector(sel) {
    if (sel === '#key-table tbody') return keyTbody;
    if (sel === '#rule-table tbody') return ruleTbody;
    return makeEl('sel:' + sel);
  },
  querySelectorAll(sel) {
    if (sel === '.seg button') return modeButtons;
    if (sel === '.lang-switch button') return langButtons;
    if (sel === '.convert-dirs button') return convertButtons;
    if (sel === '[data-page]') return pageLinks;
    return [];
  },
  createElement() { return makeEl('created'); },
  createTextNode(text) { return { nodeType: 3, textContent: String(text) }; },
  _listeners: {},
  addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); },
  dispatch(type, event) { (this._listeners[type] || []).forEach(fn => fn(event)); },
  removeEventListener() {},
  body: { appendChild() {}, removeChild() {} },
  execCommand() { return true; },
  exec() {}
};

global.window = global;
global.document = documentStub;
Object.defineProperty(global, 'navigator', {
  value: { language: 'zh-CN' }, configurable: true, writable: true
});
try { delete global.localStorage; } catch (e) { /* ignore */ }
global.localStorage = {
  _data: {},
  getItem(k) { return Object.prototype.hasOwnProperty.call(this._data, k) ? this._data[k] : null; },
  setItem(k, v) { this._data[k] = String(v); },
  removeItem(k) { delete this._data[k]; }
};
global.confirm = () => true;

require(path.join(here, '..', 'js', 'rules-data.js'));
require(path.join(here, '..', 'js', 'devanagari.js'));
require(path.join(here, '..', 'js', 'engine.js'));
require(path.join(here, '..', 'js', 'reverse.js'));
require(path.join(here, '..', 'js', 'i18n.js'));
require(path.join(here, '..', 'js', 'app.js'));

/* ---------------- 断言 ---------------- */
let failed = 0;
let total = 0;

function check(name, ok, extra) {
  total += 1;
  if (!ok) { failed += 1; console.log(`[FAIL] ${name}${extra ? '  ' + extra : ''}`); }
}

function press(key) {
  const map = { ' ': 'space' };
  const event = {
    key: key === 'space' ? ' ' : key,
    ctrlKey: false, metaKey: false, altKey: false, isComposing: false,
    preventDefault() {}
  };
  els.typebox.dispatch('keydown', event);
}

function type(text) {
  for (const ch of text) press(ch === ' ' ? 'space' : ch);
}

const box = els.typebox;
check('打开页面时不自动聚焦试打框（避免跳转到试打区）', box.focusCount === 0, box.focusCount);

// 主要特性：只有无法在网页复现的一项带「桌面版」标签
const cards = els['adv-grid'].children;
const tagged = cards.filter(card => {
  const head = card.children && card.children[0];
  return head && head.children &&
    head.children.some(child => child.className === 'adv-tag');
});
check('主要特性共 8 张卡片', cards.length === 8, cards.length);
check('带「桌面版」标签的卡片有 2 张', tagged.length === 2, tagged.length);
check('带标签的卡片排在最后两位',
  cards.length === 8 && tagged[0] === cards[6] && tagged[1] === cards[7],
  cards.indexOf(tagged[0]) + '/' + cards.indexOf(tagged[1]));
els['convert-style'].value = 'iast';

// 1) 默认罗马字模式
type('k.sa ');
check('罗马字模式 k.sa → kṣa', box.value === 'kṣa ', JSON.stringify(box.value));

type('j,,naana ');
check('罗马字模式 j,,naana → jñāna',
  box.value === 'kṣa jñāna ', JSON.stringify(box.value));

// 2) 切到天城文
modeButtons[1].dispatch('click', {});
box.value = '';
type('k.sa ');
check('天城文模式 k.sa → क्ष',
  box.value === 'क्ष ', JSON.stringify(box.value));

box.value = '';
type('j,,naana ');
check('天城文模式 j,,naana → ज्ञान',
  box.value === 'ज्ञान ', JSON.stringify(box.value));

box.value = '';
type('raama ');
check('天城文模式 raama → राम', box.value === 'राम ', JSON.stringify(box.value));

box.value = '';
type('o.m ');
check('天城文模式 o.m → ॐ', box.value === 'ॐ ', JSON.stringify(box.value));

box.value = '';
type('tapa,hphalam ');
check('天城文模式吠陀符号 → तपᳶफलम्',
  box.value === 'तपᳶफलम् ', JSON.stringify(box.value));

// 3) 智能回删
box.value = '';
type('kaa');
press('Backspace');
press('Backspace');
press('Backspace');
check('天城文模式回删清空', box.value === '', JSON.stringify(box.value));

// 4) 缓冲提示
box.value = '';
type('.r');
check('待定序列写入缓冲', els.buffer.textContent === '.r',
  JSON.stringify(els.buffer.textContent));

// 5) 规则编辑：新增一条并验证立即生效
els['new-seq'].value = 'zm';
els['new-result'].value = 'ẑ';
els['btn-save'].dispatch('click', {});
check('新增规则后规则表重建', ruleTbody.children.length > 0);
box.value = '';
modeButtons[0].dispatch('click', {});
type('zm ');
check('新增规则在罗马字模式立即生效', box.value === 'ẑ ',
  JSON.stringify(box.value));

// 6) 重置为默认规则
els['btn-reset'].dispatch('click', {});
box.value = '';
type('zm ');
check('重置后新增规则失效（zm 不再转换）', box.value === 'zm ',
  JSON.stringify(box.value));

// 7) 语言切换
langButtons[1].dispatch('click', {});
check('切换英文后 documentElement.lang = en',
  documentStub.documentElement.lang === 'en', documentStub.documentElement.lang);
check('英文标题已应用', /Sanskrit/.test(documentStub.title), documentStub.title);
langButtons[0].dispatch('click', {});

// 8) 清空按钮
els['btn-clear'].dispatch('click', {});
check('清空按钮生效', box.value === '');

// 9) 选区删除：选中后按 Backspace 应当真的删掉（曾经无效）
modeButtons[0].dispatch('click', {});           // 回到罗马字模式
box.value = '';
type('raama');
check('准备：raama 已转换', box.value === 'rāma', JSON.stringify(box.value));
box.selectionStart = 0;
box.selectionEnd = box.value.length;
press('Backspace');
check('选中全部后按 Backspace 清空', box.value === '', JSON.stringify(box.value));

// 10) 选区替换：选中部分后键入字符替换选区
box.value = '';
box.setSelectionRange(0, 0);
type('raama');
box.selectionStart = 1;
box.selectionEnd = 3;
press('x');
check('选中一段后键入字符替换选区', box.value === 'rxa', JSON.stringify(box.value));

// 11) 中间插入：光标在中间时键入不跳到末尾
box.value = '';
box.setSelectionRange(0, 0);
type('ka');
box.selectionStart = 1;
box.selectionEnd = 1;
press('i');
check('光标在中间键入仍在原处', box.value.length >= 3, JSON.stringify(box.value));

// 12) 换写法：天城文 → 罗马字 / 反向 / ISO
const cbox = els.convertbox;
function convert(text) {
  cbox.value = text;
  els['btn-convert'].dispatch('click', {});
  return cbox.value;
}
check('换写法：天城文 → 罗马字（IAST）',
  convert('धर्मक्षेत्रे कुरुक्षेत्रे') === 'dharmakṣetre kurukṣetre',
  JSON.stringify(cbox.value));
els['convert-style'].value = 'iso';
check('换写法：ISO 风格输出 r̥',
  convert('ऋ') === 'r̥', JSON.stringify(cbox.value));
els['convert-style'].value = 'iast';
check('换写法：罗马字 → 天城文',
  convert('dharmakṣetre') === 'धर्मक्षेत्रे', JSON.stringify(cbox.value));
check('换写法：自动判断方向（混合文本以天城文为主 → 罗马字）',
  convert('राम k') === 'rāma k', JSON.stringify(cbox.value));
els.toast.textContent = '';
convert('   ');
check('换写法：空内容给出提示',
  els.toast.textContent === global.SetuI18n.t('convert.empty'),
  els.toast.textContent);
els['btn-convert-clear'].dispatch('click', {});
check('换写法：清空按钮生效', cbox.value === '');

// 13) 输入法组字：组字期间与组字首键都不做转换
box.value = '';
modeButtons[0].dispatch('click', {});           // 罗马字模式
box.dispatch('compositionstart', {});
press('a');
press('a');
check('组字期间不做转换（缓冲与文本都不动）',
  box.value === '' && els.buffer.textContent === global.SetuI18n.t('try.none'),
  JSON.stringify(box.value));
box.dispatch('compositionend', {});

let k229 = false;
const ev229 = {
  key: 'a', keyCode: 229, ctrlKey: false, metaKey: false, altKey: false,
  isComposing: false, preventDefault() { k229 = true; }
};
els.typebox.dispatch('keydown', ev229);
check('组字首键（keyCode 229）不作为普通字母处理', box.value === '' && k229 === false,
  JSON.stringify(box.value));

// 14) 预留页面链接：未提供地址时点击给出提示
const I = global.SetuI18n;
const pageKeys = Object.keys(global.SetuPages);
const pendingKeys = pageKeys.filter(k => !global.SetuPages[k]);
const providedKeys = pageKeys.filter(k => global.SetuPages[k]);
const pendingLinks = pageLinks.filter(l => pendingKeys.indexOf(l.dataset.page) !== -1);
const providedLinks = pageLinks.filter(l => providedKeys.indexOf(l.dataset.page) !== -1);
check('未提供地址的链接初始化后标记为待提供',
  pendingLinks.every(l => l.attributes['data-page-pending'] === '1'),
  pendingLinks.map(l => l.attributes['data-page-pending']));
check('已提供页面的链接不再标记待提供，且指向真实文件',
  providedLinks.length > 0 &&
  providedLinks.every(l => !l.attributes['data-page-pending']
    && l.attributes.href === global.SetuPages[l.dataset.page]),
  providedLinks.map(l => l.attributes.href));
const isLocal = v => !/^https?:/i.test(v);
check('已提供页面在磁盘上都存在（站内路径）',
  providedKeys.filter(k => isLocal(global.SetuPages[k]))
    .every(k => fs.existsSync(path.join(here, '..', global.SetuPages[k]))),
  providedKeys.map(k => global.SetuPages[k]));

if (pendingLinks.length) {
  check('未提供地址的链接初始化后标记为待提供',
    pendingLinks.every(l => l.attributes['data-page-pending'] === '1'),
    pendingLinks.map(l => l.attributes['data-page-pending']));
  check('预留链接带有“稍后提供”的提示文字',
    pendingLinks[0].attributes.title === I.t('link.soon'), pendingLinks[0].attributes.title);

  let prevented = false;
  documentStub.dispatch('click', {
    target: pendingLinks[0],
    preventDefault() { prevented = true; }
  });
  check('点击待提供的链接时被拦截并给出提示',
    prevented && els.toast.textContent === I.t('link.soon'),
    els.toast.textContent);

  // 15) 填上地址后链接正常放行
  global.SetuPages[pendingKeys[0]] = 'download.html';
  prevented = false;
  els.toast.textContent = '';
  documentStub.dispatch('click', {
    target: pendingLinks[0],
    preventDefault() { prevented = true; }
  });
  check('填上地址后点击不再被拦截', prevented === false && els.toast.textContent === '');
  global.SetuPages[pendingKeys[0]] = '';
} else {
  check('所有预留链接都已提供地址，不再有待提供的提示',
    pageLinks.every(l => !l.attributes['data-page-pending']));
}

console.log(`\n${total - failed}/${total} 通过`);
process.exit(failed ? 1 : 0);
