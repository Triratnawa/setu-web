/* 梵桥 Setu —— 界面文案（中 / 英）
 * 面向访客的措辞：讲清“能做什么、怎么用”，不铺陈实现细节。
 */
(function (root) {
  'use strict';

  var STRINGS = {
    zh: {
      'doc.title': '梵桥 Setu —— 梵语输入助手 · 在线试用',
      'brand.tagline': '梵语输入助手',
      'nav.intro': '简介',
      'nav.adv': '特性',
      'nav.try': '试打',
      'nav.convert': '换写',
      'nav.keys': '键位',
      'nav.rules': '自定义',

      'hero.kicker': '罗马字 · 天城文',
      'hero.title': '用你手上这副键盘，直接打出梵语。',
      'hero.sub': '不用装新键盘，也不用切换到别的输入法：键盘照旧，敲出来的就是梵语。',
      'hero.lead': '罗马字转写和天城文任你选；桌面版还能直接写进任何程序——Word、浏览器、笔记、聊天窗口。',
      'hero.cta': '直接试打',
      'hero.cta2': '看看它的特性',
      'hero.nameTitle': '名字的来历',
      'hero.nameBody': '「梵桥」取意梵语与拉丁字母之间的一座桥。英文名 Setu 是梵语 सेतु 的转写，意为「桥」——罗摩桥（Rama Setu）在《罗摩衍那》中连接印度与楞伽，这个小工具则连接两种书写。',

      'verse.text': 'वागर्थाविव संपृक्तौ वागर्थप्रतिपत्तये।\nजगतः पितरौ वन्दे पार्वतीपरमेश्वरौ॥',
      'verse.iast': 'vāgarthāviva saṃpṛktau vāgarthapratipattaye |\njagataḥ pitarau vande pārvatīparameśvarau ||',
      'verse.gloss': '语言与义相即不离；为通晓语言与义，我礼敬世间的双亲——雪山神女与自在天。（迦梨陀娑《罗怙世系》开篇）',

      'intro.title': '这是什么',
      'intro.body1': '梵桥 Setu 是一个帮你轻松打出梵语的小工具。键盘保持在英文状态，你敲出的字母会自动变成**罗马字转写**或**天城文**——不需要安装新键盘，也不需要切换输入法。',
      'intro.body2': '它适合学梵语、读经文、整理文献的人：写单词、写句子、写整段引文都行，Word、浏览器、编辑器里一样好用。默认按键按“符号在哪儿”设计：下加点用前置句点、上加点用双句点、下加其他符号用逗号、上加其他符号用双逗号；长音就把字母写两遍。',
      'intro.body3': '这个页面是它的**简化版**：用的仍是同一套按键、同一套转换方式，直接在你的浏览器里运行。你可以在下面随便打，也可以按自己的习惯改键位，不必下载任何东西。',

      'adv.title': '主要特性',
      'adv.lead': '下面是它的主要长处——能直接在本页体验的排在前面。',
      'adv.note': '标有「桌面版」的条目需要安装桌面程序；其余特性本页即可体验。',
      'adv.tag': '桌面版',

      'adv.1.title': '两种写法，两套规范',
      'adv.1.body': '同一套按键，既能写罗马字（IAST 或 ISO 15919），也能写天城文，随你切换。',
      'adv.2.title': '连声细节写得出来',
      'adv.2.body': '像 upadhmanīya（ḫ）、jihvāmūlīya（ẖ）这类少见的连声写法也能照原样写出来；打天城文时，元音符号、连字与词尾形态会随打随变。',
      'adv.3.title': '特殊符号一应俱全',
      'adv.3.body': '长音符、下加点、鼻音点、avagraha、daṇḍa、吠陀符号、天城文数字……都能直接打出来，不必去记编码。',
      'adv.4.title': '把已有的文字换写法',
      'adv.4.body': '把一段天城文换成罗马字，或反过来——在下方「换写法」里点一下就行；桌面版更进一步，用鼠标选中文字、松手即换。',
      'adv.5.title': '按键随心改',
      'adv.5.body': '哪一组按键不合习惯就改掉它：在界面里增删改，保存后立刻生效，还会自动留下旧版本，改坏了能回退。',
      'adv.6.title': '与中文输入法相安无事',
      'adv.6.body': '用中文输入法打字时它不会打断你：网页里组字期间的按键直接交还输入法；桌面版则主动读取输入法状态、整体暂停，切回英文后自动恢复（主动检测为桌面版功能）。',
      'adv.7.title': '任何程序里都能打',
      'adv.7.body': '不装键盘、不改输入法：在 Word、浏览器、VS Code、终端里都能直接把梵语打出来。',
      'adv.8.title': '轻巧、离线',
      'adv.8.body': '桌面版是个很小的程序，双击就能打开、常驻托盘；完全离线运行，不联网、不需要账户、不上传任何文字。',

      'try.title': '试打',
      'try.lead': '在下面的框里直接敲键盘试试。符合规则的字母会自动换成梵语写法，其他内容保持原样；也可以用鼠标选中一段文字，再按退格删除。',
      'try.mode': '请先把输入法切换到英文输入状态，再到这里试打。',
      'try.modeRoman': '罗马字',
      'try.modeDeva': '天城文',
      'try.placeholder': '点这里，随便打几个字母试试，比如 raama、k.sa',
      'try.buffer': '待完成',
      'try.none': '（无）',
      'try.clear': '清空',
      'try.copy': '复制',
      'try.copied': '已复制',
      'try.samples': '示例',
      'try.hint': '写天城文时，写完一个词按空格或标点，就能看到词末的最终形态。',
      'try.paste': '粘贴一段文字也会按当前写法整段转换；选中文字后直接输入，会像普通文本框一样替换选区。',
      'sample.1': 'raama',
      'sample.2': 'k.sa',
      'sample.3': 'j,,naana',
      'sample.4': 'sa.msaara',
      'sample.5': 'dharmak.setre',
      'sample.6': 'o.m nama.h',

      'convert.title': '换写法',
      'convert.lead': '已经写好的一段天城文或罗马字，也能整段换成另一种写法。粘贴进来点一下就行，不联网、不必安装任何东西。',
      'convert.auto': '自动判断',
      'convert.toDeva': '换成天城文',
      'convert.toRoman': '换成罗马字',
      'convert.style': '罗马字写法',
      'convert.sample': '填入示例',
      'convert.sampleText': 'धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः ।\nमामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय ॥',
      'convert.clear': '清空',
      'convert.run': '换写',
      'convert.placeholder': '在这里粘贴或输入一段天城文或罗马字，例如 धर्मक्षेत्रे 或 dharmakṣetre',
      'convert.desktopNote': '桌面版更进一步：用鼠标选中一段文字，松手就直接换写，不需要复制粘贴到这里。',
      'convert.hint': '「罗马字写法」只影响换成罗马字的方向：IAST 写 ṛ ṃ，ISO 15919 写 r̥ ṁ。',
      'convert.done': '已换写',
      'convert.empty': '先在框里输入或粘贴一段文字',
      'convert.same': '这段文字已经是目标写法了',

      'keys.title': '键位速查',
      'keys.lead': '常见的按键组合都在这里：左边是你敲的键，右边是得到的结果。改过键位后，这张表会立刻更新。',
      'keys.col.seq': '敲这些键',
      'keys.col.result': '得到罗马字',
      'keys.col.deva': '得到天城文',
      'keys.col.status': '状态',

      'rules.title': '自定义你的按键',
      'rules.lead': '哪一组按键不合你的习惯，就在下面改掉它。改动只保存在你自己的浏览器里，不会上传；点「恢复默认规则」随时可以重来。',
      'rules.col.seq': '按键组合',
      'rules.col.result': '得到',
      'rules.col.deva': '天城文',
      'rules.col.status': '状态',
      'rules.add': '新增一组',
      'rules.addSeq': '按键组合（1–8 个字母、句点或逗号）',
      'rules.addResult': '想要得到的内容',
      'rules.save': '添加',
      'rules.cancel': '取消',
      'rules.delete': '删除',
      'rules.reset': '恢复默认规则',
      'rules.resetConfirm': '把按键恢复成默认设置？你的改动会丢失。',
      'rules.added': '已添加',
      'rules.deleted': '已删除',
      'rules.reset.done': '已恢复默认设置',
      'rules.err.seq': '按键组合只能是 1–8 个字母、句点或逗号',
      'rules.err.result': '结果不能为空，也不能含空格或括号',
      'rules.err.dup': '这组按键已经有了（以先出现的那条为准）',
      'rules.count': '共 {n} 组',
      'status.effective': '可用',
      'status.pending': '需再按一键',
      'status.duplicate': '重复',
      'status.overridden': '未生效',
      'letters.title': '常用字母',

      'link.download': '下载桌面版',
      'link.readme': '使用手册',
      'link.log': 'AI 协作日志',
      'link.short.download': '下载',
      'link.short.readme': '文档',
      'link.short.log': '日志',
      'link.soon': '链接稍后提供',
      'links.title': '相关资料',
      'links.note': 'AI 协作日志已经可以打开；桌面版下载与使用手册还在整理，链接稍后补上。',

      'foot.title': '关于这个页面',
      'foot.body': '本页只演示转换与改键位。真正「写进任何程序」的是桌面版：它在任何窗口里都能用，还能把你选中的文字就地换写。',
      'foot.rules': '默认按键按加点位置与长音排布，全部可以改。',
      'foot.credit': '代码与文档在 DeepSeek-V41-Flash 与 DeepSeek Harness 协助下编写。',
      'foot.engine': '本页与桌面版使用同一套转换逻辑，结果逐字一致。',
      'foot.attribution': '（署名占位 · Attribution placeholder）',
      /* ---- 协作日志页（ai-log.html）：与首页共用语言开关 ---- */
      'log.doc.title': '梵桥 Setu —— AI 协作日志',
      'log.back': '← 回到首页',
      'log.kicker': 'AI 协作日志',
      'log.title': '把这几项主要功能一个个做出来。',
      'log.lead': '这里记下五轮真正塑造了桌面版的迭代，每轮对应工具的一项主要功能：要解决什么、怎么做的、谁来拍板、最后怎么验收。',
      'log.note': '原始提问与讨论已精简合并为要点，不是逐字引用；引用的自检数字都来自当时的真实运行结果。',
      'log.round': '第 {n} 轮',
      'log.label.problem': '要解决的问题',
      'log.label.change': '怎么做的',
      'log.label.judgement': '人工判断',
      'log.label.check': '验收',

      'log.r1.title': '实时转写：什么时候该换',
      'log.r1.problem': '<ul><li>目标：键盘照旧，敲出来的罗马字序列自动变成梵语转写，两种写法共用一套键位。</li><li>真正的难点不是“怎么换”，而是“什么时候换”：<code>aa</code> 命中就该立刻出 <code>ā</code>，但 <code>.r</code> 又是 <code>.rr</code> 的开头——立刻换就会把 <code>ṝ</code> 打成 <code>ṛr</code>。</li><li>多字母序列还有大小写歧义：<code>Aa</code> 与 <code>aA</code> 该分别出什么。</li></ul>',
      'log.r1.change': '<ul><li>引擎做<b>最长后缀匹配 + 动态前缀表</b>：精确命中且无人以它开头就立即替换；否则暂等下一键，不延续就冲账输出。</li><li>前缀表每次按<b>当前规则集</b>重新计算，所以用户自定义的规则同样参与等待，不是写死给内置键位的。</li><li>大小写由序列里第一个字母决定：<code>Aa</code> → Ā，<code>aA</code> → ā。</li><li>缓冲区只收可参与匹配的字符（字母、句点、逗号），修饰键忽略，方向键等导航键直接重置而不冲账。</li></ul>',
      'log.r1.judgement': '“等”还是“换”的边界交给规则集自己算，而不是硬编码几个已知前缀——后来整套键位重排时，引擎一行都没改。宁可让 <code>.r</code> 慢一个键，也不要出现把 <code>ṝ</code> 打成 <code>ṛr</code> 这种错结果。',
      'log.r1.check': '<code>python -m iast.converter</code> 覆盖等待、冲账、导航重置与大小写；另用两条自定义规则（<code>qq</code> / <code>qqq</code>）证明前缀表是动态的。',

      'log.r2.title': '天城文输出：让字母长成连字',
      'log.r2.problem': '<ul><li>目标：同一套键位，屏幕上直接出天城文，而且打字过程要能看见元音附标、连字、半字母逐步成形。</li><li>天城文不是逐字符替换：<code>ka</code> → क，<code>kaa</code> → का（元音变附标），<code>k.sa</code> → क्ष（隐式连字），<code>karma</code> → कर्म（r 变上浮的 repha）。</li><li>退格也麻烦：一个有附标的字由“辅音 + 组合符号”多个码位组成，必须整字回退，连字也要一次删干净。</li></ul>',
      'log.r2.change': '<ul><li>渲染器按“辅音 + 元音附标 + 连字 + repha + 词尾 virama”的规则把 IAST 文本重排成天城文。</li><li>状态机每键<b>重排整词、只回删差异部分</b>（最小回删），退格按字形簇回退。</li><li>另有显式控制键处理排版细节：<code>_</code> 强制 virama、反斜杠断开连字、撇号写 avagraha、<code>|</code> / <code>||</code> 写 daṇḍa。</li><li>另做一套天城文 → 罗马字的反向转换，两套方向共用同一份字符表。</li></ul>',
      'log.r2.judgement': '选择“整词重排 + 最小回删”，而不是逐字符往后追加：追加实现更简单，但改一个元音就会留下多余符号，撤销也不干净。同时把边界写清楚——Word 会自己重排字形，天城文模式建议先在记事本或浏览器里验证。',
      'log.r2.check': '<code>python -m iast.devanagari</code> 54 项渲染用例；<code>deva_converter</code> 的状态机用例覆盖 repha、virama 与连字回删；网页端用同一批向量逐字对拍。',

      'log.r3.title': '选中文本自动转写：一次编辑、一步撤销',
      'log.r3.problem': '<ul><li>目标：选中已有的天城文或罗马字，按一个热键就地换写，不用复制到别的工具再粘回来。</li><li>读选区只能走剪贴板，而用户剪贴板里往往是刚复制的重要内容——不能弄丢。</li><li>还要判断换写方向（这段是天城文还是罗马字），以及避免热键本身漏进文档。</li></ul>',
      'log.r3.change': '<ul><li>流程固定为“备份剪贴板 → <code>Ctrl+C</code> 取字 → 判断方向 → 转写 → 一次性粘贴写回 → 立刻还原剪贴板”。</li><li>动作前先等修饰键松开，避免 <code>Ctrl+Alt+T</code> 的组合残留落进目标程序。</li><li>只认鼠标拖选，且必须“拖选后立即触发”，其他情形一律不动，降低误触。</li><li>写回失败时可按配置退回“逐字输入”。</li></ul>',
      'log.r3.judgement': '剪贴板用“存 — 用 — 还”的借用法，而不是模拟逐字重打：借法不丢用户内容，而且只产生一次编辑动作，<code>Ctrl+Z</code> 一步就能整体还原。触发方式也只保留“选中才转写”一种。',
      'log.r3.check': '<code>python -m iast.transcribe_check</code> 67 项：方向判定、IAST / ISO 两种风格、非文本剪贴板跳过、写回路径。',

      'log.r4.title': '规则文件与图形化编辑器',
      'log.r4.problem': '<ul><li>目标：键位不能写死，用户要能自己改，改坏了还要能退回去。</li><li>原来的规则是一张 txt 表格，只有程序看得懂；用户改一次得先弄明白格式，改错后也看不出哪条真正生效。</li><li>规则语义是“同一序列首次出现生效”，多条重名时更需要一眼看清谁在起作用。</li></ul>',
      'log.r4.change': '<ul><li>规则改为 <code>rules.json</code>（序列 + 结果 + 顺序），数组顺序即语义；旧 <code>rules.txt</code> 首次启动自动导入并改名留档。</li><li>图形化编辑器提供新增 / 修改 / 删除、天城文预览、即时校验（非法序列、空格、重复、前缀等待）与状态列（生效 / 被覆盖 / 待定 / 未保存）。</li><li>保存走“备份 → 临时文件 → 原子替换”，中途失败原文件不动；文件被外部改过会提示先重载。</li><li>「恢复默认」使用随程序附带的基线文件。</li></ul>',
      'log.r4.judgement': '规则只由图形界面维护，不鼓励手改 json：让无法验证的输入不进入引擎。备份另外收进独立目录、滚动保留 5 份，不往项目根目录堆文件。',
      'log.r4.check': '<code>python -m iast.rule_store</code> 28 项：载入、序列化幂等、增删改、重复标记、备份与迁移；另有一组界面回归脚本覆盖编辑器的四条主路径。',

      'log.r5.title': '默认键位方案：让每个符号都有规律',
      'log.r5.problem': '<ul><li>目标：整套转写键位重排为“下加点用单句点、上加点用双句点、下加其他符号用逗号、上加其他符号用双逗号、长音就双写”，并作为桌面版与网页版的默认。</li><li>旧键位安排稍显混乱：上加点用逗号，下加圈却用双句点，两个吠陀 h 变体还和加点符号挤在同一组；同类符号的写法不统一，既不好记也不好查。</li><li><code>.h</code> 与 <code>.hh</code> 首尾重叠，每次打 <code>ḥ</code> 都得等下一个键确认，输入节奏被打断。</li><li>改默认键位要同步四处数据（桌面默认、网页默认、对拍向量、文档），手改容易脱节。</li></ul>',
      'log.r5.change': '<ul><li>按“符号在哪 / 是点还是别的 / 单写还是双写”归成五组：下加点、上加点、下加其他符号、上加其他符号、长音；长音的扩展只是“引导键 + 双写”（<code>.rr</code>、<code>,ll</code>）。</li><li>同类符号于是落在同一条规律下：记住“点用句点、别的用逗号；下方单写、上方双写”，一整组的键位都能自己推出来。</li><li>两个吠陀 h 变体挪进逗号组（<code>,h</code> / <code>,hh</code>），<code>.h</code> 因此立即生效。</li><li>加了一个生成脚本：改完规则跑一次，同步网页默认规则并按原有按键序列重算对拍向量。</li></ul>',
      'log.r5.judgement': '原则是“整齐优先”：宁可按规律把整套键位重排一遍，也不沿用参差不齐的旧安排——同一条规律管住一整组字母，学起来、查起来都快。',
      'log.r5.check': '网页一致性向量 944 条逐字比对；ISO 15919 覆盖 67 项字符 + 18 项大小写；桌面 8 组自检全绿。',

      'log.foot.note': '本日志只记录桌面版工具本身的功能迭代；每一轮的改动都附带可以复跑的自检命令。',
      'log.foot.back': '回到在线试用',
      'log.foot.more': '想看看它到底怎么用？',
      'lang.zh': '中文',
      'lang.en': 'English',
    },
    en: {
      'doc.title': 'Setu — Sanskrit input assistant · live demo',
      'brand.tagline': 'Sanskrit input assistant',
      'nav.intro': 'About',
      'nav.adv': 'Features',
      'nav.try': 'Try it',
      'nav.convert': 'Convert',
      'nav.keys': 'Keys',
      'nav.rules': 'Customise',

      'hero.kicker': 'Roman · Devanagari',
      'hero.title': 'Type Sanskrit with the keyboard you already have.',
      'hero.sub': 'Nothing to install and nothing to switch: keep typing on your usual keyboard and Sanskrit comes out.',
      'hero.lead': 'Write in Roman transliteration or Devanagari; the desktop version also types straight into any program — Word, a browser, your notes, a chat window.',
      'hero.cta': 'Try it now',
      'hero.cta2': 'See what it does',
      'hero.nameTitle': 'Where the name comes from',
      'hero.nameBody': '梵桥 means a bridge for Sanskrit. The English name Setu is the transliteration of Sanskrit सेतु, “bridge”: Rama Setu links India and Laṅkā in the Rāmāyaṇa, and this little tool links two ways of writing.',

      'verse.text': 'वागर्थाविव संपृक्तौ वागर्थप्रतिपत्तये।\nजगतः पितरौ वन्दे पार्वतीपरमेश्वरौ॥',
      'verse.iast': 'vāgarthāviva saṃpṛktau vāgarthapratipattaye |\njagataḥ pitarau vande pārvatīparameśvarau ||',
      'verse.gloss': 'Words and their meaning, inseparable; to master both, I bow to the parents of the world — Pārvatī and the Supreme Lord. (Kālidāsa, Raghuvaṃśa 1.1)',

      'intro.title': 'What this is',
      'intro.body1': '梵桥 Setu is a small tool that makes typing Sanskrit easy. Keep your keyboard in English and the letters you type turn into **Roman transliteration** or **Devanagari** — no new keyboard to install, no input method to switch.',
      'intro.body2': 'It is made for people learning Sanskrit, reading texts or collecting quotations: single words, whole sentences, longer passages — in Word, a browser or an editor. The default keys follow where each mark sits: a dot below takes a leading period, a dot above two periods, other marks below a comma, other marks above two commas — and a long vowel is simply its letter typed twice.',
      'intro.body3': 'This page is a **simplified version** of it, running the same keys and the same conversion in your browser. Type below, change the keys to your liking — nothing to download.',

      'adv.title': 'Features',
      'adv.lead': 'Here are its main strengths — the ones you can try on this page come first.',
      'adv.note': 'Items marked “desktop” need the Windows program; everything else you can try on this page.',
      'adv.tag': 'desktop',

      'adv.1.title': 'Two ways of writing',
      'adv.1.body': 'The same keys give you Roman transliteration (IAST or ISO 15919) or Devanagari — switch whenever you like.',
      'adv.2.title': 'Fine sandhi detail',
      'adv.2.body': 'Rare sandhi spellings such as upadhmanīya (ḫ) and jihvāmūlīya (ẖ) come out exactly as they should; in Devanagari, vowel signs, conjuncts and word endings take shape as you type.',
      'adv.3.title': 'Every sign you need',
      'adv.3.body': 'Long vowels, dots below, nasal marks, avagraha, daṇḍa, Vedic signs, Devanagari numerals — all typeable, no code points to remember.',
      'adv.4.title': 'Rewrite text you already have',
      'adv.4.body': 'Turn a passage of Devanagari into Roman, or the other way round — one click in “Convert” below. The desktop version goes further: select the text with the mouse and it is rewritten on release.',
      'adv.5.title': 'Keys that suit you',
      'adv.5.body': 'Change any key combination that does not fit your habits: edit it here, save, and it works at once — with the previous version kept, so you can always go back.',
      'adv.6.title': 'Friendly to Chinese input methods',
      'adv.6.body': 'It never interrupts your Chinese input: in the browser, keys pressed while composing go straight to the IME; the desktop version reads the IME state and pauses as a whole, resuming as soon as you switch back to English (stateful detection is desktop-only).',
      'adv.7.title': 'Sanskrit in any program',
      'adv.7.body': 'No keyboard to install and no input method to change: type Sanskrit straight into Word, a browser, VS Code or a terminal.',
      'adv.8.title': 'Small and offline',
      'adv.8.body': 'The desktop app is a small program you open and leave running in the tray; it runs entirely offline — no network, no account, and no text ever leaves the machine.',

      'try.title': 'Try it',
      'try.lead': 'Just type in the box below. Letters that match a rule become Sanskrit, everything else stays as you typed it. You can also select some text with the mouse and press Backspace to delete it.',
      'try.mode': 'Switch your input method to English first, then type here.',
      'try.modeRoman': 'Roman',
      'try.modeDeva': 'Devanagari',
      'try.placeholder': 'Click here and type a few letters, e.g. raama, k.sa',
      'try.buffer': 'Waiting',
      'try.none': '(none)',
      'try.clear': 'Clear',
      'try.copy': 'Copy',
      'try.copied': 'Copied',
      'try.samples': 'Samples',
      'try.hint': 'In Devanagari, finish a word with a space or punctuation to see its final form.',
      'try.paste': 'Pasting a passage converts it in the current style; with text selected, typing replaces the selection just like a normal text box.',
      'sample.1': 'raama',
      'sample.2': 'k.sa',
      'sample.3': 'j,,naana',
      'sample.4': 'sa.msaara',
      'sample.5': 'dharmak.setre',
      'sample.6': 'o.m nama.h',

      'convert.title': 'Convert text',
      'convert.lead': 'A passage you already have in Devanagari or Roman can be rewritten the other way. Paste it, click once — no network, nothing to install.',
      'convert.auto': 'Detect',
      'convert.toDeva': 'To Devanagari',
      'convert.toRoman': 'To Roman',
      'convert.style': 'Roman style',
      'convert.sample': 'Load a sample',
      'convert.sampleText': 'dharmakṣetre kurukṣetre samavetā yuyutsavaḥ |\nmāmakāḥ pāṇḍavāścaiva kimakurvata sañjaya ||',
      'convert.clear': 'Clear',
      'convert.run': 'Convert',
      'convert.placeholder': 'Paste or type Devanagari or Roman text here, e.g. धर्मक्षेत्रे or dharmakṣetre',
      'convert.desktopNote': 'The desktop version goes further: select a passage with the mouse and it is rewritten on release — no copying and pasting here.',
      'convert.hint': '“Roman style” only affects the Devanagari → Roman direction: IAST writes ṛ ṃ, ISO 15919 writes r̥ ṁ.',
      'convert.done': 'Converted',
      'convert.empty': 'Type or paste some text first',
      'convert.same': 'That text is already in the target writing system',

      'keys.title': 'Key reference',
      'keys.lead': 'The usual combinations: what you type on the left, what you get on the right. The table updates as soon as you change a key.',
      'keys.col.seq': 'Type this',
      'keys.col.result': 'Get Roman',
      'keys.col.deva': 'Get Devanagari',
      'keys.col.status': 'Status',

      'rules.title': 'Make the keys your own',
      'rules.lead': 'If a combination does not suit you, change it below. Your edits stay in your own browser and are never uploaded; “Restore default rules” starts over at any time.',
      'rules.col.seq': 'Keys',
      'rules.col.result': 'Result',
      'rules.col.deva': 'Devanagari',
      'rules.col.status': 'Status',
      'rules.add': 'Add a combination',
      'rules.addSeq': 'Keys (1–8 letters, periods or commas)',
      'rules.addResult': 'What you want to get',
      'rules.save': 'Add',
      'rules.cancel': 'Cancel',
      'rules.delete': 'Delete',
      'rules.reset': 'Restore default rules',
      'rules.resetConfirm': 'Restore the default keys? Your changes will be lost.',
      'rules.added': 'Added',
      'rules.deleted': 'Deleted',
      'rules.reset.done': 'Default keys restored',
      'rules.err.seq': 'A combination must be 1–8 letters, periods or commas',
      'rules.err.result': 'The result cannot be empty, and may not contain spaces or brackets',
      'rules.err.dup': 'That combination already exists (the first one wins)',
      'rules.count': '{n} combinations',
      'status.effective': 'Works',
      'status.pending': 'Waits for one more key',
      'status.duplicate': 'Duplicate',
      'status.overridden': 'Not used',
      'letters.title': 'Common letters',

      'link.download': 'Download the app',
      'link.readme': 'Read the manual',
      'link.log': 'AI collaboration log',
      'link.short.download': 'Download',
      'link.short.readme': 'Docs',
      'link.short.log': 'Log',
      'link.soon': 'Link coming soon',
      'links.title': 'Resources',
      'links.note': 'The AI collaboration log is ready to open; the desktop download and the manual are still being prepared, with links to follow.',

      'foot.title': 'About this page',
      'foot.body': 'This page shows conversion and key editing. Writing into any program is what the desktop version does: it works in every window, and it can rewrite a selection in place.',
      'foot.rules': 'The default keys follow where each mark sits — and every one can be changed.',
      'foot.credit': 'Code and documentation were written with the help of DeepSeek-V41-Flash and DeepSeek Harness.',
      'foot.engine': 'This page and the desktop version share the same conversion, character for character.',
      'foot.attribution': '(Attribution placeholder)',
      /* ---- AI-log page (ai-log.html): shares the language switch with the home page ---- */
      'log.doc.title': 'Setu — AI collaboration log',
      'log.back': '← Back to the page',
      'log.kicker': 'AI collaboration log',
      'log.title': 'Building the main features, one round at a time.',
      'log.lead': 'Five iterations that really shaped the desktop app. Each round maps to one main feature of the tool: what had to be solved, how it was built, who made the call, and how it was verified.',
      'log.note': 'The original requests and discussions are condensed into points rather than quoted word for word; the test counts quoted come from the real runs at the time.',
      'log.round': 'Round {n}',
      'log.label.problem': 'What had to be solved',
      'log.label.change': 'How it was built',
      'log.label.judgement': 'Human judgment',
      'log.label.check': 'Verification',

      'log.r1.title': 'Live transliteration: when to convert',
      'log.r1.problem': '<ul><li>Goal: keep your usual keyboard, and the Roman sequences you type turn into Sanskrit transliteration — one key layout feeding both scripts.</li><li>The hard part is not “how to convert” but “when”: <code>aa</code> should become <code>ā</code> the moment it matches, yet <code>.r</code> is also the start of <code>.rr</code> — converting at once would turn <code>ṝ</code> into <code>ṛr</code>.</li><li>Multi-letter sequences also leave the case ambiguous: what should <code>Aa</code> and <code>aA</code> produce?</li></ul>',
      'log.r1.change': '<ul><li>The engine does <b>longest-suffix matching with a dynamic prefix table</b>: an exact match with nothing extending it converts immediately; otherwise it waits for one more key and flushes if the sequence does not continue.</li><li>The prefix table is recomputed from the <b>current rule set</b>, so rules you add take part in the waiting automatically — nothing is hard-coded for the built-in layout.</li><li>Case comes from the first letter of the sequence: <code>Aa</code> → Ā, <code>aA</code> → ā.</li><li>The buffer only keeps characters that can match (letters, periods, commas); modifiers are ignored and navigation keys reset it instead of flushing.</li></ul>',
      'log.r1.judgement': 'The line between “wait” and “convert” is computed from the rule set rather than hard-coded for a few known prefixes — when the whole key layout was redesigned later, the engine did not change at all. <code>.r</code> waiting one key is better than producing <code>ṛr</code> where <code>ṝ</code> was meant.',
      'log.r1.check': '<code>python -m iast.converter</code> covers waiting, flushing, navigation reset and case; two custom rules (<code>qq</code> / <code>qqq</code>) prove the prefix table is dynamic.',

      'log.r2.title': 'Devanagari output: letting letters grow into ligatures',
      'log.r2.problem': '<ul><li>Goal: the same keys can also write Devanagari on screen, and while typing you should see vowel signs, conjuncts and half letters take shape.</li><li>Devanagari is not a character-by-character replacement: <code>ka</code> → क, <code>kaa</code> → का (the vowel becomes a sign), <code>k.sa</code> → क्ष (an implicit conjunct), <code>karma</code> → कर्म (the r becomes a repha above).</li><li>Backspace is tricky too: one letter with a vowel sign spans several code points, so it must be deleted as a unit, and conjuncts must go in one press.</li></ul>',
      'log.r2.change': '<ul><li>A renderer re-lays out IAST text as “consonant + vowel sign + conjunct + repha + word-final virama”.</li><li>On every key the state machine <b>re-lays out the whole word and deletes only the difference</b> (minimal backspace), and Backspace removes one glyph cluster.</li><li>Explicit control keys handle the details: <code>_</code> forces a virama, a backslash breaks a ligature, an apostrophe gives avagraha, <code>|</code> / <code>||</code> write daṇḍa.</li><li>A reverse Devanagari → Roman converter shares the same character table.</li></ul>',
      'log.r2.judgement': '“Re-lay out the word, delete the minimum” won over “append character by character”: appending is simpler, but changing one vowel leaves stray signs behind and undo is not clean. The boundary is written down as well — Word re-shapes glyphs on its own, so Devanagari mode is best verified in Notepad or a browser first.',
      'log.r2.check': '<code>python -m iast.devanagari</code> runs 54 rendering cases; the <code>deva_converter</code> cases cover repha, virama and conjunct deletion; the web build is compared character by character on the same vectors.',

      'log.r3.title': 'Auto-transcribe a selection: one edit, one undo',
      'log.r3.problem': '<ul><li>Goal: select existing Devanagari or Roman text and rewrite it in place with one hotkey, without shuttling it through another tool.</li><li>The selection can only be read through the clipboard, and the clipboard often holds something the user just copied — it must not be lost.</li><li>The direction has to be decided (is this Devanagari or Roman?), and the hotkey itself must not leak into the document.</li></ul>',
      'log.r3.change': '<ul><li>The flow is fixed: save clipboard → <code>Ctrl+C</code> the selection → decide the direction → transliterate → paste once → restore the clipboard immediately.</li><li>Modifiers are given time to settle first, so the <code>Ctrl+Alt+T</code> combination does not land in the target program.</li><li>Only a mouse selection triggers it, and only right after the drag; everything else is left alone to avoid misfires.</li><li>If the paste write-back fails, it can fall back to typing the text key by key.</li></ul>',
      'log.r3.judgement': 'Borrow the clipboard (“save — use — restore”) instead of retyping character by character: the content is never lost, the change is a single edit, and one <code>Ctrl+Z</code> restores the whole thing. Triggering stays limited to “convert the selection”.',
      'log.r3.check': '<code>python -m iast.transcribe_check</code> runs 67 cases: direction detection, both IAST and ISO styles, non-text clipboards being skipped, and the write-back paths.',

      'log.r4.title': 'The rule file and its editor',
      'log.r4.problem': '<ul><li>Goal: keys must not be hard-coded — users change them, and a bad change must be reversible.</li><li>The rules used to be a txt table only the program could read; to change one you had to understand the format, and after a bad edit nothing showed which rule really took effect.</li><li>The semantics are “first occurrence of a sequence wins”, so duplicates need to be visible at a glance.</li></ul>',
      'log.r4.change': '<ul><li>Rules moved to <code>rules.json</code> (sequence + result + order); the array order is the semantics, and an old <code>rules.txt</code> is imported once and renamed for the record.</li><li>The editor offers add / edit / delete, a Devanagari preview, live validation (illegal sequences, spaces, duplicates, prefix waiting) and a status column (effective / overridden / pending / unsaved).</li><li>Saving is “backup → temp file → atomic replace”, so a failed write leaves the old file intact; an external change is detected first.</li><li>“Restore defaults” uses the baseline file shipped with the program.</li></ul>',
      'log.r4.judgement': 'Rules are maintained through the window only — hand-editing the JSON is discouraged, so input that cannot be validated never reaches the engine. Backups live in their own folder with five rolling copies instead of piling up in the project root.',
      'log.r4.check': '<code>python -m iast.rule_store</code> runs 28 checks: loading, idempotent serialisation, add/change/delete, duplicate marking, backup and migration; a window-level regression script covers the editor’s four main paths.',

      'log.r5.title': 'The default key layout: a rule behind every sign',
      'log.r5.problem': '<ul><li>Goal: re-lay out the whole key map as “single period for dots below, double period for dots above, comma for other marks below, double comma for other marks above, doubled letter for length”, and make it the default for desktop and web.</li><li>The old layout was a little untidy: a comma for dots above, yet two periods for rings below, and both Vedic h-variants squeezed in among the dot marks. Marks of the same kind were written in different ways, which is hard to remember and hard to look up.</li><li><code>.h</code> and <code>.hh</code> overlapped, so every <code>ḥ</code> waited for one more key and the typing rhythm broke.</li><li>Changing the defaults means four copies must agree — desktop default, web default, the cross-check vectors and the documentation — and hand edits drift apart.</li></ul>',
      'log.r5.change': '<ul><li>Grouped into five families by “where the mark sits / dot or something else / single or doubled”: dots below, dots above, other marks below, other marks above, and length; length on top of a leading key is just doubling (<code>.rr</code>, <code>,ll</code>).</li><li>Marks of the same kind now fall under one rule: remember “period for a dot, comma for anything else; one key below, two above” and the whole family follows.</li><li>Both Vedic h-variants moved into the comma group (<code>,h</code> / <code>,hh</code>), so <code>.h</code> now converts immediately.</li><li>A generator script keeps the web default and the cross-check vectors in step with the desktop rules in one run.</li></ul>',
      'log.r5.judgement': 'The principle is “tidy first”: re-lay out the whole key map by a rule rather than keep an uneven arrangement — one rule now covers a whole family of letters, which makes it easier both to learn and to look up.',
      'log.r5.check': 'Web parity vectors 944 cases compared character by character; ISO 15919 coverage 67 characters + 18 capitalisation cases; all 8 desktop self-checks green.',

      'log.foot.note': 'This log records iterations of the desktop tool itself; every round comes with self-check commands you can re-run.',
      'log.foot.back': 'Back to the live demo',
      'log.foot.more': 'Want to see how it is actually used?',
      'lang.zh': '中文',
      'lang.en': 'English',
    }
  };

  var current = 'zh';

  function fromQuery() {
    try {
      var m = /[?&]lang=(zh|en)\b/.exec(root.location ? root.location.search : '');
      return m ? m[1] : null;
    } catch (e) { return null; }
  }

  function detect() {
    var q = fromQuery();
    if (q) return q;
    var stored = null;
    try { stored = root.localStorage && root.localStorage.getItem('setu.web.lang'); } catch (e) { /* ignore */ }
    if (stored === 'zh' || stored === 'en') return stored;
    var nav = (root.navigator && root.navigator.language) || 'zh';
    return nav.toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  function setLang(code) {
    current = (code === 'en') ? 'en' : 'zh';
    try {
      if (root.localStorage) root.localStorage.setItem('setu.web.lang', current);
    } catch (e) { /* ignore */ }
    return current;
  }

  function lang() { return current; }

  function t(key, params) {
    var table = STRINGS[current] || STRINGS.zh;
    var text = table[key];
    if (text === undefined) text = STRINGS.zh[key];
    if (text === undefined) return key;
    if (params) {
      text = text.replace(/\{(\w+)\}/g, function (m, name) {
        return params[name] !== undefined ? params[name] : m;
      });
    }
    return text;
  }

  root.SetuI18n = {
    STRINGS: STRINGS, t: t, lang: lang, setLang: setLang, detect: detect
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.SetuI18n;
})(typeof globalThis !== 'undefined' ? globalThis : this);
