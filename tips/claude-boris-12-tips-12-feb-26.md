# 定制 Claude Code 的 12 种方式——来自 Boris Cherny 的技巧

本文汇总了 Claude Code 创造者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 2 月 12 日分享的定制技巧。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

Boris Cherny 强调，可定制性是工程师最爱 Claude Code 的一点——钩子、插件、LSP、MCP、技能、effort、自定义 agent、状态栏、输出风格等等。他分享了开发者与团队正在用来定制自己环境的 12 种实用方式。

<a href="https://x.com/bcherny/status/2021699851499798911"><img src="assets/boris-26-2-12/0.webp" alt="Boris Cherny intro tweet" width="50%" /></a>

---

## 1/ 配置你的终端

配置好终端，获得最佳的 Claude Code 体验：

- **主题**：运行 `/config` 设置浅色/深色模式
- **通知**：为 iTerm2 启用通知，或使用自定义通知钩子
- **换行**：如果在 IDE 终端、Apple Terminal、Warp 或 Alacritty 里使用 Claude Code，运行 `/terminal-setup` 启用 shift+enter 换行（这样就不用输入 `\` 了）
- **Vim 模式**：运行 `/vim`

<a href="https://x.com/bcherny/status/2021699859359883608"><img src="assets/boris-26-2-12/1.webp" alt="Configure your terminal" width="50%" /></a>

---

## 2/ 调整 effort 级别

运行 `/model` 选择你偏好的 effort 级别：

- **低**——更少 token，响应更快
- **中**——行为均衡
- **高**——更多 token，更聪明

Boris 的偏好：一律用高。

<a href="https://x.com/bcherny/status/2021699860869902424"><img src="assets/boris-26-2-12/2.webp" alt="Adjust effort level" width="50%" /></a>

---

## 3/ 安装插件、MCP 和技能

插件让你能安装 LSP（每种主流语言都有）、MCP、技能、agent 和自定义钩子。

从 Anthropic 官方插件市场安装，或者为公司创建自己的插件市场。把 `settings.json` 提交进代码库，就能为团队自动添加这些插件市场。

运行 `/plugin` 开始使用。

<a href="https://x.com/bcherny/status/2021699862522364149"><img src="assets/boris-26-2-12/3.webp" alt="Install Plugins, MCPs, and Skills" width="50%" /></a>

---

## 4/ 创建自定义 agent

把 `.md` 文件放进 `.claude/agents` 就能创建自定义 agent。每个 agent 可以有自定义名称、颜色、工具集、预先允许和预先禁止的工具、权限模式和模型。

你也可以用 `"agent"` 字段（配置在 `settings.json` 里）或 `--agent` 参数，为主会话设置默认 agent。

运行 `/agents` 开始使用。

<a href="https://x.com/bcherny/status/2021700144039903699"><img src="assets/boris-26-2-12/4.webp" alt="Create custom agents" width="50%" /></a>

---

## 5/ 预先批准常用权限

Claude Code 的权限系统综合了提示词注入检测、静态分析、沙箱隔离和人工监督。

开箱即用时，只有少量安全的命令被预先批准。要预先批准更多，运行 `/permissions`，把它们加进允许和阻止列表，并提交到团队的 `settings.json` 里。

支持完整的通配符语法——例如 `Bash(bun run *)` 或 `Edit(/docs/**)`。

<a href="https://x.com/bcherny/status/2021700332292911228"><img src="assets/boris-26-2-12/5.webp" alt="Pre-approve common permissions" width="50%" /></a>

---

## 6/ 启用沙箱

选择启用 Claude Code 的开源沙箱运行时，在提升安全性的同时减少权限确认提示。

运行 `/sandbox` 启用。沙箱在你的本机上运行，同时支持文件与网络隔离。

<a href="https://x.com/bcherny/status/2021700506465579443"><img src="assets/boris-26-2-12/6.webp" alt="Enable sandboxing" width="50%" /></a>

---

## 7/ 添加状态栏

自定义状态栏就显示在输入框正下方，展示模型、目录、剩余上下文、费用，以及你工作时想看到的任何其他信息。

每位团队成员都可以有不一样的 statusline。用 `/statusline` 让 Claude 根据你的 `.bashrc`/`.zshrc` 生成一个。

<a href="https://x.com/bcherny/status/2021700784019452195"><img src="assets/boris-26-2-12/7.webp" alt="Add a status line" width="50%" /></a>

---

## 8/ 自定义按键绑定

Claude Code 里的每一个按键绑定都可以自定义。运行 `/keybindings` 重新映射任意按键。设置支持实时重载，立刻就能试出新手感。

<a href="https://x.com/bcherny/status/2021700883873165435"><img src="assets/boris-26-2-12/8.webp" alt="Customize your keybindings" width="50%" /></a>

---

## 9/ 设置钩子

钩子让你以确定性的方式挂载到 Claude 的生命周期上：

- 自动把权限确认请求路由到 Slack 或 Opus
- 在 Claude 走到一轮末尾时推它继续前进（你甚至可以启动一个 agent，或者用一段提示词来决定 Claude 是否应该继续）
- 对工具调用做前置或后置处理，比如加上你自己的日志

让 Claude 帮你加一个钩子，就能上手。

<a href="https://x.com/bcherny/status/2021701059253874861"><img src="assets/boris-26-2-12/9.webp" alt="Set up hooks" width="50%" /></a>

---

## 10/ 自定义 spinner 动词

自定义你的 spinner 动词：可以往默认列表里添加，也可以用自己的动词替换它。把 `settings.json` 提交进版本控制，就能和团队共享这些动词。

<a href="https://x.com/bcherny/status/2021701145023197516"><img src="assets/boris-26-2-12/10.webp" alt="Customize your spinner verbs" width="50%" /></a>

---

## 11/ 使用输出风格

运行 `/config` 设置一种输出风格，让 Claude 用不同的语气或格式来回答。

- **讲解（Explanatory）**——推荐在熟悉新代码库时使用，让 Claude 在干活的同时讲解框架和代码模式
- **学习（Learning）**——让 Claude 手把手指导你完成代码改动
- **自定义（Custom）**——创建自定义输出风格来调整 Claude 的语气

<a href="https://x.com/bcherny/status/2021701379409273093"><img src="assets/boris-26-2-12/11.webp" alt="Use output styles" width="50%" /></a>

---

## 12/ 万物皆可定制！

Claude Code 开箱即用就很好，但如果你要定制，就把 `settings.json` 提交进 git，让团队也从中受益。配置支持多个层级：

- 针对整个代码库
- 针对某个子目录
- 只针对你自己
- 通过全企业范围的策略

有 37 项设置和 84 个环境变量（用 `"env"` 字段写进你的 `settings.json`，免得写包装脚本），你想要的任何行为多半都能配置出来。

<a href="https://x.com/bcherny/status/2021701636075458648"><img src="assets/boris-26-2-12/12.webp" alt="Customize all the things" width="50%" /></a>

---

## 参考资料

- [Boris Cherny (@bcherny) 在 X 上——2026 年 2 月 12 日](https://x.com/bcherny)
- [Claude Code 终端设置文档](https://code.claude.com/docs/en/terminal)
- [Claude Code 插件与发现文档](https://code.claude.com/docs/en/discover-plugins)
- [Claude Code 子代理文档](https://code.claude.com/docs/en/sub-agents)
- [Claude Code 权限文档](https://code.claude.com/docs/en/permissions)
- [Claude Code 沙箱文档](https://code.claude.com/docs/en/sandbox)
- [Claude Code 状态栏文档](https://code.claude.com/docs/en/statusline)
- [Claude Code 快捷键文档](https://code.claude.com/docs/en/keybindings)
- [Claude Code 钩子参考](https://code.claude.com/docs/en/hooks)
- [Claude Code 输出风格文档](https://code.claude.com/docs/en/output-styles)
- [Claude Code 设置文档](https://code.claude.com/docs/en/settings)
