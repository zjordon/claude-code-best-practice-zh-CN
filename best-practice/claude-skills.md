# 技能（skill）最佳实践

![最后更新](https://img.shields.io/badge/Last_Updated-Dec%2024%2C%202026%2010%3A02%20AM%20PKT-white?style=flat&labelColor=555) ![版本](https://img.shields.io/badge/Claude_Code-v2.1.358-blue?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](../implementation/claude-skills-implementation.md)

Claude Code 技能（skill）——frontmatter 字段与官方内置技能。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## frontmatter 字段（20）

| 字段 | 类型 | 必填 | 说明 |
|-------|------|----------|-------------|
| `name` | string | 否 | 显示名称和 `/slash-command` 标识。省略时默认取目录名 |
| `description` | string | 推荐 | 技能的用途说明。显示在自动补全中，供 Claude 自动发现时使用 |
| `when_to_use` | string | 否 | Claude 何时应调用该技能的补充上下文——触发短语和示例请求。在技能列表中追加在 `description` 之后，计入 1,536 字符上限 |
| `argument-hint` | string | 否 | 自动补全时显示的参数提示（例如 `[issue-number]`、`[filename]`） |
| `arguments` | string/list | 否 | 具名位置参数，用于在技能内容中做 `$name` 替换。接受空格分隔的字符串或 YAML 列表——名称按顺序对应参数位置 |
| `disable-model-invocation` | boolean | 否 | 设为 `true` 可阻止 Claude 自动调用这个技能 |
| `user-invocable` | boolean | 否 | 设为 `false` 可从 `/` 菜单中隐藏——技能只作为背景知识存在，供 agent 预加载使用 |
| `allowed-tools` | string/list | 否 | 技能生效期间无需权限确认即可使用的工具 |
| `disallowed-tools` | string/list | 否 | 技能生效期间从 Claude 可用工具池中移除的工具（例如在后台循环中禁用 `AskUserQuestion`）。接受空格/逗号分隔的字符串或 YAML 列表——限制在下一条消息时解除 |
| `model` | string | 否 | 技能运行时使用的模型（例如 `haiku`、`sonnet`、`opus`） |
| `effort` | string | 否 | 被调用时覆盖模型的 effort 级别（`low`、`medium`、`high`、`xhigh`、`max`） |
| `context` | string | 否 | 设为 `fork` 可在隔离子代理上下文中运行该技能 |
| `agent` | string | 否 | 设置 `context: fork` 时使用的子代理类型（默认：`general-purpose`） |
| `background` | boolean | 否 | 仅在 `context: fork` 时生效。设为 `false` 可在调用轮次中等待分叉子代理的结果，而不是在后台运行（默认：`true`）。需要 v2.1.218+ |
| `hooks` | object | 否 | 作用域限定于这个技能的生命周期钩子 |
| `paths` | string/list | 否 | 限制技能自动激活时机的 Glob 模式。接受逗号分隔的字符串或 YAML 列表——只有处理匹配的文件时，Claude 才会加载该技能 |
| `shell` | string | 否 | `` !`command` `` 块使用的 shell——`bash`（默认）或 `powershell`。需要 `CLAUDE_CODE_USE_POWERSHELL_TOOL=1` |
| `metadata` | YAML map | 否 | 自由格式的 YAML 映射，存放你自己的键值数据（例如授权或目录字段），由你自己的工具从 `SKILL.md` 读取。Claude Code 不会处理其内容；不是映射的值会被丢弃。不要复用 frontmatter 字段名（例如 `paths`）作为键 |
| `license` | string | 否 | 覆盖该技能的许可证。属于 [Agent Skills](https://agentskills.io) 规范的一部分。Claude Code 接受该字段但不处理它 |
| `compatibility` | string | 否 | 技能的环境要求（最多 500 字符），例如目标产品或系统前提条件。属于 [Agent Skills](https://agentskills.io) 规范的一部分。Claude Code 接受该字段但不处理它 |

---

## ![官方](../!/tags/official.svg) **（31）**

| # | 技能 | 说明 |
|---|-------|-------------|
| 1 | `code-review` | 以选定的 effort 级别审查当前 diff 中的正确性 bug（low/medium：发现更少但置信度高；high→max：覆盖更广）——`--comment` 会把发现作为行内 PR 评论发布 |
| 2 | `batch` | 跨多个文件批量执行命令 |
| 3 | `debug` | 调试失败的命令或代码问题 |
| 4 | `loop` | 按周期性间隔运行提示词或斜杠命令（最长 3 天） |
| 5 | `claude-api` | 使用 Claude API 或 Anthropic SDK 构建应用——在导入 `anthropic` / `@anthropic-ai/sdk` 时触发 |
| 6 | `fewer-permission-prompts` | 扫描会话记录，找出常见的只读 Bash/MCP 调用，并把按优先级排序的允许列表加入 `.claude/settings.json`，以减少权限确认提示 |
| 7 | `run` | 启动并操作项目的应用，亲眼看到改动在真实应用中生效（而不只是测试）。需要 v2.1.145 |
| 8 | `verify` | 构建并运行应用，确认代码改动达到预期效果，而不退回到测试或类型检查。需要 v2.1.145 |
| 9 | `run-skill-generator` | 教会 `/run` 和 `/verify` 如何构建和启动项目——把每个项目的启动配方记录在 `.claude/skills/run-<name>/` 中。需要 v2.1.145 |
| 10 | `simplify` | 审查改动代码中的清理机会（复用、简化、效率、抽象层级），四个审查 agent 并行工作。从 v2.1.154 起，它**不再**查找正确性 bug——那请用 `/code-review` |
| 11 | `design` | 把 UI 稿、屏幕流程、落地页或海报起草为同一画布上的画板（artboard），并发布为一个 artifact，运行的是 Claude Design 编辑器的研究预览版。在账户启用了保存功能的情况下，画板可在画布上编辑并保存发布新版本；否则只能查看并导出为 PNG 或 PDF。需要 artifact 可用的会话。在 Anthropic API 上可用；在 Amazon Bedrock、Google Cloud Agent Platform 和 Microsoft Foundry 上不可用。引入于 v2.1.234 |
| 12 | `design-sync` | 转换你仓库的 React 设计系统并上传到 Claude Design——可为设计系统命名（例如 `/design-sync Acme DS`）。首次同步会校验每个组件，在大型仓库上可能耗时数小时。仅在 Anthropic API 上可用（在 Bedrock、Google Cloud Agent Platform 和 Microsoft Foundry 上不可用）。独立的 Claude Design 将于 2026 年 12 月 14 日关闭 |
| 13 | `dataviz` | 设计图表、图形和仪表板，内置配色校验器，产出无障碍、风格一致的可视化——在请求任何图表、图形、绘图或数据可视化（无论输出媒介）时触发。引入于 v2.1.198 |
| 14 | `doctor` | 为你的 Claude Code 配置做安装/健康检查。是唯一不受 `disableBundledSkills` 影响的内置技能——即使该设置开启也仍可键入调用。在 v2.1.205 中从内置命令重新归类为内置技能 |
| 15 | `review` | 对 GitHub PR 做快速的单遍只读审查。要多 agent 深度审查，请改用 `/code-review <level> <pr#>`。v2.1.186–v2.1.201 期间使用 `/code-review medium` 引擎；v2.1.202 恢复为快速单遍审查。自 v2.1.108 起可通过 Skill 工具调用 |
| 16 | `security-review` | 审查当前 diff 中的安全漏洞并给出修复建议。传入 `--fix` 应用发现的问题，或传 `--comment` 把它们发布为行内 GitHub PR 评论。自 v2.1.108 起可通过 Skill 工具调用 |
| 17 | `workflow-authoring` | 加载编写动态工作流脚本的参考资料：脚本 API、恢复（resume）行为、质量模式和完整示例。Claude 通常会在写脚本前自行加载它。仅在启用动态工作流时可用。需要 v2.1.248 |
| 18 | `skill-doctor` | 报告哪些已加载的技能从未被使用、各自占用多少上下文，方便你裁剪。引入于 v2.1.261 |
| 19 | `update-config` | 通过 `settings.json` 配置 Claude Code harness——描述任意设置变更（放行某个命令、设置环境变量、添加钩子），Claude 会编辑对应的设置文件；主题或模型等简单选项请改用 `/config` |
| 20 | `slides` | 根据你的简报生成新的演示文稿，作为 Claude Slides artifact（例如 `/slides a quarterly review for the sales team`） |
| 21 | `artifact-capabilities` | 加载已发布 artifact 可用运行时能力的参考资料，例如调用连接器或提供文件下载，包括你的账户拥有哪些能力。Claude 通常会在构建用到这些能力的页面前自行加载。在 artifact 可用的地方均可用 |
| 22 | `artifact-diagramming` | 加载 artifact 的图表绘制指南：什么时候图有帮助、画什么，以及如何编写在浅色和深色主题下都清晰易读的内联 SVG。当 artifact 中画图有帮助时，Claude 通常会自行加载。需要 v2.1.221+ |
| 23 | `claude-in-chrome` | 通过 Claude in Chrome 让 Claude 在你的浏览器中执行任务（测试页面、填写表单、读取控制台日志）。在启用 Chrome 集成时可用（例如 `claude --chrome`） |
| 24 | `artifact-design` | 加载已发布 artifact 页面的设计指南和基础知识——布局、主题、尺寸和文字风格。Claude 通常会在构建任何 artifact 前自行加载。引入于 v2.1.281 |
| 25 | `plugin-authoring` | 制作 mod——对 Claude 自身界面或行为的改动，例如活动窗格或面板、提示词上方的横条、状态栏、toast 通知、斜杠命令，或针对工具调用和提示词的钩子。用于制作、修改或调试 mod 或其钩子模块。需要 v2.1.287+ |
| 26 | `ship` | 提交并推送你的工作，创建 GitHub PR（如果分支上还没有），然后审查改动。Claude 会在本会话中盯着这个 PR，针对审查反馈和失败的检查推送修复。`/ship stop` 结束监控。用法：`/ship [level] [pr] [+bot]` |
| 27 | `steward` | 在本会话中盯着你已打开的 GitHub PR，针对审查反馈和失败的检查推送修复，但不做 `/ship` 先行的初始审查。`/steward stop` 结束监控。别名：`/ship:steward`。用法：`/steward [pr] [+bot]` |
| 28 | `claude-approvals` | 编辑、解释或调优 Claude Approvals 策略文件或分类器。用法：`/claude-approvals [what to change or explain]`。需要 v2.1.331+ |
| 29 | `motion` | 根据你的简报生成新动画，作为 Claude Motion artifact（例如 `/motion an explainer of how our deploy pipeline works`）。仅在本地桌面应用会话和 Anthropic 托管的云会话中可用；终端和 IDE 扩展中不可用。需要 Motion 模板可用的 Team 或 Enterprise 账户。需要 v2.1.323+ |
| 30 | `whiteboard` | 根据你的简报生成新白板，作为 Claude Whiteboards artifact（例如 `/whiteboard a service map of the checkout flow`）。需要 artifact 可用的会话且已启用 Whiteboards 模板；组织关闭该模板时会被隐藏。需要 v2.1.323+ |
| 31 | `eval-builder` | 用仓库过去的 bug 测试 `/code-review`，并根据结果调优 `REVIEW.md`；也可以测试 Claude Approvals 自定义分类器。需要登录 Claude 订阅账户，且需要 v2.1.346+ |

另见：[官方技能仓库](https://github.com/anthropics/skills/tree/main/skills)，其中有社区维护的可安装技能。

---

## 来源

- [Claude Code 技能 — 官方文档](https://code.claude.com/docs/en/skills)
- [monorepo 中的技能发现](../reports/claude-skills-for-larger-mono-repos.md)
- [Claude Code CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
