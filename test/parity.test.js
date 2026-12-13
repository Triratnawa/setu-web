/* 移植一致性测试：用桌面版 Python 生成的 vectors.json 校验浏览器引擎。
 *
 * 运行：node web/test/parity.test.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const here = __dirname;
require(path.join(here, '..', 'js', 'rules-data.js'));
const DEV = require(path.join(here, '..', 'js', 'devanagari.js'));
const ENG = require(path.join(here, '..', 'js', 'engine.js'));
const REV = require(path.join(here, '..', 'js', 'reverse.js'));

const vectors = JSON.parse(fs.readFileSync(path.join(here, 'vectors.json'), 'utf8'));
const rules = globalThis.SetuRules.DEFAULT_RULES;
const engine = new ENG.RuleEngine(rules);

let failed = 0;
let total = 0;

function check(name, ok, extra) {
  total += 1;
  if (!ok) {
    failed += 1;
    console.log(`[FAIL] ${name}${extra ? '  ' + extra : ''}`);
  }
}

function runRoman(keys) {
  const conv = new ENG.Converter(engine);
  let doc = '';
  for (const k of keys) {
    if (k === 'backspace') doc = doc.slice(0, -1);
    else if (k === 'space') doc += ' ';
    else doc += k;
    doc = ENG.applyAction(doc, conv.feed(k));
  }
  return doc;
}

function runDeva(keys) {
  const conv = new ENG.DevaConverter(engine);
  let doc = '';
  for (const k of keys) {
    if (k === 'backspace') doc = doc.slice(0, -1);
    else if (k === 'space') doc += ' ';
    else doc += k;
    doc = ENG.applyAction(doc, conv.feed(k));
  }
  return doc;
}

for (const c of vectors.render) {
  const got = DEV.render(c.text, c.final);
  check(`render(${JSON.stringify(c.text)}, final=${c.final})`, got === c.out,
    `got ${JSON.stringify(got)} want ${JSON.stringify(c.out)}`);
}

for (const c of vectors.text) {
  const got = DEV.toDevanagariText(c.in);
  check(`toDevanagariText(${JSON.stringify(c.in)})`, got === c.out,
    `got ${JSON.stringify(got)} want ${JSON.stringify(c.out)}`);
}

for (const c of vectors.roman) {
  const got = runRoman(c.keys);
  check(`roman ${JSON.stringify(c.keys)}`, got === c.doc,
    `got ${JSON.stringify(got)} want ${JSON.stringify(c.doc)}`);
}

for (const c of vectors.deva) {
  const got = runDeva(c.keys);
  check(`deva ${JSON.stringify(c.keys)}`, got === c.doc,
    `got ${JSON.stringify(got)} want ${JSON.stringify(c.doc)}`);
}

// 天城文 → 罗马字（反向）
for (const c of (vectors.reverse || [])) {
  check(`toIast(${JSON.stringify(c.in)})`, REV.toIast(c.in) === c.iast,
    `got ${JSON.stringify(REV.toIast(c.in))} want ${JSON.stringify(c.iast)}`);
  check(`toIast(${JSON.stringify(c.in)}, iso)`, REV.toIast(c.in, 'iso') === c.iso,
    `got ${JSON.stringify(REV.toIast(c.in, 'iso'))} want ${JSON.stringify(c.iso)}`);
}

// 方向判定用的码位统计
for (const c of (vectors.counts || [])) {
  check(`countDevanagari(${JSON.stringify(c.in)})`,
    REV.countDevanagari(c.in) === c.deva,
    `${REV.countDevanagari(c.in)} vs ${c.deva}`);
  check(`countLatin(${JSON.stringify(c.in)})`,
    REV.countLatin(c.in) === c.latin,
    `${REV.countLatin(c.in)} vs ${c.latin}`);
}

// 往返一致（罗马字 → 天城文 → 罗马字）
for (const w of ['rāma', 'kṣatriya', 'jñāna', 'saṃskṛtam', 'dharma', 'śrī']) {
  const deva = DEV.render(w, true);
  check(`往返 ${w}`, REV.toIast(deva) === w,
    `${JSON.stringify(w)} -> ${JSON.stringify(deva)} -> ${JSON.stringify(REV.toIast(deva))}`);
}

// 自定义规则同样参与前缀消歧（引擎按当前规则集动态计算）
const custom = new ENG.RuleEngine([
  { seq: 'qq', result: 'ḳ' }, { seq: 'qqq', result: 'ḵ' }
]);
check('自定义短序列变为待定', custom.classify('qq') === ENG.EXACT_PENDING);
check('自定义长序列精确匹配', custom.classify('qqq') === ENG.EXACT_NOW);
const onlyShort = new ENG.RuleEngine([{ seq: 'qq', result: 'ḳ' }]);
check('删掉更长规则后立即转换', onlyShort.classify('qq') === ENG.EXACT_NOW);

// 规则引擎语义（大小写、前缀、最长后缀）
check('resultFor 大写首字母', engine.resultFor('Aa') === 'Ā');
check('resultFor 小写', engine.resultFor('aa') === 'ā');
check('classify 待定 .r', engine.classify('.r') === ENG.EXACT_PENDING);
check('classify 待定 .l（.ll 是更长规则）', engine.classify('.l') === ENG.EXACT_PENDING);
check('classify 精确 .m', engine.classify('.m') === ENG.EXACT_NOW);
check('classify 前缀 .', engine.classify('.') === ENG.PREFIX);
check('classify 无匹配', engine.classify('zq') === ENG.NONE);
check('最长前缀后缀 .rr → 0（无规则以 r/rr 开头）',
  engine.longestPrefixSuffixLen('.rr') === 0);

// annotate：重复与待定
const ann = ENG.annotate([
  { seq: 'aa', result: 'ā' }, { seq: 'aa', result: 'ā' },
  { seq: 'aa', result: 'à' }, { seq: '.r', result: 'ṛ' },
  { seq: '.rr', result: 'ṝ' }
]);
check('annotate 同结果重复', ann[1].duplicateSame === true && ann[1].duplicateOf === 1);
check('annotate 不同结果覆盖', ann[2].duplicateSame === false && ann[2].effective === false);
check('annotate 待定序列', ann[3].pending === true);

console.log(`\n${total - failed}/${total} 通过`);
process.exit(failed ? 1 : 0);
