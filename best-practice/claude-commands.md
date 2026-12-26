# 命令最佳实践

![最后更新](https://img.shields.io/badge/Last_Updated-Dec%2026%2C%202026%2011%3A03%20AM%20PKT-white?style=flat&labelColor=555) ![版本](https://img.shields.io/badge/Claude_Code-v2.1.358-blue?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](../implementation/claude-commands-implementation.md)

Claude Code 命令——frontmatter 字段与官方内置斜杠命令。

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
| `name` | string | 否 | `/` 菜单中显示的命令名。默认为目录名 |
| `description` | string | 推荐 | 命令的用途。显示在自动补全中，供 Claude 自动发现时使用。省略时取 markdown 内容的第一个非空行。把主要用例放在最前面：`description` 与 `when_to_use` 合并后的文本在列表中会在 1,536 个字符处被截断 |
| `when_to_use` | string | 否 | Claude 应在何时调用该技能的补充上下文——触发短语或示例请求。在列表中追加在 `description` 之后，同样计入 1,536 字符上限 |
| `argument-hint` | string | 否 | 自动补全时显示的提示，说明期望的参数（如 `[issue-number]`、`[filename] [format]`） |
| `arguments` | string/list | 否 | 命名位置参数，用于在命令内容中做 `$name` 替换。接受空格分隔的字符串或 YAML 列表——名称按顺序映射到参数位置 |
| `disable-model-invocation` | boolean | 否 | 设为 `true` 可阻止 Claude 自动调用此命令，同时也会阻止将其预加载进子代理，并阻止它在以该技能为提示词的会话级定时任务触发时运行。默认：`false` |
| `user-invocable` | boolean | 否 | 设为 `false` 可从 `/` 菜单隐藏——该命令只作为背景知识。你输入 `/name` 时 Claude Code 也不会运行它。默认：`true` |
| `paths` | string/list | 否 | 限制该技能何时激活的 glob 模式。接受逗号分隔的字符串或 YAML 列表。设置后，仅当处理的文件匹配这些模式时 Claude 才会自动加载该技能。写法与路径专属规则相同，相对于你的主工作目录。某些情况下改用 Claude 的当前目录 |
| `allowed-tools` | string/list | 否 | 调用该技能的那一轮中 Claude 无需请求许可即可使用的工具。授权在你发送下一条消息时失效。接受空格或逗号分隔的字符串，或 YAML 列表 |
| `disallowed-tools` | string/list | 否 | 此命令激活期间 Claude Code 会拒绝其调用的工具。用于绝不应调用某些工具的自主型技能。接受空格或逗号分隔的字符串，或 YAML 列表。不带 `context: fork` 时，该限制作用于命令调用之后 Claude 在当前轮次剩余部分发起的调用。只要还有其他工具在，就无法移除 `EndConversation` |
| `model` | string | 否 | 该技能运行时使用的模型。用 `/name` 调用时生效——Claude 自动运行该技能时，会话保持当前模型。配合 `context: fork` 时，作为该次调用 fork 子代理的模型。会话模型在你下一条消息时恢复。接受与 `/model` 相同的取值，或用 `inherit` 保持当前激活的模型。被你组织的 `availableModels` 允许列表排除、或自动模式不支持的取值会被忽略，会话保持当前模型 |
| `effort` | string | 否 | 该技能所在轮次的 effort 级别。仅对当前轮次的剩余部分生效。不会覆盖 `CLAUDE_CODE_EFFORT_LEVEL` 环境变量。配合 `context: fork` 时，设置该次调用 fork 子代理的 effort 级别。取值：`low`、`medium`、`high`、`xhigh`、`max`；可用级别取决于模型 |
| `context` | string | 否 | 设为 `fork` 即在 fork 子代理上下文中运行 |
| `agent` | string | 否 | 设置 `context: fork` 时使用哪种子代理类型 |
| `background` | boolean | 否 | 仅在配合 `context: fork` 时生效。设为 `false` 可在调用该技能的那一轮中等待 fork 子代理的结果，而不是在后台运行。默认：`true` |
| `shell` | string | 否 | `` !`command` `` 代码块使用的 shell——接受 `bash` 或 `powershell`。默认为 `bash`；在无 Git Bash 的 Windows 上默认为 `powershell`。PowerShell 工具在无 Git Bash 的 Windows 上默认开启；有 Git Bash 的 Windows 上，claude.ai 和 Console 账户默认开启；Bedrock、Agent Platform、Foundry 以及 macOS、Linux、WSL 上则需要 `CLAUDE_CODE_USE_POWERSHELL_TOOL=1` |
| `metadata` | object | 否 | 自由格式的 YAML 映射，存放你自己的键值数据，由你自己的工具从 `SKILL.md` 读取。Claude Code 不处理其内容，且会丢弃非映射的值。不要把 `paths` 等保留字段名用作键 |
| `license` | string | 否 | 按 [Agent Skills](https://agentskills.io) 规范说明技能所适用的许可证。Claude Code 接受该字段但不作处理 |
| `compatibility` | string | 否 | 按 [Agent Skills](https://agentskills.io) 规范描述技能的环境要求，例如目标产品或系统前提。最多 500 个字符。Claude Code 接受该字段但不作处理 |
| `hooks` | object | 否 | 技能被调用时 Claude Code 注册、并在此后会话期间保持运行的钩子 |

---

## ![官方](../!/tags/official.svg) **（102）**

| # | 命令 | 标签 | 说明 |
|---|---------|-----|-------------|
| 1 | `/access` | ![认证](https://img.shields.io/badge/Auth-2980B9?style=flat) | 打开一个只读列表，显示你的账户所加入的验证计划，例如 Cyber Verification Program。需要 Claude 订阅和 Claude Code v2.1.334 或更高版本 |
| 2 | `/login` | ![认证](https://img.shields.io/badge/Auth-2980B9?style=flat) | 登录你的 Anthropic 账户 |
| 3 | `/logout` | ![认证](https://img.shields.io/badge/Auth-2980B9?style=flat) | 退出登录你的 Anthropic 账户 |
| 4 | `/setup-bedrock` | ![认证](https://img.shields.io/badge/Auth-2980B9?style=flat) | 通过交互式向导配置 Amazon Bedrock 的认证、区域和模型锁定。在设置 `CLAUDE_CODE_USE_BEDROCK=1` 之前不会出现在命令菜单中；需要输入完整命令。首次使用 Bedrock 的用户也可以从登录界面进入该向导 |
| 5 | `/setup-vertex` | ![认证](https://img.shields.io/badge/Auth-2980B9?style=flat) | 通过交互式向导配置 Google Cloud 的 Agent Platform 认证、项目、区域和模型锁定。在设置 `CLAUDE_CODE_USE_VERTEX=1` 之前不会出现在命令菜单中；需要输入完整命令。首次使用的用户也可以从登录界面进入该向导 |
| 6 | `/upgrade` | ![认证](https://img.shields.io/badge/Auth-2980B9?style=flat) | 在浏览器中打开升级页面以切换到更高的套餐层级。当没有浏览器能打开该页面时（例如通过 SSH），命令会在登录提示上方打印页面 URL。打印 URL 需要 Claude Code v2.1.323 或更高版本 |
| 7 | `/auto-mode-setup` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 根据你的项目和最近的会话起草 `autoMode.environment` 条目，检查草稿后保存到你的用户设置。Pro、Max、Ultra 或 Team 套餐需要 Claude Code v2.1.228 或更高版本，原生 Windows 上需要 v2.1.233 或更高版本。Enterprise 套餐或使用 Claude Console API key 时需要 v2.1.283 或更高版本。如果找不到该命令，请参阅“`/auto-mode-setup` 返回 'Unknown command'”故障排查页面 |
| 8 | `/buddy` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | UTC 时间 12 月 15 日至 1 月 3 日期间，可孵化或挑选一只待在消息框旁的虚拟宠物。需要 Pro、Max 或 Ultra 套餐。在终端中使用需要 Claude Code v2.1.347 或更高版本并开启全屏模式 |
| 9 | `/color [color\|default]` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 为当前会话设置提示词栏颜色。可用颜色：`red`、`blue`、`green`、`yellow`、`purple`、`orange`、`pink`、`cyan`。用 `default` 重置。不带参数运行则随机选一种颜色。连接 Remote Control 时，颜色会同步到 claude.ai/code。在非交互模式（`-p`）下也可用 |
| 10 | `/config [key=value ...]` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 打开设置界面调整偏好。传入 `key=value` 键值对可直接设置，例如 `/config verbose=true`、`/config theme=dark` 或 `/config model=sonnet`。这种形式在非交互模式（`-p`）以及通过 Remote Control 从 Claude 移动应用中同样可用。它无法开启需要在面板中确认的设置项，例如 `autoContinueAtUsageLimit`。运行 `/config --help` 可列出其接受的键。别名：`/settings` |
| 11 | `/focus` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 切换专注视图，只显示你的上一条提示词、一行工具调用摘要（含编辑 diffstat）和最终回复。在终端中，`/focus` 需要全屏渲染，且跨会话持续生效；可在设置中配置 `viewMode` 覆盖它。从 Remote Control 客户端使用时，`/focus` 仅对当前会话生效，且需要 Claude Code v2.1.281 或更高版本 |
| 12 | `/import [codex\|gemini\|cursor] [--dry-run] [--yes]` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 把本机其他编码 agent 的配置（目前支持 OpenAI Codex、Google Gemini CLI 或 Cursor）导入 Claude Code，包括指令文件、MCP 服务器、命令、子代理和技能。在非交互模式（`-p`）下，会列出找到的内容并给出确认导入的命令。`--dry-run` 只预览不写入；`--yes` 跳过交互式选择器。从 Cursor 导入需要 v2.1.265 或更高版本。在 Bedrock、Agent Platform（Vertex）、Foundry、AWS 上的 Claude Platform、Claude apps 网关，或关闭 feature flag 拉取时不可用 |
| 13 | `/keybindings` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 打开你的键盘快捷键配置文件 |
| 14 | `/output-style [style]` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 列出输出风格（output style）或切换到某个风格，例如 `/output-style concise`。需要 Claude Code v2.1.269 或更高版本 |
| 15 | `/permissions` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 管理工具权限的允许、询问和拒绝规则。打开一个交互式对话框，可按作用域查看规则、增删规则、管理工作目录，并查看最近的自动模式拒绝记录。也可以在该对话框的 Auto mode 标签页中查看和编辑自动模式分类器规则。在桌面应用中，请改为编辑设置文件。别名：`/allowed-tools` |
| 16 | `/powerup` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 通过带动画演示的快速互动课程探索 Claude Code 的各项功能 |
| 17 | `/privacy-settings` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 查看和更新你的隐私设置，或获取 claude.ai 上的设置链接。仅对 Pro、Max 和 Ultra 套餐订阅者可用 |
| 18 | `/radio` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 在浏览器中打开 Claude FM lo-fi 电台。没有可用浏览器时会打印流媒体 URL |
| 19 | `/sandbox` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 切换沙箱模式。仅在支持的平台上可用 |
| 20 | `/scroll-speed` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 以交互方式调整鼠标滚轮滚动速度。仅在全屏渲染下可用。JetBrains 终端中不可用 |
| 21 | `/statusline` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 配置 Claude Code 的状态栏（status line）。描述你想要的效果，或不带参数运行以根据你的 shell 提示符自动配置 |
| 22 | `/stickers` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 查询 Claude Code 贴纸是否可领取 |
| 23 | `/terminal-setup` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 在 VS Code、Cursor、Devin Desktop、Alacritty 或 Zed 中安装 Shift+Enter 换行键位。在 Apple Terminal 中请改为关闭提示音。在 iTerm2 中请开启剪贴板访问，以便 `/copy` 正常工作 |
| 24 | `/theme` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 更换颜色主题。包括浅色和深色变体、色盲友好（daltonized）主题、使用终端配色方案的 ANSI 主题、跟随终端明暗模式的 `auto`（匹配终端）选项，以及从 `~/.claude/themes/` 或插件加载的自定义主题。选择“New custom theme…”可创建你自己的主题 |
| 25 | `/tui [classic\|fullscreen]` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 设置终端 UI 渲染器并重启进入。`fullscreen` 启用无闪烁的 alt-screen 渲染器。`default`（v2.1.327 及以上版本中为 `classic`）选择经典渲染器。不带参数时打印当前使用的渲染器 |
| 26 | `/voice [hold\|tap\|off]` | ![配置](https://img.shields.io/badge/Config-F39C12?style=flat) | 开关语音听写，或在特定模式下启用。需要 Claude.ai 账户 |
| 27 | `/autocompact [auto\|<tokens>]` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 设置自动压缩窗口：上下文窗口填充到什么程度时 Claude Code 自动执行压缩。传入大小（如 `500k`），或传 `auto` 恢复针对你的模型调校的默认值。Claude Code 会把该值保存到用户设置并应用于当前会话。不带参数时打开显示当前窗口的对话框。需要 Claude Code v2.1.221 或更高版本 |
| 28 | `/context [all]` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 以彩色网格可视化当前上下文使用情况。显示针对高上下文占用工具、记忆膨胀的优化建议以及容量警告。当对话超出上下文窗口时，输出中会包含警告，说明你超出限制多少以及用哪个命令释放空间。在全屏模式下，`/context` 会折叠逐项明细以保持网格可见。传入 `all` 可展开明细 |
| 29 | `/cost` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | `/usage` 的别名 |
| 30 | `/insights` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 生成一份 HTML 报告，分析这台机器上的 Claude Code 会话，包括你在哪些项目中工作、如何使用 Claude Code、哪里容易出问题，以及值得尝试的功能。云端会话中不可用 |
| 31 | `/rate-limit-options` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 当 claude.ai 用量限制阻断请求时，显示继续工作的几种方式：等待并在限制重置后自动继续、添加用量额度（usage credits），或升级套餐。在你自己的终端碰到限制时，Claude Code 也可能自行打开此菜单。需要 claude.ai 订阅。“等待并继续”选项需要 Claude Code v2.1.234 或更高版本 |
| 32 | `/stats` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | `/usage` 的别名。打开时定位到 Stats 标签页 |
| 33 | `/project [id\|address\|clear] [--save]` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 为本会话的用量报告设置 claude.ai Project。需要 Claude Code v2.1.345 或更高版本，并开启 feature flag 拉取。在 Enterprise 套餐上可用，取决于你组织的数据与合规配置 |
| 34 | `/status` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 在 Status 标签页打开设置界面，显示版本、模型、账户和连接状态。后台会话中 `Session kind` 一行显示 `background job · attached` 或 `background job · unattended`（取决于是否挂接了终端），其他会话显示 `interactive`。Claude 正在响应时也可使用 |
| 35 | `/tags [tag=value ...\|clear]` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 为本会话的用量报告选择最多五个管理员定义的标签。单独运行 `/tags` 可从列表中挑选。需要 Claude Code v2.1.345 或更高版本、登录 claude.ai、开启 feature flag 拉取，以及一个预定义取值且对 **Chats and sessions** 设为 Optional 或 Required 的标签。在 Enterprise 套餐上可用，取决于你组织的数据与合规配置。云端会话中不可用 |
| 36 | `/usage` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 显示会话花费、套餐用量限制和活动统计。在 Pro、Max、Ultra、Team 或 Enterprise 套餐上，包含计入套餐限额的明细。在会追踪支出的 Claude apps 网关后面使用时，显示你经该网关产生的支出。`/cost` 和 `/stats` 是它的别名 |
| 37 | `/usage-credits` | ![上下文](https://img.shields.io/badge/Context-8E44AD?style=flat) | 碰到限额时配置用量额度，或向管理员申请。会在浏览器中打开你的用量额度账单设置；没有账单权限的 Team 和 Enterprise 成员则改为在 CLI 中向管理员发送用量额度申请。没有浏览器可打开时打印 URL，例如通过 SSH 时（需要 Claude Code v2.1.205 或更高版本）。此前为 `/extra-usage` |
| 38 | `/bug [report]` | ![调试](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 报告 bug 或分享你的对话。你可以选择包含多少会话历史，并在发送前通过同意页面确认。以第一方连接登录时，报告会发送给 Anthropic。使用第三方提供商或没有 Anthropic 凭据时，Claude Code 会把报告写入 `~/.claude/feedback-bundles/` 下的本地归档，由你自行转发。在 VS Code 扩展中，会打开扩展自己的反馈对话框（需要 Claude Code v2.1.229 或更高版本）。在 Claude 正在响应时运行，Claude Code 会立即打开对话框。v2.1.232 之前，Claude Code 会把该命令排队到本轮结束后执行。v2.1.212 之前，`/bug` 和 `/share` 是 `/feedback` 的别名。别名：`/share` |
| 39 | `/feedback [report]` | ![调试](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 发送关于 Claude Code 的产品反馈。打开与 `/bug` 相同的对话框，同意步骤、发送规则和轮次中途的行为都一致。关于 Claude 此前保存的反馈草稿，请参阅 SendFeedback 工具行为 |
| 40 | `/heapdump` | ![调试](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 把 JavaScript 堆快照和内存明细写入 `~/Desktop`，用于诊断内存占用过高。Linux 上没有 Desktop 文件夹时写入主目录。不会出现在命令菜单中；需要输入完整命令。不要分享 `.heapsnapshot` 文件——其中包含你的对话内容和凭据。提交 bug 报告时只分享 `-diagnostics.json` 文件 |
| 41 | `/help` | ![调试](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 显示帮助和可用命令 |
| 42 | `/changelog` | ![调试](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 浏览和搜索各版本的发布说明。需要 Claude Code v2.1.345 或更高版本。别名：`/release-notes` |
| 43 | `/tasks` | ![调试](https://img.shields.io/badge/Debug-E74C3C?style=flat) | 查看和管理当前会话中的后台工作，包括已完成的子代理。也可以用 `/bashes` |
| 44 | `/copy [N]` | ![导出](https://img.shields.io/badge/Export-7F8C8D?style=flat) | 把最后一条助手回复复制到剪贴板。传入数字 `N` 可复制倒数第 N 条回复：`/copy 2` 复制倒数第二条。存在代码块或引用块时，会显示交互式选择器，可选择单个块或完整回复。在选择器中按 `w` 可把所选内容写入文件而不是剪贴板，通过 SSH 使用时特别有用 |
| 45 | `/export [filename]` | ![导出](https://img.shields.io/badge/Export-7F8C8D?style=flat) | 把当前对话导出为纯文本。给定文件名时直接写入该文件，v2.1.327 及以上版本会拒绝已存在的文件。不给文件名时打开对话框，可选择复制到剪贴板或保存到文件 |
| 46 | `/agents` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 打印一条提醒：可以让 Claude 创建或管理子代理，或直接编辑 `.claude/agents/` 或 `~/.claude/agents/`。v2.1.197 及更早版本会打开一个交互式界面来创建和管理子代理配置 |
| 47 | `/chrome` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 配置 Claude in Chrome 的设置 |
| 48 | `/hooks` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 查看钩子配置 |
| 49 | `/ide` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 管理 IDE 集成并显示状态 |
| 50 | `/mcp [(reconnect\|enable\|disable) (<server>\|all)]` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 管理 MCP 服务器连接和 OAuth 认证。不带参数运行会打开交互式列表；或传入 `reconnect`、`enable`、`disable` 加服务器名或 `all`，在不打开列表的情况下更改连接状态。`reconnect all` 会重试所有失败或需要认证的服务器。在非交互模式（`-p`）下，不带参数的 `/mcp` 会打印服务器状态的文本摘要 |
| 51 | `/plugin [subcommand]` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 管理 Claude Code 插件。不带参数运行会打开插件菜单；或传入 `list`、`install`、`enable`、`disable` 等子命令直接操作。Claude Code 可能在安装过程中就激活插件；安装摘要会说明是否已激活，或者是否需要运行 `/reload-plugins`。 |
| 52 | `/plugin-authoring` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 加载 Claude 编写 mod 时所用的参考文档。当你要求写 mod 时，Claude 也会自行加载它。这是内置插件提供的一项技能，可在 `/plugin` 中关闭。需要 Claude Code v2.1.287 或更高版本 |
| 53 | `/reload-plugins [--force]` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 重新加载所有已激活的插件以应用待生效的更改，无需重启。报告每个重载组件的数量并标记加载错误。当重载会改变已加载的 MCP 工具并使提示词缓存失效时，命令会警告并跳过，除非传入 `--force`。在非交互模式（`-p`）、Agent SDK 和桌面应用中也可用；在这些环境中，它只对直接输入到会话的内容生效，且不应用插件 MCP 服务器的更改；需要 Claude Code v2.1.260 或更高版本 |
| 54 | `/reload-skills` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 重新扫描技能和命令目录，让会话期间在磁盘上新增或修改的技能无需重启即可使用。报告可用技能的数量以及新增或移除了多少 |
| 55 | `/skill-doctor` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 显示每个技能占用的上下文和使用频率，方便你找出可以关闭的技能。需要 Claude Code v2.1.252 或更高版本，并开启 feature flag 拉取 |
| 56 | `/skills` | ![扩展](https://img.shields.io/badge/Extensions-16A085?style=flat) | 列出可用技能。输入文字可按名称、描述或来源过滤。按 `t` 按 token 数排序。按 `Space` 或 `Enter` 循环切换技能对 Claude 和 `/` 菜单的可见性；`Esc` 保存并关闭。插件技能、设为 `disable-model-invocation: true` 的技能，以及被托管 `skillOverrides` 条目或 `--settings` 参数配置的技能无法切换 |
| 57 | `/memory` | ![记忆](https://img.shields.io/badge/Memory-3498DB?style=flat) | 编辑 `CLAUDE.md` 文件、启用或禁用自动记忆、查看自动记忆条目 |
| 58 | `/advisor [model\|off]` | ![模型](https://img.shields.io/badge/Model-E67E22?style=flat) | advisor 已弃用，自 2027 年 1 月起将关闭。启用或禁用 advisor 工具，它在任务的关键时刻咨询第二个模型获取指引。接受 `fable`、`opus`、`sonnet` 或完整的模型 ID。`fable` 需要 Fable 访问权限 |
| 59 | `/effort [level\|auto\|status\|ultracode [on\|off]]` | ![模型](https://img.shields.io/badge/Model-E67E22?style=flat) | 设置 effort 级别：`low` 到 `xhigh`、`max` 或 `auto`；`status` 打印当前级别。`ultracode` 或 `ultracode on` 为本会话开启 ultracode，`ultracode off` 关闭它；`ultracode` 键会持久保存。`max` 仅对当前会话生效。`on` 和 `off` 参数需要 Claude Code v2.1.284 或更高版本。如果在 Claude 工作时运行 `/effort`，请参阅新级别何时开始生效。v2.1.205 及以上版本支持在 `-p` 中使用 |
| 60 | `/fast [on\|off]` | ![模型](https://img.shields.io/badge/Model-E67E22?style=flat) | 开关 Fast Mode。在 Claude 正在响应时运行，Claude Code 会立即切换 Fast Mode 而不等本轮结束，不过正在运行的那一轮仍按原速度完成。v2.1.242 之前，Claude Code 根据 feature flag 决定是中途执行该命令还是排队到本轮结束，在不拉取 feature flag 的会话中总是排队执行。在 `-p` 非交互模式下的可用性有限。 |
| 61 | `/model [model]` | ![模型](https://img.shields.io/badge/Model-E67E22?style=flat) | 切换 AI 模型并保存为新会话的默认值。对支持的模型，可用左右方向键调整 effort 级别。不带参数时打开选择器；在某一行上按 `s` 可仅对当前会话切换。请参阅新模型何时开始生效。v2.1.242 之前，它可以等待执行。使用 `-p` 时需传入模型参数，且不会保存为你的默认值；需要 v2.1.205 或更高版本 |
| 62 | `/passes` | ![模型](https://img.shields.io/badge/Model-E67E22?style=flat) | 与朋友分享一周免费的 Claude Code。仅当你的账户符合条件时可见 |
| 63 | `/plan [open\|description]` | ![模型](https://img.shields.io/badge/Model-E67E22?style=flat) | 让 Claude 在开始工作前先写一份计划，可在计划模式（plan mode）或侧边栏中进行。传入可选的任务描述即可从该任务开始，例如 `/plan fix the auth bug`。要在侧边栏或编辑器中打开本会话的计划，请在本地终端会话中运行 `/plan open`。当 `/plan open` 使用你的编辑器时，Claude Code 也会开启计划模式 |
| 64 | `/add-dir <path>` | ![项目](https://img.shields.io/badge/Project-27AE60?style=flat) | 添加一个可访问文件的工作目录。输入部分路径可看到匹配的目录建议；按 `Tab` 接受。大多数 `.claude/` 配置不会从添加的目录中读取。大多数网络路径（如 `\\server\share`）无法添加。添加成功后会运行你的 `DirectoryAdded` 钩子。如果在 Claude 正在响应时运行 `/add-dir`，你确认添加后，Claude 的下一次工具调用即可访问该目录 |
| 65 | `/diff` | ![项目](https://img.shields.io/badge/Project-27AE60?style=flat) | 审查工作树中的变更，包括 Claude 到目前为止所做的编辑 |
| 66 | `/init` | ![项目](https://img.shields.io/badge/Project-27AE60?style=flat) | 用 `CLAUDE.md` 指南初始化项目。设置 `CLAUDE_CODE_NEW_INIT=1` 可使用交互式流程，还会引导配置技能、钩子和个人记忆文件。如果 `/init` 发现 OpenAI Codex 或 Google Gemini CLI 的配置，会提议用 `/import` 迁移过来 |
| 67 | `/review [low\|medium\|high\|xhigh\|max\|ultra] [--fix] [--comment] [--include-nits] [--include-pre-existing] [--max-findings n\|all\|default] [--stack] [pr#\|branch\|path]` | ![项目](https://img.shields.io/badge/Project-27AE60?style=flat) | `/code-review` 的别名：审查当前 diff，或你传入的 PR 编号、分支或路径，例如 `/review 1234`，并接受相同的 effort 级别和参数。要做深度云端审查，请使用 `/code-review ultra` |
| 68 | `/security-review` | ![项目](https://img.shields.io/badge/Project-27AE60?style=flat) | 分析当前分支上的变更是否存在安全漏洞。审查你的分支与 origin 默认分支之间的 diff，识别注入、认证问题和数据暴露等风险。需要有 `origin` 远程；如果审查失败并报 `ambiguous argument` 错误，请参阅错误参考文档 |
| 69 | `/ship:review` | ![项目](https://img.shields.io/badge/Project-27AE60?style=flat) | `/code-review` 的别名 |
| 70 | `/team-onboarding` | ![项目](https://img.shields.io/badge/Project-27AE60?style=flat) | 根据你的 Claude Code 使用历史生成团队入职指南。Claude 会分析过去 30 天的会话、命令和 MCP 服务器使用情况，产出一份 markdown 指南，队友可将其作为第一条消息粘贴以快速完成配置。对 Team 和 Enterprise 套餐的 claude.ai 订阅者，还可能返回一个分享链接，队友可在 Claude Code 中直接打开 |
| 71 | `/ultrareview [PR or branch]` | ![项目](https://img.shields.io/badge/Project-27AE60?style=flat) | 在云端沙箱中运行深度多 agent 代码审查。传入 PR 引用可审查该 pull request，或传入基准分支或提交来更改对比基准。首选调用方式是 `/code-review ultra`，`/ultrareview` 是它的别名。Pro、Max 和 Ultra 套餐包含 3 次免费运行，之后需要用量额度 |
| 72 | `/autofix-pr [prompt]` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 启动一个云端会话，监视当前分支的 PR，并在 CI 失败或审查者留言时推送修复。用 `gh pr view` 从你检出的分支检测当前开启的 PR；要监视其他 PR，请先检出其分支。默认会告知云端会话修复每个 CI 失败和审查意见；传入提示词可给它不同的指示，例如 `/autofix-pr only fix lint and type errors`。需要 `gh` CLI 和云端会话访问权限 |
| 73 | `/big-bets [area or idea]` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 启动一个云端会话，找出最能为你赚钱或省钱的工作。正在逐步推出，请查看你的 `/` 菜单中是否有它。需要 Claude Code v2.1.354 或更高版本 |
| 74 | `/desktop` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 在 Claude Code Desktop 应用中继续当前会话。支持的平台、登录方式及其最低版本请参阅 `/desktop` 的要求。别名：`/app` |
| 75 | `/install-github-app` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 为仓库安装 Claude GitHub App，并可选设置 GitHub Actions 工作流和 secrets。会引导你选择仓库并完成集成配置。仅支持 github.com 仓库。当你仓库的 git remote 位于 gitlab.com 或 bitbucket.org 时，命令会打印一条提示并退出，而不是开始设置。要在 GitLab 流水线中运行 Claude Code，请参阅 [GitLab CI/CD](https://code.claude.com/docs/en/gitlab-ci-cd.md) |
| 76 | `/install-slack-app` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 安装 Claude Slack 应用。会打开浏览器完成 OAuth 流程 |
| 77 | `/mobile` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 显示二维码以下载 Claude 移动应用。别名：`/ios`、`/android` |
| 78 | `/remote-control` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 让本会话可从 claude.ai 通过 Remote Control 远程控制。未登录时运行会打印 Remote Control 需要 claude.ai 订阅，并告诉你如何登录。别名：`/rc` |
| 79 | `/remote-env` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 为你从 CLI 启动的云端会话选择默认云端环境 |
| 80 | `/schedule [description]` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 创建、更新、列出或运行云端定时任务，此前称为例程（routine）。Claude 会以对话方式引导你完成设置。可询问某个定时任务近期的运行情况。别名：`/routines` |
| 81 | `/teleport` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 把一个云端会话拉取到本终端。先打开选择器，然后加载对话。也可以用 `/tp`。需要 claude.ai 订阅 |
| 82 | `/web-setup` | ![远程](https://img.shields.io/badge/Remote-5D6D7E?style=flat) | 使用本地 `gh` CLI 凭据连接你的 GitHub 账户，以便使用云端会话 |
| 83 | `/artifacts` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 列出你拥有或与你共享的 artifact，然后可将其附加到会话、在浏览器中打开或复制其链接。在支持 artifact 的地方可用 |
| 84 | `/background [prompt]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 把当前会话分离为后台 agent 运行，释放此终端。传入提示词可在分离前再发送一条指令。用 `claude agents` 监控该会话。要在本会话继续运行的同时把对话复制到新的后台会话，请用 `/fork`。当 `/ship` 或 `/steward` 监视进行中时，请参阅“监视期间的消息”。别名：`/bg` |
| 85 | `/branch [name]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 在当前位置为当前对话创建一个分支，让你可以尝试不同方向而不丢失现有对话。会切换进该分支并保留原对话，可用 `/resume` 返回。要把副本作为独立的后台会话运行而不是切换进去，请用 `/fork`；要把支线任务交给一个能把结果汇报回本对话的子代理，请用 `/subtask` |
| 86 | `/btw [question]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 就当前会话提一个支线问题，不会加入对话 |
| 87 | `/cd <path>` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 把本会话移到新的工作目录，保留对话。输入部分路径可看到匹配的目录建议；按 `Tab` 接受。Claude Code 会从新目录应用哪些内容、`/cd` 与 `/add-dir` 有何区别，请参阅权限指南 |
| 88 | `/clear [name]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 以空上下文开始新对话。传入名称可在 `/resume` 选择器中标记上一个对话。要在继续同一对话的同时释放上下文，请改用 `/compact`。用 `/resume` 恢复上一个对话，或在同一个 Claude Code 进程中从回退菜单的“上一个会话”条目恢复。别名：`/reset`、`/new` |
| 89 | `/compact [instructions]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 通过总结迄今为止的对话来释放上下文。可选传入总结的侧重指令 |
| 90 | `/exit` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 退出 CLI。在已挂接的后台会话中，此命令会分离会话，会话继续运行。别名：`/quit` |
| 91 | `/fork [prompt]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 把当前对话复制到新的后台会话，你在这里继续工作。传入提示词后副本会立即开始处理；不传则在 agent 视图中等待它的第一条提示词。除非副本进行就地编辑，Claude Code 会指示它在修改代码前先创建自己的 worktree；这条隔离指令需要 Claude Code v2.1.221 或更高版本。要把支线任务交给结果会返回本对话的子代理，请用 `/subtask`；要自己切换进副本，请用 `/branch`。关闭 agent 视图时，`/fork` 会改为启动 fork 子代理 |
| 92 | `/goal [condition\|clear]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 设定一个目标：Claude 会跨轮次持续工作，直到条件满足或目标因其他原因解除。不带参数时显示当前或最近达成的目标。`clear`、`stop`、`off`、`reset`、`none` 或 `cancel` 可提前移除生效中的目标 |
| 93 | `/list-agents` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 列出 Claude 可以发消息的子代理、agent 团队成员和其他 Claude Code 会话，以及各自使用的名称。也可以用 `/peers`。团队成员行和显示本会话自身名称的首行需要 v2.1.239 或更高版本。仅在启用跨会话消息的地方可用 |
| 94 | `/notifications` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 列出本会话的通知，例如即将过期的登录或需要登录的 MCP 服务器。正在逐步推出，请查看你的 `/` 菜单中是否有它。需要 Claude Code v2.1.348 或更高版本 |
| 95 | `/recap` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 按需生成当前会话的一行摘要 |
| 96 | `/rename [name]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 重命名当前会话并在提示词栏显示该名称。不传名称时根据对话历史自动生成。在非交互模式（`-p`）下也可用。Claude Code 会把新名称中的控制字符和不可见字符替换为空格，并将名称限制在 200 个字符以内。如果名称去掉不可见字符后为空，Claude Code 会拒绝并报 `That name is empty once invisible characters are removed. Usage: /rename <name>` |
| 97 | `/restart` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 重启 Claude Code 并恢复本会话，同时应用已安装的更新。更新安装完成、页脚提示时运行。需要 Pro、Max 或 Ultra 套餐，以及 macOS 或 Linux 上的原生安装（不支持 WSL）。需要 Claude Code v2.1.288 或更高版本。别名：`/update` |
| 98 | `/resume [session]` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 按 ID 或名称恢复对话，或打开会话选择器。后台会话会带 `bg` 标记出现在选择器中。从选择器或按 ID、名称恢复仍在运行的会话时，会打开那个会话：你的当前对话转入后台，本终端挂接到正在运行的会话。在空提示词处按 `←` 可返回 agent 视图，那里也会列出你刚离开的对话。v2.1.285 之前，Claude Code 会拒绝并让你用 `claude attach` 打开会话或先停止它。别名：`/continue` |
| 99 | `/rewind` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 把对话和/或代码回退到之前的某个时点，或从选定的消息开始总结。请参阅检查点（checkpointing）。别名：`/checkpoint`、`/undo` |
| 100 | `/stop` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 停止你已挂接的后台会话，或你以 peek 回复方式将此命令发送给的后台会话；会话记录（transcript）和任何 worktree 都会保留。只想分离而不停止，请用 `/exit` 或按 `←` |
| 101 | `/subtask <task>` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 启动一个 fork 子代理：一个继承完整对话的后台子代理，在你继续工作的同时处理该任务。完成后其结果会返回本对话。要把对话复制到独立的后台会话，请改用 `/fork`。关闭 agent 视图时，`/subtask` 不可用，`/fork` 会改为启动 fork 子代理 |
| 102 | `/workflows` | ![会话](https://img.shields.io/badge/Session-4A90D9?style=flat) | 打开工作流进度视图，查看、暂停、恢复或保存运行中和已完成的工作流 |

捆绑技能（如 `/debug`）也可能出现在斜杠命令菜单中，但它们不是内置命令。

---

## 来源

- [Claude Code 命令](https://code.claude.com/docs/en/commands)
- [Claude Code 交互模式](https://code.claude.com/docs/en/interactive-mode)
- [Claude Code CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
