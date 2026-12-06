# 梵桥 Setu · 网页试用版 / Browser demo

<!-- 署名占位 / Attribution placeholder -->
> **（署名占位 · Attribution placeholder）**

本仓库是「梵桥 Setu」（梵语输入助手）的**网页试用页**，纯静态、无后端、无追踪脚本：
加载之后不再发出任何网络请求，不上传任何文字，改过的按键只存在你自己的浏览器里。

在线地址：<https://triratnawa.github.io/setu-web/>（试用页、`readme.html`、`ai-log.html`）

桌面版（任意程序里直接打梵语、鼠标拖选就地换写）在另一个仓库：**`setu`**。

---

This repository is the **browser demo** of *Setu* (梵桥), a Sanskrit input assistant.
It is a plain static page: no backend, no analytics, no tracking — after the page loads it
makes no network requests, uploads no text, and your edited keys stay in your own browser.

Live site: <https://triratnawa.github.io/setu-web/> (demo, `readme.html`, `ai-log.html`)

The desktop app (type Sanskrit in any program, rewrite a mouse selection in place) lives in
the **`setu`** repository.

## 页面 / Pages

`index.html`、`readme.html`、`ai-log.html`、`styles.css`、`js/`、`test/` — 直接静态托管即可（本仓库用 GitHub Pages，根目录发布）。

## 与桌面版保持一致 / Staying in sync

前端默认规则 `js/rules-data.js` 与一致性向量 `test/vectors.json` 都由**桌面仓库**的
`tools/gen_vectors.py` 从 `rules.json` 生成（`rules.json` 在本仓库留一份镜像，供静态检查比对）。
本页的 `readme.html` 也是生成的：由桌面仓库的 `tools/build_readme_html.py` 从仓库 `README.md`
渲染而来（页面顶部保留指向仓库 README.md 的链接），改手册请改 README.md 后重新生成。

```bash
# 在桌面仓库（setu/）目录下执行，产物写入同级的 setu-web/
python tools/gen_vectors.py --rules   # 只更新 js/rules-data.js
python tools/gen_vectors.py           # 同时重算 test/vectors.json 的全部期望值
python tools/build_readme_html.py     # 重新生成 readme.html
```

检查 / Checks：

```bash
python test/check_page.py        # 页面结构、i18n 键、规则与 rules.json 一致性
node test/parity.test.js         # 与桌面算法逐字符比对
node test/ui.smoke.js            # 无浏览器冒烟测试
```

## 许可 / License

MIT，见 `LICENSE`。
