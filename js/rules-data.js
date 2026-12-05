/* 默认转换规则（与桌面版 rules.default.json 一致，由 web/test/gen_vectors.py 生成）。
 * 浏览器内可增删改，改动存在 localStorage，不会回写本文件。 */
(function (root) {
  'use strict';
  var DEFAULT_RULES = [
    { seq: ".r", result: "ṛ" },
    { seq: ".l", result: "ḷ" },
    { seq: ".t", result: "ṭ" },
    { seq: ".d", result: "ḍ" },
    { seq: ".n", result: "ṇ" },
    { seq: ".s", result: "ṣ" },
    { seq: ".m", result: "ṃ" },
    { seq: ".h", result: "ḥ" },
    { seq: ".rr", result: "ṝ" },
    { seq: ".ll", result: "ḹ" },
    { seq: "..n", result: "ṅ" },
    { seq: "..m", result: "ṁ" },
    { seq: ",r", result: "r̥" },
    { seq: ",l", result: "l̥" },
    { seq: ",rr", result: "r̥̄" },
    { seq: ",ll", result: "l̥̄" },
    { seq: ",h", result: "ḫ" },
    { seq: ",hh", result: "ẖ" },
    { seq: ",,n", result: "ñ" },
    { seq: ",,s", result: "ś" },
    { seq: ",,m", result: "m̐" },
    { seq: "aa", result: "ā" },
    { seq: "ii", result: "ī" },
    { seq: "uu", result: "ū" },
    { seq: "ee", result: "ē" },
    { seq: "oo", result: "ō" },
  ];
  root.SetuRules = { DEFAULT_RULES: DEFAULT_RULES };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SetuRules;
})(typeof globalThis !== 'undefined' ? globalThis : this);
