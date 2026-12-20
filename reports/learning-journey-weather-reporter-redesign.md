# 学习历程 — 天气播报员改版计划

← 返回 [README](../README.md)

## 概述

从第 7 张幻灯片起，围绕一个贯穿全程的示例——**天气播报员 agent**——重新设计所有幻灯片。叙事主线与目录的可见顺序一致（Agents → Skills → Context → CLAUDE.md → Commands+Workflow），让听众先认识天气播报员，再了解他知道什么、如何思考、遵循哪些规则，最后学会如何用一条命令触发他。

---

## 1. 现有 → 新版章节映射

| 现有章节 | 现有幻灯片 | 操作 | 新位置 |
|---|---|---|---|
| Topic 1: Context | 7-11（章节页在第 7 张） | 移至 Topic 3 | 第 17-21 张 |
| Topic 2: CLAUDE.md | 12-17（章节页在第 12 张） | 移至 Topic 4 | 第 22-27 张 |
| Topic 3: Agents | 18-23（章节页在第 18 张） | 移至 Topic 1 | 第 7-12 张 |
| Topic 4: Skills | 24-29（章节页在第 24 张） | 移至 Topic 2 | 第 13-18 张 |
| Topic 5: Commands | 30-32（章节页在第 30 张） | 与 Workflow 合并为 Topic 5 | 第 28-32 张 |
| Topic 6: Workflow | 33-36（章节页在第 33 张） | 并入 Commands 章节 | （不再有单独的章节页） |
| 结尾幻灯片 | 37 | 保留，更新副标题 | 第 33 张 |

**新总数：33 张幻灯片**（等于现有 37 张减去 Workflow 章节页，再减去 3 张并入 Commands 章节的 Workflow 内容幻灯片，Commands 章节相应增加这 3 张）。

等等——让我重新数一遍：

现有：第 7-37 张 = 31 张幻灯片。
- Agents 章节：6 张（18-23）→ 成为 Topic 1（7-12）
- Skills 章节：6 张（24-29）→ 成为 Topic 2（13-18）
- Context 章节：5 张（7-11）→ 成为 Topic 3（19-23）
- CLAUDE.md 章节：6 张（12-17）→ 成为 Topic 4（24-29）
- Commands+Workflow 合并：3 + 1 张章节页 + 4 张内容 = Commands（3）+ Workflow（1 张章节页 + 3 张内容）= 7 张 → 成为 Topic 5（30-36）
- 结尾：1 张（37）

**新总数：37 张幻灯片。**（不删任何幻灯片；Workflow 章节页成为合并后 Commands+Workflow 章节的一部分——我们把它保留为子章节，或去掉它的 `data-level`，以避免出现第二个章节分隔。）

**决定**：保留全部 37 张幻灯片。去掉旧 Workflow 章节页（第 33 张）的 `data-level`，让它被视为内容幻灯片而非章节分隔。Commands 章节覆盖 30-36。Workflow 章节页变成 Commands 章节内的一个视觉“章节标题”。

其实更简单的做法：把 Workflow 章节页保留为没有 `data-level` 的内容幻灯片。旅程进度条停在 `commands` 级。章节编号文字从“Topic 6”改为一个普通子标题。

---

## 2. 新的 LEVELS 映射（键和颜色不变）

新的章节顺序是：**Agents → Skills → Context → CLAUDE.md → Commands**。`workflow` 这个层级键不再用于 `data-level`（章节页去掉 `data-level`）。`LEVELS` 映射仍保留 `workflow` 供旅程进度条的历史显示使用，但没有幻灯片会触发它。

**修订方案**：把 `workflow` 层级从 LEVELS 映射里彻底去掉，因为没有幻灯片带 `data-level="workflow"`。旅程进度条最高到 `commands`（83%）。这没问题——Workflow 章节作为高潮呈现*在* Commands 章节内部，而不是一个独立主题。

不过，一个收尾章节只让旅程进度条充到 83% 而不是 100%，总让人觉得不够尽兴。更好的方案：**把 Commands+Workflow 合并成一个名为“Commands & Workflow”的单一章节**，使用 `data-level="commands"`。同时在 LEVELS 里保留 100% 的 `workflow` 层级，并把 `data-level="workflow"` 赋给*原* Workflow 章节页幻灯片——它变成 Commands 章节内的一个视觉过渡。这样进度条在 workflow 幻灯片处充到 100%。

**最终决定**：LEVELS 里同时保留 `commands`（83%）和 `workflow`（100%）。把 `data-level="commands"` 赋给 Commands 章节页，把 `data-level="workflow"` 赋给 Workflow 子章节幻灯片。旅程刻度保持原样。这与现有结构完全一致——只是内容幻灯片重新排序。

---

## 3. 逐张幻灯片内容大纲

### 幻灯片 1-6（不变）

幻灯片 1（标题）、2（Boris GIF）、3（Vibe→Agentic）、4（什么是 vibe coding）、5（好提示词与坏提示词对比）、6（目录——只更新 goToSlide 目标）。

**幻灯片 6 上的目录更新：**
- Agents 行：`goToSlide(7)`（原为 18）
- Skills 行：`goToSlide(13)`（原为 24）
- Context 行：`goToSlide(19)`（原为 7）
- CLAUDE.md 行：`goToSlide(25)`（原为 12）
- Commands 行：`goToSlide(30)`（原为 30——不变）

---

### 第 1 章：Agents（幻灯片 7-12）——“这个人”

**幻灯片 7** — 章节页（`data-level="agents"`，Topic 1）
- 标题：“Agents —— 天气播报员”
- 描述：“agent 就是 Claude 扮演的一个特定角色。来认识一下天气播报员——一位受雇为迪拜获取并播报天气数据的专家。”

**幻灯片 8** — “餐厅后厨”（现有幻灯片 19）
- 内容：同样的类比（普通提示词 = 随便冲进一间厨房喊话；agent = 特定的专家）
- 把 agent 示例更新为全程使用“天气播报员”的设定
- 保留对比普通提示词与 weather-agent 的双栏卡片

**幻灯片 9** — “提示词与 Agent 并排对比”（现有幻灯片 20）
- 表格原样保留。它已经在用天气示例，效果很好。

**幻灯片 10** — “Agent 有自己的大脑”（现有幻灯片 21）
- 保留来自 Thariq 的提示。把它与这句话联系起来：“天气播报员在自己大脑里工作，所有网页抓取都不会占用你的大脑。”

**幻灯片 11** — “如何创建自己的 Agent”（现有幻灯片 22）
- 保留 `/agents` 的操作指引
- 更新代码块，显示真实的 `weather-agent.md` 路径

**幻灯片 12** — “Agent 配置字段”（现有幻灯片 23）
- 保留字段表格。添加一个提示框，展示 `skills: [weather-fetcher]` 字段在实际配置中的样子。

---

### 第 2 章：Skills（幻灯片 13-18）——“播报员知道什么”

**幻灯片 13** — 章节页（`data-level="skills"`，Topic 2）
- 标题：“Skills —— 天气播报员知道什么”
- 描述：“技能是播报员受过训练、会做的具体事情。我们的播报员有两个技能：抓取数据，以及把它渲染成卡片。”

**幻灯片 14** — “培训手册”（现有幻灯片 25）
- 重新表述：天气播报员有两个技能：weather-fetcher（去拿温度）和 weather-svg-creator（生成可视化卡片）。
- 把“Shayan”示例换成天气播报员的两个技能。

**幻灯片 15** — “什么时候该把一件事变成技能”（现有幻灯片 26）
- 保留 Boris 的提示。把 weather-fetcher 和 weather-svg-creator 加入示例之列。

**幻灯片 16** — “为什么要把 Agent 和技能分开？”（现有幻灯片 27）
- 保留双栏。更新措辞以强调：weather-agent 是人，weather-fetcher 是他受过的训练。

**幻灯片 17** — “如何创建自己的技能”（现有幻灯片 28）
- 保留。代码块里已经是真实的 `weather-fetcher` SKILL.md 内容——完美。

**幻灯片 18** — “技能配置字段”（现有幻灯片 29）
- 保留。添加说明：weather-fetcher 设置了 `user-invocable: false`，因为它仅供 agent 使用。

---

### 第 3 章：Context（幻灯片 19-23）——“播报员的大脑”

**幻灯片 19** — 章节页（`data-level="context"`，Topic 3）
- 标题：“Context —— 播报员的大脑”
- 描述：“认识了播报员、了解了他们的技能之后，我们来弄清他们一次到底能记住多少东西。”

**幻灯片 20** — “Claude 的大脑”（现有幻灯片 8）
- 保留。加一句与天气播报员相关的话：“weather-agent 被派发时会得到一个全新的大脑——weather-fetcher 在启动时就被钉入其中。”
- 两张示意图都保留（context-window.jpeg 留在这里）。

**幻灯片 21** — “会话启动时加载什么”（现有幻灯片 9）
- 保留。与天气播报员挂钩：“启动时，Claude *知道* weather-fetcher 的存在（只有描述）。命令真正运行时，完整的技能内容才加载进 agent 的大脑。”
- context.jpg 留在这里。

**幻灯片 22** — “保持大脑清爽”（现有幻灯片 10）
- 保留分叉点表格。

**幻灯片 23** — “如何管理你的上下文”（现有幻灯片 11）
- 保留 `/context`、`/compact`、`/clear` 的操作指引。

---

### 第 4 章：CLAUDE.md（幻灯片 24-29）——“口袋规则手册”

**幻灯片 24** — 章节页（`data-level="claude-md"`，Topic 4）
- 标题：“CLAUDE.md —— 播报员的口袋规则手册”
- 描述：“播报员每次上岗前都会翻一遍它——哪怕他们的大脑一夜之间就会重置。”

**幻灯片 25** — “员工手册”（现有幻灯片 13）
- 保留。更新为天气播报员的设定：CLAUDE.md 是播报员开播前要读的规则手册——“除非被要求，一律用摄氏度播报；务必注明数据来源。”

**幻灯片 26** — “如何创建你的 CLAUDE.md”（现有幻灯片 14）
- 保留 `/init` 的操作指引。

**幻灯片 27** — “让 CLAUDE.md 随每次错误成长”（现有幻灯片 15）
- 保留 Boris 的提示。

**幻灯片 28** — “CLAUDE.md 里写什么”（现有幻灯片 16）
- 保留代码块。加入天气播报员元素：添加一条注释，展示天气相关的规则。

**幻灯片 29** — “CLAUDE.md 如何加载”（现有幻灯片 17）
- 保留。

---

### 第 5 章：Commands + Workflow（幻灯片 30-36）——“触发器”

**幻灯片 30** — 章节页（`data-level="commands"`，Topic 5）
- 标题：“Commands —— 触发器”
- 描述：“一个词启动整条链路。`/weather-orchestrator` → agent → skill → SVG 卡片。”

**幻灯片 31** — “Commands —— 入口”（现有幻灯片 31）
- 保留。很好的引入。已经引用了 weather-orchestrator。

**幻灯片 32** — “如何创建自己的命令”（现有幻灯片 32）
- 保留。代码块里已经是 weather-orchestrator.md。

**幻灯片 33** — Workflow 子章节（原第 33 张，`data-level="workflow"`）
- 把章节编号文字从“Topic 6”改为“把所有环节串起来”
- 保留 `data-level="workflow"`，让进度条充到 100%。
- 标题改为：“Workflow —— 五个部分合在一起”
- 描述：“看着天气播报员示例从一次按键一路跑到 SVG 卡片输出。”

**幻灯片 34** — “Command → Agent → Skill”（现有幻灯片 34）
- 保留代码块流程图。它已经很完美。

**幻灯片 35** — “技能被使用的两种方式”（现有幻灯片 35）
- 保留对比预加载与直接调用的双栏。

**幻灯片 36** — “如何接好自己的工作流”（现有幻灯片 36）
- 保留。它已经在用天气工作流作为示例。

**幻灯片 37** — 结尾（现有幻灯片 37）
- 保留。副标题改为：“五个概念，一个贯穿示例”
- 更新正文，呼应天气播报员这条主线。

---

## 4. 素材复用清单

| 素材 | 当前位置 | 新位置 | 操作 |
|---|---|---|---|
| `context-window.jpeg` | 幻灯片 8（Claude 的大脑） | 幻灯片 20（同样内容，重新编号） | 保留——无需改动 |
| `context.jpg` | 幻灯片 9（会话启动时加载什么） | 幻灯片 21（同样内容，重新编号） | 保留——无需改动 |
| `../../!/claude-jumping.svg` | 幻灯片 1、页眉 | 不变 | 无需操作 |
| `../../!/root/boris-slider.gif` | 幻灯片 2 | 不变 | 无需操作 |

两张上下文示意图都原位保留——包含它们的幻灯片只是重新编号（8→20，9→21）。

---

## 5. 簿记层面的改动

### 新的章节页位置与 `data-level` 赋值

| 幻灯片 | 主题 | `data-level` |
|---|---|---|
| 7 | Agents | `agents` |
| 13 | Skills | `skills` |
| 19 | Context | `context` |
| 25 | CLAUDE.md | `claude-md` |
| 30 | Commands | `commands` |
| 33 | Workflow 子章节 | `workflow` |

### 幻灯片 6 上目录的 `goToSlide` 目标

| 行 | 主题 | 旧目标 | 新目标 |
|---|---|---|---|
| 第 1 行 | Agents | 18 | 7 |
| 第 2 行 | Skills | 24 | 13 |
| 第 3 行 | Context | 7 | 19 |
| 第 4 行 | CLAUDE.md | 12 | 25 |
| 第 5 行 | Commands | 30 | 30 |

### 旅程刻度（不变）

旅程刻度条从上到下的顺序已经是：Workflow、Commands、Skills、Agents、CLAUDE.md、Context。这正好是主线顺序的*倒序*（最上方 = 最高层级 = 最后达成）。无需改动。

### LEVELS 映射（不变）

全部 6 个层级键（`context`、`claude-md`、`agents`、`skills`、`commands`、`workflow`）都保留。不新增也不删除任何键。

---

## 6. 实现方式

HTML 是一个大文件。幻灯片的顺序与新主线不符。最干净的实现方式是：

1. 剪切幻灯片 div 并按新顺序粘贴（7-12 = 原 18-23，13-18 = 原 24-29，19-23 = 原 7-11，24-29 = 原 12-17，30-37 不变）。
2. 按顺序重新编号所有 `data-slide` 属性。
3. 更新章节页幻灯片的 `data-level` 属性。
4. 更新章节页上的章节编号文字和 h1。
5. 更新幻灯片 6 上目录的 `goToSlide` 目标。
6. 更新 Workflow 章节页（原第 33 张）的章节编号文字。
7. 在需要的地方做针对性的内容修改，落实到天气播报员的设定。

幻灯片总数：**37**（不变）。

---

## 7. 模糊之处——无一影响落地

所有模糊之处都已在上面解决。直接进入实现。
