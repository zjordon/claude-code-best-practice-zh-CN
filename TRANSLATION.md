# 翻译说明

本仓库是 [shanraisshan/claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice) 的非官方简体中文翻译，与原作者 Shayan Rais 和 Anthropic 都没有关系。上游采用 MIT 许可，本仓库原样保留了它的 `LICENSE`。

## 收录了什么

只翻译了面向读者的核心手册，目录结构与上游保持一致：

| 位置 | 文件数 | 内容 |
| --- | --- | --- |
| `README.md` | 1 | 总览：概念表、工作流、技巧、报告入口 |
| `best-practice/` | 8 | 各功能的最佳实践参考（设置、命令、技能、子代理、MCP、记忆、CLI 参数） |
| `reports/` | 11 | 专题分析报告 |
| `tips/` | 9 | Boris Cherny、Thariq 等人发言的整理 |
| `implementation/` | 6 | 功能实现示例 |
| `orchestration-workflow/` | 2 | 编排工作流说明 |
| `tutorial/` | 5 | 安装上手教程 |
| `development-workflows/` | 13 | RPI 工作流与跨模型工作流 |
| `agent-teams/` | 8 | agent 团队示例 |

当前对应的上游 commit 见 [SYNC.md](SYNC.md)。

## 没有收录什么

- `videos/`：8 篇播客的自动字幕逐字稿。它们是第三方节目的内容，版权不在上游作者手里，MIT 许可覆盖不到。README 的视频表格保留了，链接直接指向原视频。
- `reports/claude-spinner-verbs-and-tips.md`：文件自述内容是从 Claude Code 的二进制里提取的，该产品并非开源。
- `changelog/`：上游自己的维护日志，每天都在追加，对读者价值不大。
- `presentation/`、`video-studio/`：作者的幻灯片和视频工程。
- `.claude/`、`.codex/`、`CLAUDE.md`：上游用来维护仓库的自动化配置。

正文里指向这些内容的链接，都改成了指向上游仓库的绝对地址，所以不会出现点不开的死链。

## 和上游不一样的地方

**移除的内容**（都在 `README.md`，由 `config/overrides.json` 按内容定位并执行）：

- 页首的 “Supported by” 赞助位（Disrupt、Articos），换成了译本声明。
- “Sponsor My Work” 一节：赞助链接和 header 广告位招租。
- “Extras” 一节：作者的个人资质徽章、培训链接和 WhatsApp 社群。
- 留言邮箱改成了指向上游的 issue。

移除的行用 `<!-- zh-CN: 已移除 -->` 注释占位，所以译文和上游仍然是逐行对应的。

**保留的内容**：正文里每条技巧的来源徽章和原推链接、star 数、徽章时间戳都照原样保留。页首 “updated with Claude Code” 徽章显示的是上游的更新时间。上游的 GitHub Trending 徽章、Star History 曲线和 “其他仓库” 一节（作者的其他仓库）也保留了，它们说的是上游的情况。

**修正的内容**：

- 上游有四处页内锚点是坏的（见 [上游自身的问题](#上游自身的问题) 已修正的部分），中文版按 `config/anchor-fixes.json` 改正了链接，并给目标标题补上锚点。
- README 的一级标题改成了中文，口号里的 “practice makes claude perfect” 意译为“练得越多，Claude 越完美”。
- README 概念表里只写英文的功能名，补了中文对照，如“远程控制（Remote Control）”。正文里这些功能名仍然保留英文。
- 中文语境里的引号统一用弯引号 “ ”。

**没有翻译的内容**：徽章和章节标题图片里的英文是画在 SVG 里的，目前没有翻译。整行只有 HTML 标签或图片的行（比如推文截图的 `alt` 说明）也保持原样。代码块里作为示例的英文提示词和消息模板同样原样保留。

## 翻译原则

- **逐行对齐**：每个译文文件与上游同名文件行数相同，第 N 行对应第 N 行。这是同步上游的基础，由 `node scripts/check-translation.mjs` 逐行校验。
- **原样保留**：围栏代码块、行内代码、链接和图片地址、HTML 标签、锚点、文件路径、命令、配置键和取值。frontmatter 里只有 `description` 和 `argument-hint` 的值会翻译。
- **术语统一**：见 [GLOSSARY.md](GLOSSARY.md)。
- **文风**：自然、简洁的简体中文，不逐词直译，不省略也不扩写，不加译者注。
- **引号**：中文语境里用弯引号 “ ”，写法见术语表的“标点与语气”。
- **标题译成中文后锚点会变**：被链接引用的标题，后处理会给它补上原来的锚点，所以上游的 `#锚点` 链接在这里照样可用。

## 上游自身的问题

**已修正**。下面四处页内锚点在上游就是坏的，点开对不上标题。中文版按 `config/anchor-fixes.json` 改正了：

- `README.md` 指向 `#-tips-and-tricks` 和 `#-tips-and-tricks-83` 的两个链接，对应的标题现在是 “TIPS AND TRICKS (84)”。
- `README.md` 指向 `best-practice/claude-settings.md#plans-directory`，实际的标题是 “Plans & Memory Directories”。
- `best-practice/claude-cli-startup-flags.md` 指向 `./claude-settings.md#environment-variables`，实际的标题是 “environment-variables-via-env”。

**如实保留**：

- `reports/claude-usage-and-rate-limits.md` 里的 `claude-cli-startup-flags.md` 少写了 `../best-practice/`，是个打不开的相对链接。
- 个别文件有未配对的代码围栏、缺行尾竖线的表格行等排版问题，译文按原样对齐，没有替上游改。

## 关于翻译质量

译文由模型完成，并经过了逐行的结构校验：代码、链接、表格、标签都没有被改动。结构校验管不了语义，译文没有经过人工逐句审校。发现问题欢迎提 issue 或 PR，修改时请遵守上面的翻译原则，改完运行 `node scripts/postprocess.mjs && node scripts/check-translation.mjs`。

## 许可

上游以 MIT 许可发布，翻译属于它允许的修改和再分发。本仓库的译文同样按 MIT 许可提供，署名归上游作者。
