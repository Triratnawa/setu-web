"""静态检查 web/ 页面：HTML 结构、i18n 键、DOM id 引用、脚本文件齐备。"""
import json
import pathlib
import re
import sys

_here = pathlib.Path(__file__).resolve()
# 兼容两种布局：源码树（web/test/check_page.py + web/）与独立 web 仓库（test/check_page.py 在根）
root = _here.parents[2] if (_here.parents[2] / "web").is_dir() else _here.parents[1]
web = root / "web" if (root / "web").is_dir() else root
failed = total = 0


def check(name, ok, extra=""):
    global failed, total
    total += 1
    failed += 0 if ok else 1
    print(f"[{'PASS' if ok else 'FAIL'}] {name}{('  ' + str(extra)) if extra else ''}")


html = (web / "index.html").read_text(encoding="utf-8")
css = (web / "styles.css").read_text(encoding="utf-8")
app_js = (web / "js" / "app.js").read_text(encoding="utf-8")
i18n_js = (web / "js" / "i18n.js").read_text(encoding="utf-8")

# 1) 文件齐备 + 引用一致
refs = re.findall(r'(?:src|href)="([^"]+)"', html)
missing = [r for r in refs if not r.startswith(("http", "#")) and not (web / r).exists()]
check("index.html 引用的本地文件都存在", not missing, missing)

# 2) 标签平衡（用 html.parser）
from html.parser import HTMLParser

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "param", "source", "track", "wbr"}


class Balance(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append(f"多余的 </{tag}>")
            return
        if self.stack[-1] != tag:
            # 允许小幅错位（浏览器会自动纠正），但记录
            if tag in self.stack:
                while self.stack and self.stack[-1] != tag:
                    self.errors.append(f"未闭合 <{self.stack.pop()}>（遇到 </{tag}>）")
                if self.stack:
                    self.stack.pop()
            else:
                self.errors.append(f"多余的 </{tag}>")
        else:
            self.stack.pop()


parser = Balance()
parser.feed(html)
check("HTML 标签基本闭合", not parser.errors and not parser.stack,
      (parser.errors[:3], parser.stack[:3]))

# 3) i18n 键：两语言键集一致 + 页面里用到的键都存在
zh_block, en_block = i18n_js.split("    en: {", 1)
zh_keys = set(re.findall(r"'([a-zA-Z0-9_.]+)':", zh_block))
en_keys = set(re.findall(r"'([a-zA-Z0-9_.]+)':", en_block))
check("i18n 中英键集一致", zh_keys == en_keys,
      sorted(zh_keys ^ en_keys)[:5])
used = set(re.findall(r'data-i18n="([^"]+)"', html))
used |= set(re.findall(r'data-i18n-html="([^"]+)"', html))
used |= set(re.findall(r'data-i18n-ph="([^"]+)"', html))
used |= set(re.findall(r"I\.t\('([^']+)'", app_js))
used |= set(re.findall(r"I\.t\(\"([^\"]+)\"", app_js))
used = {k for k in used if not k.endswith('.')}      # 拼接出来的动态键（'adv.' + i + '.title'）
missing_keys = sorted(k for k in used if k not in zh_keys)
check("页面与脚本引用的 i18n 键都存在", not missing_keys, missing_keys)

# 3b) 优点列表：18 条中英齐全
adv_missing = []
for i in range(1, 9):
    for part in ("title", "body"):
        key = f"adv.{i}.{part}"
        if key not in zh_keys or key not in en_keys:
            adv_missing.append(key)
check("主要特性 8 条中英齐全", not adv_missing, adv_missing[:4])

# 4) DOM id：app.js 里 getElementById 的 id 都存在于 HTML
ids_js = set(re.findall(r"getElementById\('([^']+)'\)", app_js))
ids_html = set(re.findall(r'id="([^"]+)"', html))
missing_ids = sorted(ids_js - ids_html)
check("脚本引用的元素 id 都存在", not missing_ids, missing_ids)

# 5) 选择器涉及的 class 在 CSS 中有定义（只查主要类名）
sel_classes = set(re.findall(r"querySelectorAll\('\.([\w-]+)", app_js))
sel_ids = set(re.findall(r"querySelector\('#([\w-]+)", app_js))
missing_sel_ids = sorted(i for i in sel_ids if f'id="{i}"' not in html)
check("querySelector('#id') 的 id 都存在", not missing_sel_ids, missing_sel_ids)
css_classes = set(re.findall(r"\.([a-zA-Z][\w-]*)", css))
undefined = sorted(c for c in sel_classes if c not in css_classes)
check("脚本用到的 class 在 CSS 中有样式", not undefined, undefined)

# 6) 规则数据与 rules.json 一致
rules_json = json.loads((root / "rules.json").read_text(encoding="utf-8"))
rules_js = (web / "js" / "rules-data.js").read_text(encoding="utf-8")
pairs_js = re.findall(r'\{ seq: "([^"]*)", result: "([^"]*)" \}', rules_js)
pairs_json = [(r["seq"], r["result"]) for r in rules_json["rules"]]
check("前端默认规则与 rules.json 一致", pairs_js == pairs_json,
      f"{len(pairs_js)} vs {len(pairs_json)}")

# 6b) 预留链接：三个页面各出现在多处
for key in ("download", "readme", "log"):
    count = html.count(f'data-page="{key}"')
    check(f"预留链接 {key} 出现在多个位置", count >= 2, f"{count} 处")

# 7) 语言切换按钮与 data-lang 对齐
check("语言按钮含中英两项",
      'data-lang="zh"' in html and 'data-lang="en"' in html)

# 8) AI 协作日志页（ai-log.html）
log_html = (web / "ai-log.html").read_text(encoding="utf-8")

log_refs = re.findall(r'(?:src|href)="([^"]+)"', log_html)
log_missing = [r for r in log_refs
               if not r.startswith(("http", "#")) and not (web / r).exists()]
check("ai-log.html 引用的本地文件都存在", not log_missing, log_missing)

log_parser = Balance()
log_parser.feed(log_html)
check("ai-log.html 标签基本闭合",
      not log_parser.errors and not log_parser.stack,
      (log_parser.errors[:3], log_parser.stack[:3]))

log_used = set(re.findall(r'data-i18n="([^"]+)"', log_html))
log_used |= set(re.findall(r'data-i18n-html="([^"]+)"', log_html))
log_missing_keys = sorted(k for k in log_used
                          if k not in zh_keys or k not in en_keys)
check("ai-log.html 用到的 i18n 键中英都有", not log_missing_keys,
      log_missing_keys[:5])

log_page = re.search(r"log:\s*'([^']*)'", app_js)
check("首页「日志」链接指向存在的页面",
      bool(log_page) and bool(log_page.group(1))
      and (web / log_page.group(1)).exists(),
      log_page.group(1) if log_page else None)

rounds = sorted({int(n) for n in
                 re.findall(r'data-i18n="log\.r(\d)\.title"', log_html)})
fields_ok = all(
    all(f"log.r{i}.{f}" in zh_keys and f"log.r{i}.{f}" in en_keys
        for f in ("title", "problem", "change", "judgement", "check"))
    for i in rounds)
check("协作日志至少 3 轮迭代，每轮含问题 / 做法 / 人工判断 / 验收",
      len(rounds) >= 3 and fields_ok, rounds)

# 9) README 页（readme.html）：链接、标签、双语结构、入口
readme_page = re.search(r"readme:\s*'([^']*)'", app_js)
check("首页「文档」链接指向存在的页面",
      bool(readme_page) and bool(readme_page.group(1))
      and (web / readme_page.group(1)).exists(),
      readme_page.group(1) if readme_page else None)

readme_html = (web / "readme.html").read_text(encoding="utf-8")

readme_refs = re.findall(r'(?:src|href)="([^"]+)"', readme_html)
readme_missing = [r for r in readme_refs
                  if not r.startswith(("http", "#")) and not (web / r).exists()]
check("readme.html 引用的本地文件都存在", not readme_missing, readme_missing)

readme_parser = Balance()
readme_parser.feed(readme_html)
check("readme.html 标签基本闭合",
      not readme_parser.errors and not readme_parser.stack,
      (readme_parser.errors[:3], readme_parser.stack[:3]))

check("readme.html 含中英双语锚点",
      'id="中文"' in readme_html and 'id="english"' in readme_html,
      ('#中文' if 'id="中文"' in readme_html else '-',
       '#english' if 'id="english"' in readme_html else '-'))

readme_sections = ["一、这是什么", "二、主要特性", "四、默认规则的设计",
                   "真实用户反馈及改进", "已知限制",
                   "1. What this is", "2. Highlights",
                   "16. Real user feedback and what we changed",
                   "15. Known limitations"]
readme_missing_sections = [s for s in readme_sections if s not in readme_html]
check("readme.html 覆盖完整版手册的必备章节（中英各五项）",
      not readme_missing_sections, readme_missing_sections)

check("readme.html 保留仓库 README.md 的链接",
      readme_html.count("https://github.com/Triratnawa/setu/blob/main/README.md") >= 2,
      readme_html.count("https://github.com/Triratnawa/setu/blob/main/README.md"))

check("readme.html 由完整手册生成（表格与代码块都已渲染）",
      readme_html.count("<table>") >= 20 and readme_html.count("<pre>") >= 2
      and "</table>" in readme_html,
      (readme_html.count("<table>"), readme_html.count("<pre>")))

check("readme.html 沿用站点版面（hero + section-head + 每章一张 panel 卡片）",
      'class="hero wrap readme-hero"' in readme_html
      and readme_html.count('class="section-head"') >= 2
      and readme_html.count('class="panel readme-doc readme-chapter"') >= 30,
      (readme_html.count('class="section-head"'),
       readme_html.count('class="panel readme-doc readme-chapter"')))

toc_blocks = re.findall(r'<nav class="panel readme-doc readme-toc".*?</nav>',
                        readme_html, re.S)
check("readme.html 中英文各有一份目录，条目覆盖各章",
      len(toc_blocks) == 2 and all(b.count("<li>") >= 15 for b in toc_blocks),
      [b.count("<li>") for b in toc_blocks])

check("readme.html 目录链接都能落到正文锚点",
      all(('id="%s"' % href) in readme_html
          for href in re.findall(r'readme-toc.*?<a href="#([^"]+)"', readme_html, re.S)),
      re.findall(r'readme-toc.*?<a href="#([^"]+)"', readme_html, re.S)[:3])

check("readme.html 有滚动出现的回到顶部按钮",
      'class="to-top"' in readme_html and "getElementById('to-top')" in readme_html
      and "window.scrollY > 520" in readme_html)

check("readme.html 无残留 Markdown 标记",
      "**" not in readme_html and "](" not in readme_html)

check("readme.html 保留署名与说明区（.readme-front）",
      "readme-front" in readme_html and "<blockquote>" in readme_html)

check("readme.html 链回首页与协作日志",
      'href="index.html"' in readme_html and 'href="ai-log.html"' in readme_html)

print(f"\n{total - failed}/{total} 通过")
sys.exit(1 if failed else 0)
