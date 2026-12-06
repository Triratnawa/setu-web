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

本仓库只放**可部署的静态产物**。其中三个文件是生成出来的，已随仓库提交：

| 文件 | 生成方式 |
|---|---|
| `js/rules-data.js` | 由桌面版 `rules.json` 生成（`rules.json` 在本仓库留一份镜像，供静态检查比对） |
| `test/vectors.json` | 由同一套规则按固定按键序列重算出的逐字对拍向量 |
| `readme.html` | 由桌面仓库的 `README.md` 渲染成的完整版手册（页面顶部保留指向仓库 README.md 的链接） |

生成这三个文件的脚本属于**开发工具，不随任何仓库分发**。要改规则或改手册时：先改桌面仓库的
`rules.json` / `README.md`，再由维护者在本地重新生成、提交到本仓库。不要直接手改生成文件。

The three generated files are committed here as deployable artifacts; the scripts that produce them
are development-only and are not distributed. Change `rules.json` / `README.md` in the desktop
repository first, then regenerate locally and commit the result here — never edit them by hand.

检查 / Checks：

```bash
python test/check_page.py        # 页面结构、i18n 键、规则与 rules.json 一致性
node test/parity.test.js         # 与桌面算法逐字符比对
node test/ui.smoke.js            # 无浏览器冒烟测试
```

## 许可 / License

MIT，见 `LICENSE`。
