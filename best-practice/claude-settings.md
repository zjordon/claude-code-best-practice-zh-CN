# 设置最佳实践

![最近更新](https://img.shields.io/badge/Last_Updated-Nov%2011%2C%202026%2010%3A47%20AM%20PKT-white?style=flat&labelColor=555) ![版本](https://img.shields.io/badge/Claude_Code-v2.1.322-blue?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.claude/settings.json)

本文全面介绍 Claude Code `settings.json` 文件中所有可用的配置项。截至 v2.1.322，Claude Code 提供 **249+ 个设置项**和 **403+ 个环境变量**（用 `"env"` 字段写进 `settings.json` 即可，避免使用包装脚本）。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 目录

1. [设置层级](#settings-hierarchy)
2. [核心配置](#core-configuration)
3. [权限](#permissions)
4. [钩子](#hooks)
5. [MCP 服务器](#mcp-servers)
6. [沙箱](#sandbox)
7. [插件](#plugins)
8. [模型配置](#model-configuration)
9. [显示与 UX](#display--ux)
10. [AWS 与云凭证](#aws--cloud-credentials)
11. [环境变量](#environment-variables-via-env)
12. [实用命令](#useful-commands)

---

## <a id="settings-hierarchy"></a>设置层级

设置按优先级从高到低的顺序生效：

| 优先级 | 位置 | 作用域 | 是否共享？ | 用途 |
|----------|----------|-------|---------|---------|
| 1 | 托管设置（managed settings） | 组织 | 是（由 IT 部署） | 不可被覆盖的安全策略 |
| 2 | 命令行参数 | 会话 | 不适用 | 临时性的单会话覆盖 |
| 3 | `.claude/settings.local.json` | 项目 | 否（被 git 忽略） | 项目内的个人设置 |
| 4 | `.claude/settings.json` | 项目 | 是（已提交） | 团队共享设置 |
| 5 | `~/.claude/settings.json` | 用户 | 不适用 | 全局个人默认值 |

**托管设置**由组织强制执行，不能被包括命令行参数在内的任何其他层级覆盖。交付方式：
- **服务器托管**设置（远程下发）
- **MDM 描述文件** — macOS 上位于 `com.anthropic.claudecode` 的 plist
- **注册表策略** — Windows 的 `HKLM\SOFTWARE\Policies\ClaudeCode`（管理员）和 `HKCU\SOFTWARE\Policies\ClaudeCode`（用户级，策略优先级最低）
- **文件** — `managed-settings.json` 和 `managed-mcp.json`（macOS：`/Library/Application Support/ClaudeCode/`，Linux/WSL：`/etc/claude-code/`，Windows：`C:\Program Files\ClaudeCode\`）
- **Drop-in 目录** — `managed-settings.d/` 与 `managed-settings.json` 并列放置，用于存放彼此独立的策略片段（v2.1.83）。遵循 systemd 的惯例：先合并 `managed-settings.json` 作为基础，再把 drop-in 目录中的所有 `*.json` 文件按字母排序依次合并到其上。标量值：后合并的文件覆盖先合并的；数组：拼接并去重；对象：深度合并。以 `.` 开头的隐藏文件会被忽略。可用数字前缀控制合并顺序（如 `10-telemetry.json`、`20-security.json`）

在托管层内部，优先级为：服务器托管 > MDM/操作系统级策略 > 基于文件的配置（`managed-settings.d/*.json` + `managed-settings.json`）> HKCU 注册表（仅 Windows）。对大多数键而言只有一个托管来源生效；各来源不会跨层合并。在基于文件的层级内部，drop-in 文件与基础文件会合并在一起。

**例外 —— 管理员来源的并集键：**只要*任意一个*管理员控制的托管来源设置了以下键，它们就会生效，而不仅限于最终胜出的来源：`sandbox.network.allowManagedDomainsOnly`、`sandbox.network.allowedDomains`（当设置了 `allowManagedDomainsOnly` 时）、`sandbox.filesystem.allowManagedReadPathsOnly`、`sandbox.filesystem.allowRead`（当设置了 `allowManagedReadPathsOnly` 时）、`allowAllClaudeAiMcps`、`sandbox.bwrapPath`、`sandbox.socatPath`、`forceRemoteSettingsRefresh`，以及 `env`（它在所有管理员来源之间**按键**合并，而不是整体采用优先级最高来源的对象）。

> **注意：**自 v2.1.75 起，已弃用的 Windows 回退路径 `C:\ProgramData\ClaudeCode\managed-settings.json` 已被移除。请改用 `C:\Program Files\ClaudeCode\managed-settings.json`。

> **注意（v2.1.126）：**`/config` 现在会把更改持久化到 `~/.claude/settings.json`，而不是只保存在内存中。通过交互式 Config 界面所做的修改在重启后依然保留。

**仅托管设置可用的策略键：**

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `parentSettingsBehavior` | string | `"first-wins"` | 控制由嵌入宿主进程（SDK 父进程）以编程方式提供的托管设置，在同时存在管理员部署的托管层时是否生效。`"first-wins"`：丢弃父进程提供的设置，只应用管理员层。`"merge"`：父进程提供的设置在管理员层之下生效，并经过过滤，只能**收紧**策略而不能放宽。需要 v2.1.133+ |
| `policyHelper` | object | - | 由管理员部署的可执行文件，在启动时动态计算托管设置。对象结构：`{path: string, timeoutMs?: number, refreshIntervalMs?: number}` — `path` 指向辅助程序的可执行文件；`timeoutMs` 限制等待时长（省略或设为 `0` 表示不限制）；`refreshIntervalMs` 控制会话开始时是否重新运行（省略表示仅在启动时运行，`0` 表示禁用，其他取值必须 ≥ `60000`）。只在来自 MDM 或系统 `managed-settings.json` 文件时才被认可（用户/项目设置中从不生效）。**配置后，`policyHelper` 的输出是唯一生效的托管来源——该次运行会忽略其他托管层来源（服务器托管、MDM、文件）。**需要 v2.1.136+ |
| `requiredMinimumVersion` | string | - | **（仅托管设置）**当已安装版本低于此下限时，阻止 Claude Code 启动。CLI 会报错退出，提示用户升级。与 `minimumVersion`（控制自动更新的版本下限）互补——这个键在启动时强制执行。示例：`"2.1.163"` |
| `requiredMaximumVersion` | string | - | **（仅托管设置）**当已安装版本超过此上限时，阻止 Claude Code 启动。版本过新时 CLI 会报错退出。与 `requiredMinimumVersion` 搭配使用，可在托管环境中锁定特定的版本范围。示例：`"2.1.165"` |
| `browserExternalPageTools` | string | - | **（仅托管设置）**设为 `"disabled"` 可阻止 Claude 使用工具读取或操作桌面应用浏览器面板中的外部页面。用户仍可自行导航到外部网站，本地开发服务器预览不受影响 |
| `disableBrowserExternalNavigation` | boolean | - | **（仅托管设置）**设为 `true`（仅接受 JSON 布尔值——字符串 `"true"` 会被静默忽略）可阻止 Claude 在桌面应用的浏览器面板中导航到外部 URL。只有 JSON 布尔值 `true` 会被认可 |
| `disableMobileSimulatorTools` | boolean | - | **（仅托管设置）**设为 `true`（仅接受 JSON 布尔值——格式错误的值会记录一条警告）可从 Claude 移除移动模拟器工具。只有 JSON 布尔值 `true` 会被认可 |

**重要**：
- `deny` 规则拥有最高的安全优先级，不能被优先级更低的 allow/ask 规则覆盖。
- 即使本地文件指定了不同的值，托管设置也可能锁定或覆盖本地行为。
- 数组类设置（如 `permissions.allow`）在各作用域之间**拼接并去重**——所有层级的条目会合并在一起，而不是相互替换。**例外：**`fallbackModel`、`availableModels`、`modelPicker` 和 `modelSettings` **不会**合并——定义它们的优先级最高的设置文件提供完整取值。对于 `availableModels`，托管来源的值原样生效，更低的作用域无法扩展它。

---

## <a id="core-configuration"></a>核心配置

### 通用设置

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `$schema` | string | - | 用于 IDE 校验和自动补全的 JSON Schema URL（例如 `"https://json.schemastore.org/claude-code-settings.json"`） |
| `model` | string | - | 覆盖默认模型。接受别名（`sonnet`、`opus`、`haiku`）或完整模型 ID。未设置时使用账户的默认模型 |
| `agent` | string | - | 设置主对话默认使用的 agent。取值为 `.claude/agents/` 中的 agent 名称。也可通过 `--agent` CLI 参数指定 |
| `language` | string | - | Claude 回复的首选语言。同时设置语音听写语言和**自动生成的会话标题**（v2.1.121；未设置时，标题跟随对话语言） |
| `claudeMdExcludes` | array | - | 加载[记忆](https://code.claude.com/docs/en/memory)时要跳过的 `CLAUDE.md` 文件的 glob 模式或绝对路径。模式针对绝对文件路径匹配。只作用于用户、项目和本地记忆；托管策略文件不可排除。示例：`["**/vendor/**/CLAUDE.md"]` |
| `claudeMd` | string | - | **（仅托管设置）**以组织托管的[记忆](https://code.claude.com/docs/en/memory)形式注入的 CLAUDE.md 风格指令。只在托管设置或策略设置中设置时生效；用户、项目和本地设置中会被忽略。示例：`"Always run make lint before committing."` |
| `cleanupPeriodDays` | number | `30` | 启动清理扫描的年限截止（最小 1）。不活跃的会话记录（transcript）和孤立的子代理 worktree 会被删除；自 v2.1.117 起，该扫描还覆盖 `~/.claude/tasks/`、`~/.claude/shell-snapshots/` 和 `~/.claude/backups/`。设为 `0` 会被校验拒绝。要在非交互模式（`-p`）下禁用会话记录写入，请使用 `--no-session-persistence` 或 SDK 选项 `persistSession: false` |
| `autoUpdatesChannel` | string | `"latest"` | 发布通道：`"stable"` 或 `"latest"` |
| `minimumVersion` | string | - | 防止自动更新程序把版本降到特定版本以下。切换到 stable 通道并选择在 stable 追上之前留在当前版本时，会自动设置此项。与 `autoUpdatesChannel` 配合使用 |
| `alwaysThinkingEnabled` | boolean | - | 扩展思考（extended thinking）**默认开启**。设为 `false` 可在所有会话中禁用。设为 `true` 无任何效果。**注意：**对 Claude Opus 5.5、Sonnet 5.5、Haiku 5.5 和 Fable 无效——这些模型无法禁用思考 |
| `thinkingBudgetTokens` | number | - | 为每次响应的扩展思考设置固定的 token 预算。设置后，思考 token 的数量被限制为指定值。未设置时，Claude Code 根据模型和 effort 级别使用动态预算。与 `alwaysThinkingEnabled` 配合使用 *（官方设置页面未收录——未经核实）* |
| `skipWebFetchPreflight` | boolean | `false` | 跳过 WebFetch 的域名安全检查——该检查会在抓取前把每个请求的主机名发送到 `api.anthropic.com`。在阻断发往 Anthropic 的出站流量的环境中设为 `true`，例如出口受限的 Bedrock、Vertex AI 或 Foundry 部署 |
| `availableModels` | array | - | 限制用户通过 `/model`、`--model`、Config 工具或 `ANTHROPIC_MODEL` 可选择的模型。不影响 Default 选项。自 v2.1.172 起，也约束子代理派发时的模型选择器和 `advisorModel` 选择器。设置 `enforceAvailableModels: true` 可进一步约束 Default 模型选项。示例：`["sonnet", "haiku"]` |
| `enforceAvailableModels` | boolean | `false` | 设为 `true` 时，`availableModels` 允许列表同时约束 Default 模型选项——即使通过 Default 槽位，用户也无法选择允许列表之外的模型。没有这个开关时，`availableModels` 不限制 Default 选项。与 `availableModels` 搭配可实现完全的模型锁定（v2.1.175） |
| `fastModePerSessionOptIn` | boolean | `false` | 要求用户在每个会话中手动启用 Fast Mode |
| `fastMode` | boolean | `false` | 为所有会话启用 Fast Mode。设为 `true` 时，Claude Code 默认使用更快的模型层级。用户也可以用 `/fast` 按会话切换 Fast Mode。与 `fastModePerSessionOptIn` 搭配 |
| `defaultShell` | string | `"bash"` | 输入框 `!` 命令使用的默认 shell。接受 `"bash"`（默认）或 `"powershell"`。设为 `"powershell"` 时，Windows 上的交互式 `!` 命令经由 PowerShell 执行。需要 `CLAUDE_CODE_USE_POWERSHELL_TOOL=1`（v2.1.84）。**v2.1.120：**只要 PowerShell 可用，即使没有安装 Git for Windows，Windows 上也会把它用作回退 shell。**v2.1.126：**启用 PowerShell 后，它会被当作*主* shell，而不是默认回退到 Bash。PowerShell 7 的检测现在还覆盖 Microsoft Store 安装、不在 PATH 中的 MSI 安装以及 `.NET` 全局工具安装 |
| `includeGitInstructions` | boolean | `true` | 在 Claude 的系统提示词中包含内置的提交与 PR 工作流指令以及 git 状态快照。若设置了 `CLAUDE_CODE_DISABLE_GIT_INSTRUCTIONS` 环境变量，则其优先级高于本设置项 |
| `voice` | object | - | 语音听写配置。对象含三个字段：`enabled`（布尔值——push-to-talk 开关）、`mode`（字符串——`"hold"` 表示按住说话，`"tap"` 表示点按切换）和 `autoSubmit`（布尔值——听写结束后立即提交会话记录）。运行 `/voice` 时会自动写入。需要 Claude.ai 账户（v2.1.118 扩展了结构） |
| `voiceEnabled` | boolean | - | **已弃用**——`voice.enabled` 的旧别名。请改用 `voice` 对象，以获得 `mode` 和 `autoSubmit` 控制 |
| `showClearContextOnPlanAccept` | boolean | `false` | 在计划接受界面显示“清除上下文”选项。设为 `true` 可恢复该选项（自 v2.1.81 起默认隐藏） |
| `viewMode` | string | - | 启动时的默认会话记录视图模式：`"default"`、`"verbose"` 或 `"focus"`。设置后会覆盖已持久记住的 `/focus` 开关选择 |
| `disableDeepLinkRegistration` | string | - | 设为 `"disable"` 可阻止 Claude Code 在启动时向操作系统注册 `claude-cli://` 协议处理器。深链接（deep link）让外部工具能通过 `claude-cli://open?q=...` 打开一个预填充提示词的 Claude Code 会话。`q` 参数支持用 URL 编码的换行符（`%0A`）表示多行提示词。在协议处理器注册受限或被单独管理的环境中很有用 |
| `showThinkingSummaries` | boolean | `false` | 在交互式会话中显示扩展思考摘要。未设置或为 `false` 时（交互模式的默认行为），思考块会被 API 遮蔽，显示为折叠的占位块。遮蔽只改变你看到的内容，不会改变模型生成的内容——要降低思考开销，请调低预算或直接禁用思考。无论此项如何设置，非交互模式（`-p`）和 SDK 调用方始终会收到摘要 |
| `disableSkillShellExecution` | boolean | `false` | 禁用来自用户、项目、插件或附加目录来源的技能（skill）和自定义命令中 `` !`...` `` 与 `` ```! `` 块的内联 shell 执行。命令会被替换为 `[shell command execution disabled by policy]`，而不会运行。内置技能和托管技能不受影响（v2.1.91） |
| `skillListingMaxDescChars` | number | `1536` | Claude 每轮看到的[技能列表](https://code.claude.com/docs/en/skills)中，单个技能的 `description` 与 `when_to_use` 文本合计的字符数上限。超出部分会被截断（v2.1.105） |
| `skillListingBudgetFraction` | number | `0.01` | 模型上下文窗口中预留给 Claude 每轮看到的[技能列表](https://code.claude.com/docs/en/skills)的比例（`0.01` = 1%）。当列表超出预算时，使用最少的技能其描述会折叠为纯名称——Claude 仍能调用它们，但看不到用途说明（v2.1.105） |
| `forceRemoteSettingsRefresh` | boolean | `false` | **（仅托管设置）**在远程托管设置被重新拉取之前，阻止 CLI 启动。若拉取失败，CLI 会退出（fail-closed）。用于任何会话开始前都必须确保策略最新的企业环境（v2.1.92） |
| `wslInheritsWindowsSettings` | boolean | `false` | **（仅 Windows 托管设置）**设为 `true` 时，WSL 上的 Claude Code 除了从 Windows 策略链（HKLM 注册表 + `C:\Program Files\ClaudeCode\managed-settings.json`）读取托管设置之外，还会从 `/etc/claude-code` 读取，且 Windows 来源优先。只有在 HKLM 注册表键或 `C:\Program Files\ClaudeCode\managed-settings.json` 中设置时才生效，两者都需要 Windows 管理员权限才能写入。要让 HKCU 策略也在 WSL 上生效，还必须在 HKCU 自身设置此开关。对原生 Windows 无效（v2.1.118） |
| `tui` | string | - | 渲染模式：`"fullscreen"` 或 `"default"`。未设置时根据终端自动选择。可通过 `/tui fullscreen` 设置为无闪烁的备用屏幕（alt-screen）渲染（v2.1.110） |
| `awaySummaryEnabled` | boolean | `true` | 当用户离开一段时间后返回时，生成“离开摘要”（away summary，空闲会话回顾）。设为 `false` 可关闭。与 `CLAUDE_CODE_ENABLE_AWAY_SUMMARY` 环境变量配合（v2.1.110） |
| `autoCompactEnabled` | boolean | `true` | 当上下文接近模型上限时自动压缩对话。设为 `false` 可禁用自动压缩，改为手动管理上下文。也可通过 `DISABLE_AUTO_COMPACT` 环境变量禁用 |
| `autoCompactWindow` | number | 按模型调优 | 自动压缩触发前上下文窗口的填充程度，以 token 计（100,000–1,000,000）。未设置时，Claude Code 使用针对你的模型调优的窗口。可通过 `/autocompact` 命令（写入用户设置）或 `--autocompact` CLI 参数设置。与 `CLAUDE_CODE_AUTO_COMPACT_WINDOW` 环境变量配合（v2.1.221+） |
| `skillOverrides` | object | - | 按技能名称进行可见性覆盖。取值为 `"on"`（完全可见）、`"name-only"`（可见但不自动描述）、`"user-invocable-only"`（对模型发现隐藏，但仍可用斜杠命令调用）或 `"off"`（完全隐藏）。示例：`{"legacy-context": "name-only", "deploy": "off"}`（v2.1.129） |
| `disableRemoteControl` | boolean | `false` | 禁用 [Remote Control](https://code.claude.com/docs/en/remote-control)：屏蔽 `claude remote-control`、`--remote-control` 参数、自动启动和会话内开关。通常放在托管设置中以按设备实施 MDM 强制，但在任何作用域都有效（v2.1.128） |
| `agentPushNotifEnabled` | boolean | `false` | 当 Claude 决定推送时（例如任务完成），向 [Remote Control](https://code.claude.com/docs/en/remote-control) 发送主动推送通知。在 `/config` 中显示为 **Push when Claude decides** |
| `inputNeededNotifEnabled` | boolean | `false` | 当有权限确认提示或问题等待用户输入时，向 [Remote Control](https://code.claude.com/docs/en/remote-control) 发送推送通知。在 `/config` 中显示为 **Push when actions required** |
| `remoteControlAtStartup` | boolean/null | - | 启动时自动连接 [Remote Control](https://code.claude.com/docs/en/remote-control)。`true` 总是自动连接，`false` 从不自动连接，未设置时使用组织默认值。**作用域例外：**项目或本地设置中的 `false` 即使面对托管设置的 `true` 也生效（用户和项目设置可以自行退出）。只有用户设置、`--settings` 和托管设置能把它设为 `true`（v2.1.119+） |
| `disableAgentView` | boolean | `false` | 设为 `true` 可关闭[后台 agent 与 agent 视图](https://code.claude.com/docs/en/agent-view)：`claude agents`、`--bg`、`/background` 以及按需运行的 supervisor。可在任何作用域设置，但通常放在托管设置中。等效于把 `CLAUDE_CODE_DISABLE_AGENT_VIEW` 环境变量设为 `1` |
| `disableWorkflows` | boolean | `false` | 设为 `true` 可禁用[动态工作流](https://code.claude.com/docs/en/workflows)（`/workflows`）和内置的工作流斜杠命令。可在任何作用域设置。等效于 `CLAUDE_CODE_DISABLE_WORKFLOWS` 环境变量。工作流在 v2.1.154 中引入 |
| `workflowKeywordTriggerEnabled` | boolean | `true` | 在提示词中输入“ultracode”一词是否会触发[动态工作流](https://code.claude.com/docs/en/workflows)。设为 `false` 则需要显式调用 `/workflows`。Ultracode、`/workflows` 和已保存的工作流命令不受此设置影响。在 `/config` 中显示为 **Ultracode keyword trigger**（v2.1.157；触发关键词在 v2.1.160 由 workflow 改名为 ultracode） |
| `ultracode` | boolean | - | 设为 `true` 时，harness 默认为每个实质性任务编写并运行一个工作流，不计 token 成本地追求彻底。持久布尔值——可在任何设置文件中设置（默认未设置）。也可通过 `/effort ultracode` 或 `--settings` 按会话启用（v2.1.154） |
| `dynamicWorkflowSize` | string | - | 对[动态工作流](https://code.claude.com/docs/en/workflows)中派生 agent 数量的建议性指引。取值：`"small"`、`"medium"`、`"large"`。设置后，工作流 harness 会把它作为默认规模，再根据任务放大或缩小。通过 `/config` 的 **Workflow size** 设置（v2.1.202；取值在 v2.1.205 正式定型）*（官方文档未收录——未经核实；已在 v2.1.219 被 `workflowSizeGuideline` 取代）* |
| `workflowSizeGuideline` | string | `"medium"` | 动态工作流规模的建议性指引，可在任何设置文件中设置。取值：`"small"`、`"medium"`（自 v2.1.219 起为默认）、`"large"`、`"unrestricted"`。默认规模现在会显示在运行中工作流的状态栏（status line）里。请改用此键而不是 `dynamicWorkflowSize`——它能从托管或用户设置传播下去（v2.1.219） |
| `disableBundledSkills` | boolean | `false` | 对模型隐藏 Claude Code 的内置能力（内置技能）。设为 `true` 时，模型无法调用内置技能。与 `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS` 环境变量配合。在需要严格的“仅插件”定制时很有用（v2.1.169） |
| `disableArtifact` | boolean | `false` | 禁用 Artifact 网页发布工具。设为 `true` 时，Claude 无法创建或发布网页 artifact。可在任何作用域设置 |
| `enableArtifact` | boolean | - | **（v2.1.196+）**只能用于**禁用** Artifact 网页发布工具。设为 `false` 时会从任何作用域禁用它——一旦禁用，没有任何办法再打开。设为 `true` 等同于未设置，本身不起作用。`disableArtifact: true` 有相同的禁用效果 |
| `feedbackSurveyRate` | number | - | 符合条件时，会话质量问卷出现的概率（0–1）。企业管理员可以控制问卷出现的频率。示例：`0.05` = 5% 的符合条件的会话 |
| `advisorModel` | string | - | 服务端 advisor 工具使用的模型。接受模型别名（`opus`、`sonnet`）或完整模型 ID。**未设置时，advisor 处于关闭（禁用）状态。**需要 v2.1.98+。可用 `--advisor` CLI 参数按会话启用。**v2.1.210+：**设置 `"fable"` 不再附加 advisor——Fable 暂时无法在 advisor 选择器中选用；请改用 `"opus"` 或 `"sonnet"` |
| `respondToBashCommands` | boolean | `true` | `!` shell 命令完成后，Claude 是否自动响应。设为 `false` 可禁用 `!` bash 命令结束后的自动跟进响应（v2.1.186） |
| `askUserQuestionTimeout` | string | `"never"` | AskUserQuestion 对话框无人应答时，等待多久后在没有用户的情况下自动继续。取值：`"60s"`、`"5m"`、`"10m"`、`"never"`（不自动继续——默认值）。通过 `/config` 的 **Question auto-continue timeout** 设置。与 `CLAUDE_AFK_TIMEOUT_MS` 环境变量配合；该环境变量只有在此设置设为某个时长时才生效。只在用户设置和托管设置中生效——项目与本地设置中的值会被忽略。（v2.1.200） |
| `theme` | string | `"dark"` | UI 配色主题。取值：`"auto"`（跟随操作系统）、`"dark"`、`"light"`、`"dark-daltonized"`、`"light-daltonized"`、`"dark-ansi"`、`"light-ansi"`、`"custom:<slug>"`、`"custom:<plugin>:<slug>"`。插件提供的主题使用 `custom:` 前缀 |
| `verbose` | boolean | `false` | 显示完整的工具输出，而不是截断的摘要。等效于以 `--verbose` 运行；详细视图会跨会话保持 |
| `switchModelsOnFlag` | boolean | `true` | 当安全分类器标记某个请求时，自动切换到回退模型。设为 `false` 时，被标记的请求会被阻止而不是改道（v2.1.170） |
| `processWrapper` | string | - | 用于后台进程的企业启动命令（例如注入凭证的包装器）。只在托管设置、用户设置（`~/.claude/settings.json`）或 `--settings` 中生效；在项目和本地设置中会被忽略，以防不受信任的仓库劫持后台进程的启动（v2.1.210） |
| `remote.defaultEnvironmentId` | string | - | 通过 `--remote` 启动远程会话或后台 agent 而未显式指定环境 ID 时使用的默认环境 ID。设置后，Claude Code 会自动选择该环境，而不是询问用户。只在用户设置和托管设置中生效（v2.1.200+） |
| `crossSessionInbound` | string | - | 控制本会话如何通过 Remote Control 处理来自你其他 Claude 会话的消息。取值：`"accept"`（接收来自你其他会话的消息）、`"hold"`（把入站消息排队而不处理）、`"refuse"`（拒绝会话间的入站流量）。作用域例外：项目或本地设置中更严格的取值即使面对托管设置也生效（`accept` < `hold` < `refuse`）。在 `/config` 中显示为 **Messages from your other sessions**（v2.1.224） |
| `dialogExpiry` | string | `"5m"` | 来自你其他会话的入站对话请求在自动过期前会排队多久。接受 `"60s"`、`"5m"`、`"10m"` 或 `"never"`（不过期）。作用域：用户或托管。当 `crossSessionInbound: "hold"` 的会话恢复时，超过该时长的排队请求会被丢弃。环境变量覆盖：`CLAUDE_CODE_USER_DIALOG_TIMEOUT_MS`。涵盖远程客户端对话、被暂存的跨会话消息以及 Fable 同意提示。在 `/config` 中显示为 **Dialog expiry**（v2.1.246） |
| `autoContinueAtUsageLimit` | boolean | - | 设为 `true` 时，当用量限制（API 速率限制、每日上限）重置，Claude Code 会自动继续会话，而不是等待用户输入。在 `/config` 中显示为 **Auto-continue at usage limit**（v2.1.234） |
| `feedbackDrafts` | string | `"notify"` | 控制后台错误报告草稿的排队。取值：`"notify"`（默认——排队草稿并显示通知）、`"quiet"`（静默排队，不通知）、`"off"`（完全禁用）。作用域：用户或托管。控制 `SendFeedback` 工具。通过环境变量禁用：`CLAUDE_CODE_SEND_FEEDBACK=0`。在 `/config` 中显示为 **Feedback drafts**（v2.1.247） |
| `desktopSessionCleanupPeriodDays` | number | - | 清理桌面会话数据的年限截止（天），与 `cleanupPeriodDays` 控制的会话记录清理相互独立。超过该阈值的非活跃桌面会话产物会在启动清理扫描中被移除（v2.1.248） |
| `bashOutputMaxChars` | number | - | 覆盖 Claude 从 Bash 或 PowerShell 工具响应中捕获的最大字符数。设置后优先于 `BASH_MAX_OUTPUT_LENGTH` 环境变量。可用于为输出冗长的命令提高捕获上限，或收紧上限以控制上下文占用。需要 v2.1.261+ |
| `syncClaudeAiSkills` | boolean | - | 把技能从 claude.ai 同步到这个 Claude Code 会话。作用域：用户、本地、托管或 `--settings`。需要 v2.1.275+ |
| `syncClaudeAiPlugins` | boolean | - | 把插件从 claude.ai 同步到这个 Claude Code 会话。作用域：用户、本地、托管或 `--settings`。需要 v2.1.275+ |
| `idleCompaction` | boolean | `true` | 当会话空闲且上下文占用较高时触发压缩。设为 `false` 时，空闲压缩被抑制，只在回合边界进行压缩。可在任何作用域设置。与 `CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS` 配合。需要 v2.1.299+ |
| `promptSuggestionEnabled` | boolean | `true` | 根据上下文在输入框中显示提示词建议。设为 `false` 可禁用提示词自动补全建议 |

**示例：**
```json
{
  "model": "opus",
  "agent": "code-reviewer",
  "language": "japanese",
  "cleanupPeriodDays": 60,
  "autoUpdatesChannel": "stable",
  "alwaysThinkingEnabled": true
}
```

### <a id="plans--memory-directories"></a>计划与记忆目录

把计划文件和自动记忆文件存储到自定义位置。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `plansDirectory` | string | `~/.claude/plans` | `/plan` 输出内容的存储目录 |
| `autoMemoryDirectory` | string | - | 自动记忆存储的自定义目录。接受展开 `~/` 的路径。可在任何设置文件中设置；项目和本地取值只有在工作区受信任后才会生效 |
| `autoMemoryEnabled` | boolean | `true` | 启用[自动记忆](https://code.claude.com/docs/en/memory)。设为 `false` 时，Claude 不读写自动记忆目录。也可以在会话中用 `/memory` 切换，或通过 `CLAUDE_CODE_DISABLE_AUTO_MEMORY` 环境变量禁用 |
| `fileCheckpointingEnabled` | boolean | `true` | 在每次编辑前对文件做快照，以便用 `/rewind` 恢复。设为 `false` 可跳过检查点以节省磁盘空间。也可通过 `CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING` 环境变量禁用 |

**示例：**
```json
{
  "plansDirectory": "./my-plans"
}
```

**用例：**适合把计划产物与 Claude 的内部文件分开管理，或将计划保存在团队共享位置。

### Worktree 设置

配置 `--worktree` 如何创建和管理 git worktree。有助于在大型 monorepo 中减少磁盘占用、缩短启动时间。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `worktree.symlinkDirectories` | array | `[]` | 从主仓库符号链接到每个 worktree 的目录，避免在磁盘上重复存储大目录 |
| `worktree.sparsePaths` | array | `[]` | 通过 git sparse-checkout（cone 模式）在每个 worktree 中检出的目录。只有列出的路径会写入磁盘 |
| `worktree.baseRef` | string | `"fresh"` | 新 worktree 从哪个 ref 分支。`"fresh"` 从 `origin/<default-branch>` 分支，得到与远程一致的干净树。`"head"` 从你当前的本地 `HEAD` 分支，包含已跟踪但未提交的更改（v2.1.133） |
| `worktree.bgIsolation` | string | `"worktree"` | [后台会话](https://code.claude.com/docs/en/agent-view)的隔离模式。`"worktree"`（默认）会阻止在主检出中执行 `Edit`/`Write`，直到调用 `EnterWorktree`；`"none"` 允许后台作业直接编辑工作副本（v2.1.143） |

**示例：**
```json
{
  "worktree": {
    "symlinkDirectories": ["node_modules", ".cache"],
    "sparsePaths": ["packages/my-app", "shared/utils"]
  }
}
```

### 署名设置

自定义 git 提交和 PR 的署名信息。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `attribution.commit` | string | Co-authored-by | git 提交署名（支持 trailer） |
| `attribution.pr` | string | Generated message | PR 描述署名 |
| `attribution.sessionUrl` | boolean | `true` | 在 web 会话或 Remote Control 会话生成的提交和 PR 中加入 claude.ai 会话 URL 链接。设为 `false` 可省略链接。对本地 CLI 会话无效（v2.1.183） |
| `prUrlTemplate` | string | - | URL 模板，用于把 Claude Code 在页脚徽章和工具摘要中渲染的 PR 链接改写到内部审查工具。支持的占位符：`{host}`、`{owner}`、`{repo}`、`{number}`、`{url}`。对自托管的 GitHub Enterprise 或自定义审查工具有用。**注意：**GitLab MR 链接保留其原生 GitLab URL，不会被此模板改写（v2.1.119） |
| `includeCoAuthoredBy` | boolean | `true` | **已弃用**——请改用 `attribution` |

**示例：**
```json
{
  "attribution": {
    "commit": "Generated with AI\n\nCo-Authored-By: Claude <noreply@anthropic.com>",
    "pr": "Generated with Claude Code"
  }
}
```

**注意：**设为空字符串（`""`）可完全隐藏署名。

### 身份验证辅助工具

用于动态生成身份验证令牌的脚本。

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `apiKeyHelper` | string | 输出身份验证令牌的 shell 脚本路径（令牌同时作为 `X-Api-Key` 和 `Authorization: Bearer` 请求头发送） |
| `forceLoginMethod` | string | 将登录限制为 `"claudeai"`、`"console"` 或 `"gateway"` 账户。组织管理的 Claude 网关部署使用 `"gateway"`。`"gateway"` 取值只有在由同时提供 `forceLoginGatewayUrl` 的来源（托管或用户设置）设置时才被认可 |
| `forceLoginOrgUUID` | string \| array | 要求登录账号属于特定组织。接受单个 UUID 字符串（登录时还会预选该组织）或 UUID 数组（数组中列出的任一组织都可接受，且不预选）。在托管设置中设置时，如果通过身份验证的账号不属于列出的任何组织，登录会失败；空数组会保守失败（fail-closed），阻止登录并给出配置错误的提示 |
| `forceLoginGatewayUrl` | string | 当 `forceLoginMethod` 为 `"gateway"` 时，在登录界面预填 Claude 网关 URL，免去用户手动输入。通常与 `forceLoginMethod: "gateway"` 一起设置。**作用域：**用户或托管；自 v2.1.295 起，当不存在机器托管来源时，用户设置中的取值也会生效 |
| `gcpAuthRefresh` | string | 在 GCP Application Default Credentials 过期或无法加载时刷新它们的自定义脚本。由 Claude Code 在重试身份验证之前运行。适用于 ADC 有效期较短、需要组织专用辅助脚本来续期的情况。示例：`"gcloud auth application-default login"` |

**示例：**
```json
{
  "apiKeyHelper": "/bin/generate_temp_api_key.sh",
  "forceLoginMethod": "console",
  "forceLoginOrgUUID": ["xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx", "yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy"]
}
```

### 公司公告

在启动时向用户展示自定义公告（随机轮播）。

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `companyAnnouncements` | array | 启动时展示的字符串数组 |

**示例：**
```json
{
  "companyAnnouncements": [
    "Welcome to Acme Corp!",
    "Remember to run tests before committing!",
    "Check the wiki for coding standards"
  ]
}
```

---

## <a id="permissions"></a>权限

控制 Claude 可以执行的工具和操作。

### 权限结构

```json
{
  "permissions": {
    "allow": [],
    "ask": [],
    "deny": [],
    "additionalDirectories": [],
    "defaultMode": "acceptEdits",
    "disableBypassPermissionsMode": "disable"
  }
}
```

### 权限键

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `permissions.allow` | array | 允许使用工具而不提示的规则 |
| `permissions.ask` | array | 需要用户确认的规则 |
| `permissions.deny` | array | 阻止工具使用的规则（最高优先级） |
| `permissions.additionalDirectories` | array | Claude 可以访问的额外目录 |
| `permissions.defaultMode` | string | 默认权限模式（permission mode）。有效取值：`"default"`、`"manual"`（`"default"` 的别名，v2.1.200）、`"acceptEdits"`、`"dontAsk"`、`"bypassPermissions"`、`"auto"`、`"plan"`。在云/远程会话中，`acceptEdits`、`plan`、`default` 和 `auto` 生效；`dontAsk` 和 `bypassPermissions` 不生效。**注意（v2.1.142）：**`"auto"` 在项目（`.claude/settings.json`）或本地设置中设置时会被忽略——仓库不能给自己授予自动模式（auto mode）；请改用 `~/.claude/settings.json`。**注意（v2.1.257）：**`"bypassPermissions"` 在项目和本地设置中同样会被忽略 |
| `permissions.disableBypassPermissionsMode` | string | 阻止激活绕过模式 |
| `skipDangerousModePermissionPrompt` | boolean | **顶层键（不嵌套在 `permissions.` 下）。**跳过通过 `--dangerously-skip-permissions` 或 `defaultMode: "bypassPermissions"` 进入绕过权限模式前显示的确认提示。作用域：用户、本地或托管设置，外加 `--settings`。在项目设置（`.claude/settings.json`）中设置时会被忽略，以防不受信任的仓库自动绕过提示 |
| `allowManagedPermissionRulesOnly` | boolean | **（仅托管设置）**只有托管权限规则生效；用户/项目的 `allow`、`ask`、`deny` 规则会被忽略 |
| `permissions.blockReadsOutsideWorkingDirectories` | boolean | **（作用域例外：任何作用域）**设为 `true` 时，Claude Code 会阻止所有针对当前工作目录（工作目录 + `additionalDirectories`）之外文件的 Read 操作。来自任何作用域的 `true`——包括项目和本地设置——即使面对托管设置的 `false` 也生效。适合在共享或容器化环境中把读取限制在项目树内（v2.1.257+） |
| `permissions.blockWritesOutsideWorkingDirectories` | boolean | **（作用域例外：任何作用域）**设为 `true` 时，Write、Edit 和 NotebookEdit 工具在所有权限模式下都拒绝当前工作目录之外的路径，且 worktree 工具会从工具集中移除。来自任何作用域的 `true` 都生效。与 `blockReadsOutsideWorkingDirectories` 搭配可实现完整的文件系统隔离（v2.1.314+） |
| `permissions.denyInsteadOfPrompting` | boolean | 设为 `true` 时，本会等待用户权限确认提示的工具调用会被直接拒绝，让当前回合得以继续而不被阻塞。作用域：用户、托管或 `--settings`。适合无人值守会话或不希望出现提示的 SDK 集成（v2.1.319+） |
| `autoMode` | object | 自定义[自动模式](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)分类器阻止和允许的内容。包含 `environment`（受信任的基础设施描述）、`allow`（阻止规则的例外）、`soft_deny`（阻止规则）和 `hard_deny`（无条件阻止规则——不能被 `allow` 例外或 `$defaults` 哨兵值覆盖，v2.1.136）——全部是由描述性文字组成的数组。还接受 `classifyAllShell`（布尔值，默认 `false`）：设为 `true` 时，所有 Bash/PowerShell 命令都会经过自动模式分类器，而不只是任意代码执行模式，覆盖更严格，但分类器调用也更多（v2.1.193）。**不从共享项目设置**（`.claude/settings.json`）**或本地设置**（`.claude/settings.local.json`）读取，以防仓库注入（v2.1.207 移除了本地设置作用域）。仅在用户设置和托管设置中可用；请在 `~/.claude/settings.json` 中配置。设置 `allow` 或 `soft_deny` 会**整体替换**该部分的默认列表，除非你在数组中加入字面字符串 `"$defaults"`——这个哨兵值会在该位置继承内置规则，自定义条目与它们并存（v2.1.118）。自定义前可运行 `claude auto-mode defaults` 查看内置规则 |
| `disableAutoMode` | string | 设为 `"disable"` 可阻止[自动模式](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)被激活。会把 `auto` 从 `Shift+Tab` 循环中移除，并在启动时拒绝 `--permission-mode auto`。可在任何设置层级设置；在用户无法覆盖的托管设置中最有用 |
| `useAutoModeDuringPlan` | boolean | 当自动模式可用时，计划模式（plan mode）是否采用自动模式的语义。默认：`true`。不从共享项目设置（`.claude/settings.json`）读取。在 `/config` 中显示为 "Use auto mode during plan" |

### 权限模式

| 模式 | 行为 |
|------|----------|
| `"default"` | 标准权限检查，会弹出确认提示 |
| `"manual"` | v2.1.200 引入的 `"default"` 别名——同样是带确认提示的标准权限检查。更名是为了让 CLI、VS Code 和 JetBrains 界面的表述更清晰。凡是接受 `"default"` 的地方都接受它 |
| `"acceptEdits"` | 自动接受文件编辑**以及常见文件系统命令**（`mkdir`、`touch`、`mv`、`cp` 等），适用于工作目录或 `additionalDirectories` 中的路径。**v2.1.160：**在写入会授予代码执行权限的构建工具配置文件（`.npmrc`、`.yarnrc*`、`bunfig.toml`、`.bazelrc`、`.pre-commit-config.yaml`、`.devcontainer/` 等）之前，以及在写入 shell 启动文件（`.zshenv`、`.zlogin`、`.bash_login`）和 `~/.config/git/` 之前，始终先弹出确认提示 |
| `"dontAsk"` | 自动拒绝工具，除非已通过 `/permissions` 或 `permissions.allow` 规则预先批准。在 MCP 服务器清单中标记为 `requiresUserInteraction` 的工具，以及组织设为 ask 的连接器工具，即使你已明确允许也会被**拒绝** |
| `"bypassPermissions"` | 跳过所有权限检查（危险）。所有基于路径的确认提示都被跳过——对 `.git`、`.config/git`、`.claude`、`.vscode`、`.idea`、`.husky`、`.cargo`、`.devcontainer`、`.yarn` 和 `.mvn` 的写入不再提示（**v2.1.121** 豁免了 `.claude/commands/`、`.claude/agents/`、`.claude/skills/` 和 `.claude/worktrees/`；**v2.1.126** 移除了所有剩余的基于路径的提示）。仍有三类操作无论如何都会提示：(1) 针对文件系统根目录或主目录的删除操作（`rm -rf /`、`rm -rf ~`，包括使用 `$(...)`、反引号替换或 `<(...)` 进程替换的命令），(2) 在 MCP 服务器清单中标记为 `requiresUserInteraction` 的工具，(3) 组织设为 ask 的连接器工具。显式的 `permissions.ask` 规则仍会提示——被绕过的只是内置权限检查 |
| `"auto"` | 自动批准工具调用，并有后台安全检查来验证操作是否符合你的请求。研究预览版。分类器自动批准只读操作和文件编辑；其余操作都经过安全检查。连续 3 次或累计 20 次被阻止后回退为提示。自 v2.1.111 起位于默认的 `Shift+Tab` 权限模式循环中（`--enable-auto-mode` 参数已在 v2.1.111 移除——用 `--permission-mode auto` 进入此模式）。通过 `autoMode` 设置进行配置 |
| `"plan"` | 只读探索模式。自 v2.1.136 起，即使存在匹配的 `Edit(...)` allow 规则，文件写入也会被阻止——计划模式现在会覆盖显式 allow 规则以维持其只读保证 |

### <a id="tool-permission-syntax"></a>工具权限语法

| 工具 | 语法 | 示例 |
|------|--------|----------|
| `Bash` | `Bash(command pattern)` | `Bash(npm run *)`, `Bash(* install)`, `Bash(git * main)` |
| `PowerShell` | `PowerShell(cmd *)` | `PowerShell(Get-ChildItem *)`、`PowerShell(git commit *)` — 形状与 Bash 相同；常见别名会被规范化（`gci`/`ls`/`dir` → `Get-ChildItem`），并解析 PowerShell AST，因此 `|`/`;`/`&&`/`||` 链中的每个子命令都必须匹配 |
| `Read` | `Read(path pattern)` | `Read(.env)`, `Read(./secrets/**)` |
| `Edit` | `Edit(path pattern)` | `Edit(src/**)`, `Edit(*.ts)` |
| `Write` | `Write(path pattern)` | `Write(*.md)`、`Write(./docs/**)` — **仅在 `deny` 和 `ask` 规则中有效**；在 `allow` 规则中解析时被接受但从不被采用（见下文说明） |
| `NotebookEdit` | `NotebookEdit(pattern)` | `NotebookEdit(*)` — **仅在 `deny` 和 `ask` 规则中有效**；在 `allow` 规则中解析时被接受但从不被采用（见下文说明） |
| `WebFetch` | `WebFetch(domain:pattern)` | `WebFetch(domain:example.com)` |
| `WebSearch` | `WebSearch` | 全局网络搜索 |
| `Task` | `Task(agent-name)` | `Task(Explore)`、`Task(my-agent)` — `Agent` 的旧别名；新配置请优先使用 `Agent(name)` |
| `Agent` | `Agent(name)` | `Agent(researcher)`、`Agent(*)` — 权限限定于子代理的派生 |
| `Skill` | `Skill(skill-name)` 或 `Skill(prefix *)` | `Skill(weather-fetcher)`、`Skill(weather *)` 匹配 `weather-fetcher`/`weather-svg-creator`（v2.1.139）*（官方权限文档未收录——未经核实）* |
| `MCP` | `mcp__server__tool` | `mcp__memory__*`、`mcp__github__*` — 官方文档只展示了双下划线形式；`MCP(server:tool)` 简写 *（官方权限文档未收录——未经核实）* |
| `Tool` | `Tool(param:value)` | `Agent(model:opus)`、`Agent(isolation:worktree)`、`Bash(run_in_background:true)` — 将 **deny 和 ask 规则**与工具的输入参数进行匹配；取值位置支持 `*` 通配符。**allow 规则不使用这种语法**——针对单个参数值的 allow 规则无法确立整体安全性，因此 allow 规则继续使用各工具自己的说明符语法。匹配工具的主要内容字段（例如 `Bash(command:rm *)`）同样被禁止，并会触发启动警告（v2.1.178） |
| `Cd` | `Cd(path pattern)` | `Cd(/home/*)`、`Cd(~/projects/*)` — 控制 `/cd` 命令可以导航到哪些目录。**允许列表模式：**添加*任何* `Cd` allow 规则都会让 `/cd` 进入允许列表模式——所有未显式允许的路径都会被拒绝。单独一条 `Cd` deny 规则会彻底禁用 `/cd`。**通配符语义与 Read/Edit 不同：**`*` 恰好匹配一个路径段；`**` 可跨路径段。结尾的 `/**` 也会匹配指定的根目录本身。这些规则不遵循 gitignore 风格的匹配 |

> **v2.1.210：** **allow** 规则中的 `Write(path)`、`NotebookEdit(path)` 和 `Glob(path)` 在解析时会被接受，但**从不被采用**——Claude Code 的 allow 规则评估只检查 `Edit(path)` 和 `Read(path)`。启动时会发出警告标记这些条目，并推荐正确的替代写法。在 **deny** 和 **ask** 规则中，`Write(path)`、`NotebookEdit(path)` 和 `Glob(path)` 仍按预期工作。

**评估顺序：**规则按顺序评估：先 deny 规则，再 ask，最后 allow。第一条匹配的规则生效。

**deny 规则的 glob 模式（v2.1.166）：**在 `deny` 规则中，在工具名位置使用 `"*"` 会匹配所有工具——等效于全局 deny。例如，deny 数组中的 `"*"` 会阻止每一次工具调用。这样就能完全锁定访问，同时为特定的 allow/ask 例外留出余地。

**allow 规则的 glob 限制：**在 `allow` 规则中，工具名通配符只有在字面 `mcp__<server>__` 前缀**之后**才被接受——服务器段不能包含通配符。未锚定的 allow 通配符（如 `"*"`、`"B*"` 或 `"mcp__*"`）会被**跳过并给出启动警告**，不会自动批准任何操作。例如，`"allow": ["mcp__github__*"]` 有效，但 `"allow": ["mcp__*"]` 无效。要实现允许列表效果，请改用 `"deny": ["*"]` 加上具体的 allow 规则。

**Read/Edit 路径模式：**`Read`、`Edit` 和 `Write` 的权限规则支持 gitignore 风格的模式，共有四种前缀类型：

| 前缀 | 含义 | 示例 |
|--------|---------|---------|
| `//` | 从文件系统根目录算起的绝对路径 | `Read(//Users/alice/file)` |
| `~/` | 相对于主目录 | `Read(~/.zshrc)` |
| `/` | 相对于项目根目录 | `Edit(/src/**)` |
| `./` 或无前缀 | 相对路径（当前目录） | `Read(.env)`、`Read(*.ts)` |

**符号链接解析：**权限规则会同时检查符号链接路径及其解析后的目标。**allow** 规则只有在符号链接*和*目标都匹配时才生效——允许目录内指向外部的符号链接仍会提示。**deny** 规则在符号链接*或*目标任一匹配时即生效——指向被拒文件的符号链接本身也会被拒。

**Bash 通配符说明：**
- `*` 可以出现在**任意位置**：前缀（`Bash(* install)`）、后缀（`Bash(npm *)`）或中间（`Bash(git * main)`）
- **词边界：**`Bash(ls *)`（`*` 前有空格）匹配 `ls -la` 但不匹配 `lsof`；`Bash(ls*)`（无空格）两者都匹配
- `Bash(*)` 被视为与 `Bash` 等效（匹配所有 bash 命令）
- 权限规则支持输出重定向：`Bash(python:*)` 匹配 `python script.py > output.txt`
- `:*` 后缀语法（如 `Bash(npm:*)`）是结尾通配符的等价写法——它**没有被弃用**，但只在结尾处被识别（如 `Bash(git:* push)` 会把冒号当作字面字符）。权限确认对话框写入的是空格形式
- **复合命令：**shell 操作符（`&&`、`||`、`;`、`|`、`|&`、`&` 和换行符）会拆分命令，每个子命令都必须独立匹配——`Bash(safe-cmd *)` **不会**授权 `safe-cmd && other-cmd`
- **进程包装器：**匹配前会剥离 `timeout`、`time`、`nice`、`nohup` 和 `stdbuf`（因此 `Bash(npm test *)` 也能匹配 `timeout 30 npm test`）；不带参数的 `xargs` 也会被剥离。exec 包装器 `watch`、`setsid`、`ionice`、`flock`，以及 `find` 搭配 `-exec`/`-delete` 时，总是提示且不能通过前缀规则批准

**示例：**
```json
{
  "permissions": {
    "allow": [
      "Edit(*)",
      "Bash(npm run *)",
      "Bash(git *)",
      "WebFetch(domain:*)",
      "mcp__memory__*"
    ],
    "ask": [
      "Bash(rm *)",
      "Bash(git push *)"
    ],
    "deny": [
      "Read(.env)",
      "Read(./secrets/**)",
      "Bash(curl *)"
    ],
    "additionalDirectories": ["../shared-libs/"]
  }
}
```

---

## <a id="hooks"></a>钩子

钩子（hook）配置（事件、属性、匹配器、退出码、环境变量和 HTTP 钩子）维护在一个专门的仓库中：

> **[claude-code-hooks](https://github.com/shanraisshan/claude-code-hooks)** — 完整的钩子参考，包含声音通知系统、全部 33 个钩子事件（包括 `PostToolBatch`、`PostToolUseFailure`、`UserPromptExpansion`、`StopFailure`、`CwdChanged`、`DirectoryAdded`、`FileChanged`、`WorktreeCreate`、`WorktreeRemove`、`PostCompact`、`Elicitation`、`ElicitationResult`、`InstructionsLoaded`、`MessageDisplay`、`PermissionDenied`、`TaskCreated` 等）、HTTP 钩子、`mcp_tool` 处理器类型、`onFailure: "block"` 选项（v2.1.295+）、匹配器模式、退出码和环境变量。

钩子相关的设置键（`hooks`、`disableAllHooks`（同时会禁用任何自定义状态栏（status line））、`allowManagedHooksOnly`、`allowedHttpHookUrls`、`httpHookAllowedEnvVars`）记录在该文档中。

官方钩子参考文档请见 [Claude Code 钩子文档](https://code.claude.com/docs/en/hooks)。

---

## <a id="mcp-servers"></a>MCP 服务器

配置 Model Context Protocol 服务器以获得扩展能力。

> **OAuth（v2.1.111）：** 通过 OAuth 认证的 MCP 服务器遵循 [RFC 9728](https://datatracker.ietf.org/doc/rfc9728/) 进行受保护资源元数据发现。符合规范的服务器会在 `/.well-known/oauth-protected-resource` 下暴露授权端点，Claude Code 会自动完成 OAuth 流程——对于符合规范的服务器，无需手动编写 `apiKeyHelper` 或 `headersHelper` 脚本。

> **保留的服务器名称（v2.1.128+）：** `workspace`、`Claude Browser` 和 `Claude Preview` 是保留的 MCP 服务器名称。加载时会跳过使用这些名称的用户自定义服务器，并向会话日志记录一条警告。请重命名已有同名服务器以避免冲突。

> **`.mcp.json` 热重载（v2.1.139）：** `/mcp` 的 Reconnect 操作现在会在重连前从磁盘重新读取 `.mcp.json`，因此新增或编辑服务器不再需要重启会话。Claude Code 还会将 `CLAUDE_PROJECT_DIR` 注入以 stdio 方式启动的 MCP 服务器环境（v2.1.139），使服务器能够解析相对于项目根目录的路径。

> **单服务器超时下限（v2.1.162）：** 单个服务器的 `timeout` 值小于 1000ms 时会被忽略，转而应用全局 `MCP_TOOL_TIMEOUT` 的默认值。≥ 1000ms 的值仍照常生效。

### MCP 设置

| 键 | 类型 | 作用域 | 说明 |
|-----|------|-------|-------------|
| `enableAllProjectMcpServers` | boolean | 任意 | 自动批准所有 `.mcp.json` 服务器。**安全提示（v2.1.196）：** `.mcp.json` 服务器不再自行获批——现在必须通过 `enableAllProjectMcpServers: true` 或 `enabledMcpjsonServers` 显式启用 |
| `enabledMcpjsonServers` | array | 任意 | 允许指定服务器名称的白名单 |
| `disabledMcpjsonServers` | array | 任意 | 阻止指定服务器名称的黑名单 |
| `allowedMcpServers` | array | 任意 | 支持按名称/命令/URL 匹配的白名单。条目会跨设置文件合并 |
| `deniedMcpServers` | array | 任意 | 支持匹配的黑名单。条目会跨设置文件合并。**v2.1.318：** 基于 URL 的条目现在也会在云会话和自托管 runner 中阻止匹配的 Anthropic 提供的服务器和连接器，而不仅是用户添加的服务器 |
| `allowManagedMcpServersOnly` | boolean | 仅托管设置 | 只允许托管设置（managed settings）白名单中明确列出的 MCP 服务器 |
| `channelsEnabled` | boolean | 仅托管设置 | 允许 Team 和 Enterprise 用户使用[频道（channel）](https://code.claude.com/docs/en/channels)。未设置或为 `false` 时，无论是否带 `--channels` 参数，频道消息的传递都会被阻止 |
| `allowedChannelPlugins` | array | 仅托管设置 | 允许推送消息的频道插件白名单。设置后取代默认的 Anthropic 白名单。未定义 = 回退到默认，空数组 = 阻止所有频道插件。需要 `channelsEnabled: true`。每个条目是一个包含 `marketplace` 和 `plugin` 字段的对象（v2.1.84） |
| `managedMcpServers` | object | 仅托管设置 | 管理员部署的 MCP 服务器定义，优先级高于所有其他作用域，包括用户级和项目级 `.mcp.json` 条目。结构与 `mcpServers` 相同。存在时，托管 MCP 服务器会被无条件加载——用户无法禁用它们。需要 v2.1.259+ |
| `allowAllClaudeAiMcps` | boolean | 仅托管设置 | 在 `managed-mcp.json` 之外同时加载 claude.ai 云端 MCP 连接器。启用后，除管理员部署的托管 MCP 服务器外，claude.ai 托管的 MCP 连接器也可用 |
| `disableClaudeAiConnectors` | boolean | 任意 | 禁止自动获取 claude.ai MCP 连接器。为 `true` 时不加载 claude.ai 云端连接器。**限制性取值例外：** `true` 可从任意作用域生效（包括项目设置），即使与托管设置的 `false` 冲突——低优先级作用域可以选择退出，但不能选择加入（v2.1.182） |
| `allowClaudeInChromeWithManagedMcp` | boolean | `false` | **（仅限托管设置和设备来源）** 允许 Claude in Chrome 访问托管 MCP 服务器。为 `true` 时，基于 Chrome 的 Claude 实例可访问 `managedMcpServers` 中管理员部署的 MCP 服务器。需要 v2.1.282+ |
| `allowedProviders` | array | 仅托管设置 | 限制可使用的 API 提供商（Anthropic、Bedrock、Vertex、Foundry）。每个条目是一个提供商标识符。设置后，Claude Code 会拒绝针对列表外提供商启动会话。需要 v2.1.285+。可与 `forceLoginMethod` 配合强制执行提供商限制 |

### MCP 服务器匹配（托管设置）

```json
{
  "allowedMcpServers": [
    { "serverName": "github" },
    { "serverCommand": ["npx", "-y", "@modelcontextprotocol/server-filesystem"] },
    { "serverUrl": "https://mcp.company.com/*" }
  ],
  "deniedMcpServers": [
    { "serverName": "dangerous-server" }
  ]
}
```

> **`${VAR}` 插值（v2.1.219）：** `allowedMcpServers` 和 `deniedMcpServers` 的条目可以包含 `${VAR}` 占位符。Claude Code 会在加载时从启动环境和托管设置的 `env` 块中解析它们。用于引用随环境变化的服务器名称或 URL，而无需在托管设置中硬编码（例如 `{ "serverUrl": "https://${MCP_HOST}/*" }`）。

### 按服务器加载工具（`alwaysLoad`，v2.1.121）

默认情况下，MCP 工具定义是延迟加载的（通过工具搜索按需载入上下文）。对单个 MCP 服务器条目设置 `alwaysLoad: true`（条目位于 `.mcp.json` 或内联的 `mcpServers` 中），可以让该服务器免于延迟加载——该服务器的所有工具都会在会话开始时直接加载，不受 `ENABLE_TOOL_SEARCH` 影响。所有服务器类型均支持；需要 Claude Code v2.1.121+。只对每轮对话都需要的一小部分工具使用此选项——每个提前加载的工具都会占用原本可用于对话的上下文。

```json
{
  "mcpServers": {
    "always-on-server": {
      "type": "http",
      "url": "https://mcp.example.com",
      "alwaysLoad": true
    }
  }
}
```

MCP 服务器也可以在单个工具上加入 `"anthropic/alwaysLoad": true`（写入该工具的 `_meta` 对象），将其标记为始终加载——适用于只有该服务器的部分工具需要绕过延迟加载的场景。

**示例：**
```json
{
  "enableAllProjectMcpServers": true,
  "enabledMcpjsonServers": ["memory", "github", "filesystem"],
  "disabledMcpjsonServers": ["experimental-server"]
}
```

---

## <a id="sandbox"></a>沙箱（sandbox）

配置 bash 命令沙箱隔离以增强安全性。

### 沙箱设置

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `sandbox.enabled` | boolean | `false` | 启用 bash 沙箱隔离 |
| `sandbox.failIfUnavailable` | boolean | `false` | 沙箱已启用但无法启动时，以错误退出，而不是在无沙箱环境下运行。适用于要求严格沙箱隔离的企业策略（v2.1.83） |
| `sandbox.autoAllowBashIfSandboxed` | boolean | `true` | 在沙箱中时自动批准 bash 命令。自 v2.1.139 起，shell 展开形式（`$VAR`、`$(cmd)`）能被正确识别，因此启用沙箱自动批准时，包含变量替换的命令不再回退为权限确认提示 |
| `sandbox.excludedCommands` | array | `[]` | 在沙箱外运行的命令 |
| `sandbox.allowUnsandboxedCommands` | boolean | `true` | 允许 `dangerouslyDisableSandbox`。设为 `false` 时，逃生通道被完全禁用，所有命令都必须在沙箱中运行（或列入 `excludedCommands`）。适用于要求严格沙箱隔离的企业策略 |
| `sandbox.filesystem.disabled` | boolean | `false` | 跳过文件系统隔离，同时保持网络出口控制处于激活状态。为 `true` 时，沙箱不限制文件访问，但网络出口仍被限制在 `sandbox.network.allowedDomains` 范围内。**仅从用户设置、托管设置（managed settings）或 `--settings` 生效**——在 `.claude/settings.json` 和 `.claude/settings.local.json` 中会被忽略（v2.1.216） |
| `sandbox.ignoreViolations` | object | `{}` | 命令模式到路径数组的映射——抑制违规警告 *（见于 JSON schema，未列于官方设置页面）* |
| `sandbox.enableWeakerNestedSandbox` | boolean | `false` | **（仅限 Linux 和 WSL2）** 为无特权的 Docker 环境启用较弱的沙箱（会降低安全性） |
| `sandbox.allowNestedUserNamespaces` | boolean | - | **（仅限 Linux 和 WSL2；用户或托管作用域）** 允许沙箱创建嵌套的用户命名空间。内部使用非特权命名空间的工具需要此项。**警告：** 启用此选项会削弱沙箱隔离。作用域：仅限用户或托管设置（v2.1.305+） |
| `sandbox.network.allowUnixSockets` | array | `[]` | **（仅限 macOS）** 沙箱内可访问的特定 Unix socket 路径。在 Linux 和 WSL2 上会被忽略（那里的 seccomp 过滤器无法检查 socket 路径）；请改用 `allowAllUnixSockets` |
| `sandbox.network.allowAllUnixSockets` | boolean | `false` | 允许所有 Unix socket（覆盖 `allowUnixSockets`）。在 Linux 和 WSL2 上，这是允许 Unix socket 的唯一方式，因为它会跳过否则会阻止 `socket(AF_UNIX, ...)` 调用的 seccomp 过滤器 |
| `sandbox.network.allowLocalBinding` | boolean | `false` | 允许绑定 localhost 端口（macOS） |
| `sandbox.network.allowedDomains` | array | `[]` | 沙箱的网络域名白名单 |
| `sandbox.network.strictAllowlist` | boolean | `false` | 为 `true` 时，对所有**不在** `allowedDomains` 中的主机一律拒绝网络访问，且不弹出权限确认提示。默认情况下，未列出的主机会触发权限确认；此设置会将白名单变成硬性阻断。生效的白名单还会包含所有 `WebFetch(domain:...)` 允许规则。仅对沙箱内 bash 命令的出站连接生效——Claude Code 自身的 API 和 WebFetch 调用不受影响。**仅从用户设置、托管设置或 `--settings` 生效**——在 `.claude/settings.json` 和 `.claude/settings.local.json` 中会被忽略（v2.1.219） |
| `sandbox.network.deniedDomains` | array | `[]` | bash 沙箱的网络域名黑名单。优先级高于 `allowedDomains` 中的通配符。支持 glob 模式（例如 `"*.example.com"`）（v2.1.113） |
| `sandbox.network.httpProxyPort` | number | - | HTTP 代理端口 1-65535（自定义代理） |
| `sandbox.network.socksProxyPort` | number | - | SOCKS5 代理端口 1-65535（自定义代理） |
| `sandbox.network.allowManagedDomainsOnly` | boolean | `false` | 只允许托管设置白名单中的域名 |
| `sandbox.network.allowMachLookup` | array | `[]` | （仅限 macOS）沙箱可查询的其他 XPC/Mach 服务名。支持在末尾使用单个 `*` 进行前缀匹配。通过 XPC 通信的工具（例如 iOS Simulator 或 Playwright）需要此项。示例：`["com.apple.coresimulator.*"]` |
| `sandbox.filesystem.allowWrite` | array | `[]` | 沙箱内命令可写入的其他路径。数组会跨所有设置作用域合并，也会与来自 `Edit(...)` 允许权限规则的路径合并。前缀：`/`（绝对路径）、`~/`（主目录）、`./` 或无前缀（在项目设置中相对于项目目录，在用户设置中相对于 `~/.claude`）。旧的 `//` 绝对路径前缀仍然有效。**注意：** 这与 [Read/Edit 权限规则](#tool-permission-syntax) 不同，后者用 `//` 表示绝对路径、用 `/` 表示项目相对路径 |
| `sandbox.filesystem.denyWrite` | array | `[]` | 沙箱内命令不可写入的路径。数组会跨所有设置作用域合并，也会与来自 `Edit(...)` 拒绝权限规则的路径合并。路径前缀约定与 `allowWrite` 相同 |
| `sandbox.filesystem.denyRead` | array | `[]` | 沙箱内命令不可读取的路径。数组会跨所有设置作用域合并，也会与来自 `Read(...)` 拒绝权限规则的路径合并。路径前缀约定与 `allowWrite` 相同 |
| `sandbox.filesystem.allowRead` | array | `[]` | 在 `denyRead` 区域内重新允许读取的路径。会覆盖匹配的 `denyRead` glob 条目，但精确路径的 `denyRead` 规则仍会阻止精确匹配——`allowRead` 并不会在所有情况下都压过每一条 `denyRead` 模式。数组会跨所有设置作用域合并。路径前缀约定与 `allowWrite` 相同 |
| `sandbox.filesystem.allowManagedReadPathsOnly` | boolean | `false` | **（仅托管设置）** 只遵循来自托管设置的 `allowRead` 路径。来自用户、项目和本地设置的 `allowRead` 条目会被忽略 |
| `sandbox.enableWeakerNetworkIsolation` | boolean | `false` | （仅限 macOS）允许访问系统 TLS 信任存储（`com.apple.trustd.agent`）；会降低安全性 |
| `sandbox.bwrapPath` | string | - | **（仅托管设置，Linux/WSL2）** bubblewrap（`bwrap`）二进制文件的绝对路径。覆盖自动的 `PATH` 探测。仅从托管设置生效，用户设置和项目设置中无效。示例：`/opt/admin/bwrap`（v2.1.133） |
| `sandbox.socatPath` | string | - | **（仅托管设置，Linux/WSL2）** 沙箱网络代理所用 `socat` 二进制文件的绝对路径。覆盖自动的 `PATH` 探测。仅从托管设置生效。示例：`/opt/admin/socat`（v2.1.133） |
| `sandbox.allowAppleEvents` | boolean | `false` | **（仅限 macOS）** 允许沙箱内命令发送 Apple Events 的选择启用项。使用 `open`、`osascript` 或依赖 Apple Events IPC 的浏览器认证流程的工具需要此项。**警告：** 启用后会失去代码执行隔离——Apple Events 可被用来在其他应用中执行代码（v2.1.181） |
| `sandbox.credentials` | object | — | 细粒度控制沙箱子进程环境中屏蔽哪些凭据文件和环境变量。对象包含两个数组：`files`（凭据文件条目数组——见下方子键）和 `envVars`（`{name: string, mode: string, injectHosts?: string[]}` 条目数组——`mode` 为 `"deny"`（默认，直接移除该变量）或 `"mask"`（替换为占位符，仅从用户设置/托管设置/`--settings` 生效；同一变量同时出现两种模式时 `deny` 优先），并可借助 `injectHosts` 只向所列主机暴露该值）。单个无效条目会在移除时给出警告；有效部分仍会被执行。（v2.1.187；条目对象结构自 v2.1.191 起；条目级 `mode` 和 `injectHosts` 自 v2.1.199 起） |
| `sandbox.credentials.files[].path` | string | — | 要保护的凭据文件的绝对路径或以 `~/` 开头的路径 |
| `sandbox.credentials.files[].mode` | string | `"deny"` | `"deny"` 阻止沙箱内读取该文件；`"mask"` 会拦截读取并替换为占位值，命令仍可运行但无法窃取原始凭据。**`mask` 模式仅从用户设置、托管设置或 `--settings` 生效**（v2.1.187 引入 deny；v2.1.221 引入 mask） |
| `sandbox.credentials.files[].extract` | string | — | 带单个捕获组的正则表达式，用于在文件中定位需要掩码的凭据值。当 `mode` 为 `"mask"` 且文件不是已知格式时必填。示例：`"oauth_token:\\s*(\\S+)"`（v2.1.221） |
| `sandbox.credentials.files[].injectHosts` | array | — | 即使 `mode` 为 `"mask"`，也通过 TLS 终止代理接收真实凭据值的主机名。需要配置 `sandbox.network.tlsTerminate`（v2.1.199） |
| `sandbox.credentials.files[].onExtractNoMatch` | string | `"warn"` | `extract` 正则没有任何匹配时的行为：`"warn"`（记录警告并允许读取）、`"deny"`（阻止读取）或 `"error"`（中止沙箱命令）（v2.1.221） |
| `sandbox.credentials.files[].maskDuplicates` | boolean | `false` | 为 `true` 时，同一条沙箱命令读取的其他文件和环境变量中出现的该提取凭据值也会被掩码（v2.1.221） |
| `sandbox.credentials.files[].decode` | string | - | 凭据提取的解码策略。设为 `"jwt"` 可启用感知 JWT 的掩码——文件会按 JWT 解码，并逐个掩码其中的声明。配合 `maskClaims` 指定要保护哪些声明（v2.1.224） |
| `sandbox.credentials.files[].maskClaims` | array | - | 当 `decode` 为 `"jwt"` 时，需要在沙箱命令输出中掩码其值的 JWT 声明名称列表。示例：`["access_token", "id_token"]`（v2.1.224） |
| `sandbox.credentials.awsPairs` | object | - | 针对沙箱命令的 AWS 凭据对掩码。将 AWS 访问密钥 ID 及其对应的秘密访问密钥作为关联对一起掩码。对象包含凭据对条目，用于在凭据被掩码的环境中进行 AWS SigV4 重新签名。需要相关凭据文件采用 `mask` 模式（v2.1.224） |
| `sandbox.credentials.sigv4` | object | - | 沙箱 HTTP 请求的 AWS SigV4 重新签名配置。配置后，TLS 终止代理会在凭据掩码之后用 AWS 凭据对出站请求重新签名——让沙箱命令无需直接访问原始凭据就能发起经过认证的 AWS API 调用。需要 `sandbox.network.tlsTerminate`（v2.1.224） |
| `sandbox.network.tlsTerminate` | object | — | 沙箱 bash 命令的 TLS 终止配置。设置后，Claude Code 会充当沙箱出站 HTTPS 的 TLS 中间人，从而启用凭据掩码（`sandbox.credentials` 的 `mask` 模式）。设为 `{}` 可为会话生成临时证书颁发机构，或设置 `caCertPath` 和 `caKeyPath` 以使用自己的 CA。**仅从用户设置、托管设置或 `--settings` 生效**——在 `.claude/settings.json` 和 `.claude/settings.local.json` 中会被忽略。实验性功能（v2.1.199） |
| `sandbox.credentials.allowPlaintextInject` | boolean | `false` | 允许 `mask` 凭据替换同样作用于**纯 HTTP 请求**（上游身份未经验证、凭据以明文传输）。为 `false`（默认）时，通过 `injectHosts` 进行的凭据注入仅限于 TLS 终止的 HTTPS 连接，防止凭据经未加密通道发送。仅在明文暴露可接受的受信任本地环境中使用（v2.1.199） |

**示例：**
```json
{
  "sandbox": {
    "enabled": true,
    "autoAllowBashIfSandboxed": true,
    "excludedCommands": ["git", "docker", "gh"],
    "allowUnsandboxedCommands": false,
    "network": {
      "allowUnixSockets": ["/var/run/docker.sock"],
      "allowLocalBinding": true
    }
  }
}
```

---

## <a id="plugins"></a>插件

配置 Claude Code 插件和插件市场（marketplace）。

### 插件设置

| 键 | 类型 | 作用域 | 说明 |
|-----|------|-------|-------------|
| `enabledPlugins` | object | 任意 | 启用/禁用特定插件 |
| `extraKnownMarketplaces` | object | 任意 | 添加自定义插件市场。在项目/本地设置中需先通过信任确认。别名：`additionalMarketplaces`。支持 `autoUpdate` 字段。整个条目取自优先级最高的设置文件 |
| `strictKnownMarketplaces` | array | 仅托管设置 | 允许的插件市场来源对象数组。只有与某个条目匹配的市场才被允许；**空数组会阻止一切，包括官方市场**。每个条目是 `hostPattern`、`pathPattern` 或 `skills-dir` 来源规格。别名：`allowedMarketplaces`。**所有者通配条目（v2.1.223）：** 接受 `"owner/*"` 以匹配来自某个组织的所有仓库 |
| `strictPluginOnlyCustomization` | boolean \| array | 仅托管设置 | 阻止来自用户和项目来源的技能、agent、钩子和 MCP 服务器，使它们只能来自插件或托管设置。`true` 会锁定全部四类；`["skills", "hooks"]` 这样的数组只锁定指定的几类 |
| `pluginSuggestionMarketplaces` | array | 仅托管设置 | 允许其插件在会话中作为上下文安装建议出现的市场名称白名单。限制哪些市场可以弹出“你可能需要这个插件”之类的提示（v2.1.152） |
| `skippedMarketplaces` | array | 任意 | 用户拒绝安装的市场 *（见于 JSON schema，未列于官方设置页面）* |
| `skippedPlugins` | array | 任意 | 用户拒绝安装的插件 *（见于 JSON schema，未列于官方设置页面）* |
| `pluginConfigs` | object | 托管 / 用户 / --settings | 每个插件的 MCP 服务器配置（以 `plugin@marketplace` 为键）。自 v2.1.207 起，不再从项目级 `.claude/settings.json` 或 `.claude/settings.local.json` 读取；只有用户设置、`--settings` 和托管设置会生效 |
| `blockedMarketplaces` | array | 仅托管设置 | 阻止特定插件市场。每个条目可按来源字符串、`hostPattern` 或 `pathPattern` 匹配——自 v2.1.119 起，`hostPattern` 和 `pathPattern` 匹配器会在任何下载触及文件系统之前正确执行，因此被阻止的市场绝不会落到磁盘 |
| `pluginTrustMessage` | string | 仅托管设置 | 提示用户信任插件时显示的自定义消息 |
| `disableSideloadFlags` | boolean | 仅托管设置 | 拒绝 `--plugin-dir`、`--plugin-url`、`--agents` 和 `--mcp-config` 启动参数。为 `true` 时，用户无法通过在启动时传入 sideload 参数来绕过 `strictKnownMarketplaces`。用于在托管环境中强制只通过市场分发插件（v2.1.193） |
| `disableCommandPluginSources` | boolean | 仅托管设置 | 阻止 `command` 类型的市场来源（通过本地命令动态解析插件目录）。为 `true` 时，即使插件配置中存在 `command` 类型的市场来源条目也会被忽略。用于防止使用 command 来源的插件在托管环境中加载（v2.1.229+） |
| `prependPlugins` | array | 仅托管设置（无托管层时为用户设置） | 无论用户设置如何，都注入到插件列表开头的插件。随 Claude Mods 引入（约 v2.1.287） |
| `appendPlugins` | array | 仅托管设置（无托管层时为用户设置） | 在用户插件之后注入到插件列表末尾的插件。随 Claude Mods 引入（约 v2.1.287） |

**市场来源类型：** `github`、`git`、`directory`、`settings`、`url`、`npm`、`file`、`archive`、`command`。使用 `source: 'settings'` 可以内联声明少量插件，无需搭建托管的市场仓库。使用 `source: 'archive'` 可以进行基于 zip 的插件安装并锁定 SHA-256（v2.1.224）。使用 `source: 'command'` 可以动态解析插件目录——由本地命令打印插件目录路径，每次会话重新解析；`mode: "link"` 会就地使用该目录而不是复制它（v2.1.229）。注意：`hostPattern` 是 `blockedMarketplaces` 的*匹配器*字段，不是一种来源类型。

**所有者通配条目（v2.1.223）：** `strictKnownMarketplaces` 和 `blockedMarketplaces` 现在接受 `"owner/*"` 通配条目，以匹配来自特定组织或用户的全部仓库。

**示例：**
```json
{
  "enabledPlugins": {
    "formatter@acme-tools": true,
    "deployer@acme-tools": true,
    "experimental@acme-tools": false
  },
  "extraKnownMarketplaces": {
    "acme-tools": {
      "source": {
        "source": "github",
        "repo": "acme-corp/claude-plugins"
      }
    },
    "inline-tools": {
      "source": {
        "source": "settings",
        "name": "inline-tools",
        "plugins": [
          {
            "name": "code-formatter",
            "source": { "source": "github", "repo": "acme-corp/code-formatter" }
          }
        ]
      }
    }
  }
}
```

---

## <a id="model-configuration"></a>模型配置

### 模型别名

| 别名 | 说明 |
|-------|-------------|
| `"default"` | 为你的账户类型推荐的选项 |
| `"sonnet"` | 最新的 Sonnet 模型（截至 v2.1.284，Anthropic API 上为 **Claude Sonnet 5.5**；Bedrock、Vertex、Agent Platform 和 Foundry 上为 Claude Sonnet 4.5）。默认 effort 级别为 `medium`。原生支持 1M token 上下文 |
| `"opus"` | 最新的 Opus 模型（截至 v2.1.280，Anthropic API 和大多数提供商上为 **Claude Opus 5.5**；Foundry 上为 Opus 4.6）。默认 effort 级别为 `medium`。原生支持 1M token 上下文。支持 `ultracode` effort |
| `"haiku"` | 快速的 Haiku 模型（截至 v2.1.293，Anthropic API 上为 **Claude Haiku 5.5**；其他云提供商上为 Haiku 4.5）。默认 effort 级别为 `medium` |
| `"sonnet[1m]"` | 具有 1M token 上下文的 Sonnet |
| `"opus[1m]"` | 具有 1M token 上下文的 Opus（自 v2.1.75 起是 Max、Team 和 Enterprise 的默认值） |
| `"opusplan"` | 规划用 Opus，执行用 Sonnet |
| `"fable"` | 自 v2.1.321 起为 **Claude Fable 5.2**（`claude-fable-5-2`）——长时程推理模型。Anthropic API 和大多数提供商可用。Claude 应用网关上的 `fable` 会解析为 Fable 5。默认包含 1M 上下文；`[1m]` 后缀会被自动去除（v2.1.173；v2.1.321 中更新为 Fable 5.2） |
| `"best"` | 与 `opus` 相同的模型 |

**示例：**
```json
{
  "model": "opus"
}
```

> **注意（v2.1.144）：** `/model` 会把你的选择保存为新会话的**持久默认值**。在 `/model` 的选择界面里按 `s`，可以让这次选择只对当前会话生效。`model` 设置和 `ANTHROPIC_MODEL` 同样控制持久默认值。

### 模型覆盖

为 Bedrock、Vertex 或 Foundry 部署把 Anthropic 模型 ID 映射到特定提供商的模型 ID。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `effortLevel` | string | - | 跨会话持久化 effort 级别。接受 `"low"`、`"medium"`、`"high"`、`"xhigh"`（Fable 5、Opus 5、Sonnet 5、Opus 4.7、Opus 4.8，v2.1.111）。**`"max"` 和 `"ultracode"` 仅限单次会话使用，此处不接受**——可以通过 `/effort` 或 `--settings` 为单次会话设置，但不要写入 `settings.json`。运行 `/effort <level>` 时会自动写入。在每个支持 effort 的模型上，默认 effort 为 `high`；Opus 4.7 除外，其默认为 `xhigh`。不受支持的级别会回退到当前模型支持的最高级别。**v2.1.251 之前，`/effort` 写入 `effortLevel`；自 v2.1.251 起，`/effort` 通过 `modelSettings` 按模型保存默认值**——想让不同模型有不同的 effort 默认值时，请使用 `modelSettings`。注意：Opus 5.5 及之后的 5.x 模型会忽略用户设置中的顶层 `effortLevel` |
| `modelSettings` | object | - | 按模型保存的 effort 级别和配置，以模型别名或 ID 为键。每个条目包含 `effortLevel`（以及 `maxEffortLevel`、`autoCompactWindow` 字段）。自 v2.1.251 起 `/effort` 写入此键，从而可以在不同模型上设置不同的默认 effort 级别。按模型逐个解析（而非“整个对象”）。需要 v2.1.251+。示例：`{"opus": {"effortLevel": "xhigh"}, "sonnet": {"effortLevel": "high"}}` |
| `modelPicker` | object | - | 用带标签、按顺序排列的行来定制和排序 `/model` 选择器。对象结构：`{options: [{model: "opus", label: "Opus 5"}, ...], replaceBuiltInOptions?: boolean}`。**作用域：仅用户或托管设置**——在项目和本地设置中会被忽略。**不跨设置文件合并**——定义它的优先级最高的文件提供整个对象。使用 `replaceBuiltInOptions: true` 可移除所有内置条目（v2.1.242+） |
| `modelPricing` | object | - | **（仅托管设置）** 应用于用量成本报告的按模型约定费率和折扣乘数。让组织在使用协商价格而非公开标价时，也能配置准确的成本归集（v2.1.243+） |
| `fallbackModel` | array | - | 最多 3 个备用模型 ID，当主模型不可用（例如被限流或出现容量问题）时按顺序尝试。每个条目是模型 ID 或别名；`"default"` 会展开为账户默认值。Claude Code 先尝试主模型；失败后按顺序尝试每个备用模型，遇到第一个成功响应即停止。**与大多数数组设置不同，此键不跨设置文件合并**——定义它的优先级最高的文件提供整条链；去重后超出 3 个的条目会被静默忽略（v2.1.166） |
| `modelOverrides` | object | - | 把模型选择器条目映射到特定提供商的模型 ID（例如 Bedrock 推理配置文件 ARN）。每个键是一个模型选择器条目名称，每个值是提供商模型 ID |
| `maxEffortLevel` | string | 无上限 | **（作用域例外：任意作用域）** 用户通过 `/effort`、`--effort` 或 `effortLevel` 可设置的最高 effort 级别。接受 `"low"`、`"medium"`、`"high"`、`"xhigh"` 或 `"max"`（`"max"` = 无上限）。取所有作用域中最严格的限制——用户或托管设置中更严格的限制优先于项目设置中更宽松的限制。适用于托管部署中的成本控制（v2.1.267+） |
| `deniedModels` | array | - | **（仅托管设置）** 用户无法选择的模型 ID 或别名列表。与 `availableModels` 白名单互补——`deniedModels` 采用黑名单思路，无需维护完整白名单即可阻止特定新模型。条目按 `availableModelsMatch` 规则匹配（v2.1.283+） |
| `availableModelsMatch` | string | `"prefix"` | **（仅托管设置）** `availableModels` 和 `deniedModels` 条目的匹配规则。`"prefix"`（默认）匹配任何以该条目开头的模型 ID；`"exact"` 要求完全一致。需要精确固定时使用 `"exact"`（例如只阻止 `claude-opus-5-5` 而不阻止未来的 Opus 5.x 模型）。需要 v2.1.283+ |

**示例：**
```json
{
  "modelOverrides": {
    "claude-opus-4-6": "arn:aws:bedrock:us-east-1:123456789:inference-profile/anthropic.claude-opus-4-6-v1:0",
    "claude-sonnet-4-6": "arn:aws:bedrock:us-east-1:123456789:inference-profile/anthropic.claude-sonnet-4-6-v1:0"
  }
}
```

### effort 级别

`/model` 命令提供了一个 **effort 级别**控件，用于调整模型在每次响应中投入的推理量。在 `/model` 界面中使用 ← → 方向键，可以在各个 effort 级别之间循环切换。

| effort 级别 | 说明 |
|-------------|-------------|
| Ultracode | 仅限会话：触发 ultracode 工作流。**自 v2.1.284 起**，切换 ultracode 不会改变 effort 级别——只有 `--effort ultracode`（或 `ultracode` 设置）会设置 `xhigh`。通过 `/effort ultracode` 激活——**不是 settings.json 中有效的 `effortLevel` 取值**（v2.1.203+） |
| Max | 仅限会话：在支持的模型上使用最大推理深度（Fable 5、Opus 5、Sonnet 5、Opus 4.8、Opus 4.7、Opus 4.6、Sonnet 4.6）。**不是 settings.json 中有效的 `effortLevel` 取值** |
| XHigh | 扩展的高推理深度。适用于 Fable 5.1、Opus 5.5、Sonnet 5.5、Haiku 5.5、Opus 4.7、Opus 4.8（v2.1.111）。在所有套餐上都是 Opus 4.7 的默认值；其他受支持的 4.x 模型默认为 `high` |
| High（除 Opus 4.7 外，支持 effort 的 4.x 模型的默认值） | 完整推理深度，最适合复杂任务 |
| Medium | 推理均衡，适合日常任务 |
| Low | 最少推理，响应最快 |

**使用方法：**
1. 运行 `/effort low`、`/effort medium` 或 `/effort high` 直接设置（v2.1.76+）
2. 或运行 `/model` → 选择一个模型 → 使用 **← →** 方向键调整
3. 该设置通过 `effortLevel` 键在 `settings.json` 中持久化。**自 v2.1.243 起，`/effort` 通过 `modelSettings` 保存按模型的默认值**——全局 `effortLevel` 在 `modelSettings` 中没有当前模型条目时仍是回退值

**注意：** effort 级别适用于 Opus 4.6、Sonnet 4.6、Opus 4.7、Opus 4.8 和所有 5.x 模型。默认值在 v2.1.68 中从 High 改为 Medium，随后在 v2.1.94 中对 API 密钥、Bedrock/Vertex/Foundry、Team 和 Enterprise 用户改回 **High**。在 v2.1.117 中，Pro/Max 订阅者在 Opus 4.6 和 Sonnet 4.6 上的默认值也从 `medium` 提升为 `high`，使所有层级统一为 `high`。v2.1.111 引入了 **`xhigh`**（当时仅限 Opus 4.7），并使其成为 Opus 4.7 在所有套餐上的默认 effort 级别。**v2.1.154** 增加了 **Opus 4.8**；它支持 `xhigh`，但默认为 `high`。**Fable 5.2、Opus 5.5、Sonnet 5.5 和 Haiku 5.5 默认为 `medium` effort**——低于 4.x 模型的 `high` 默认值。Opus 5 和 Sonnet 5 默认为 `high`。自 v2.1.75 起，Opus 4.6 的 1M 上下文窗口在 Max、Team 和 Enterprise 套餐上默认可用。

**effort 环境变量传播：** 在技能（skill）文件内，可用 `${CLAUDE_EFFORT}` 引用当前 effort 级别（v2.1.120）。自 v2.1.133 起，同一个 `$CLAUDE_EFFORT` 变量也会注入 Bash 工具子进程和钩子（hook）处理器的环境中，因此 shell 脚本和钩子命令可以根据当前生效的 effort 层级调整自身行为，而无需读取单独的配置文件。

### 模型环境变量

通过 `env` 键配置：

```json
{
  "env": {
    "ANTHROPIC_MODEL": "sonnet",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "custom-haiku-model",
    "ANTHROPIC_DEFAULT_SONNET_MODEL": "custom-sonnet-model",
    "ANTHROPIC_DEFAULT_OPUS_MODEL": "custom-opus-model",
    "CLAUDE_CODE_SUBAGENT_MODEL": "haiku",
    "MAX_THINKING_TOKENS": "10000"
  }
}
```

---

## <a id="display--ux"></a>显示与 UX

### 显示设置

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `statusLine` | object | - | 自定义状态栏（status line）配置 |
| `outputStyle` | string | `"default"` | 输出风格（output style）（例如 `"Explanatory"`） |
| `spinnerTipsEnabled` | boolean | `true` | 等待时显示提示 |
| `spinnerVerbs` | object | - | 自定义加载动画动词，包含 `mode`（"append" 或 "replace"）和 `verbs` 数组 |
| `spinnerTipsOverride` | object | - | 自定义加载动画提示，包含 `tips`（字符串数组）和可选的 `excludeDefault`（boolean）。`excludeDefault` 为 `true` 时只显示自定义提示；为 `false` 或缺省时，自定义提示与内置提示合并。自 v2.1.121 起，`excludeDefault: true` 还会抑制基于时间的加载提示 |
| `respectGitignore` | boolean | `true` | 在文件选择器中遵守 .gitignore |
| `prefersReducedMotion` | boolean | `false` | 减少 UI 中的动画和动效 |
| `axScreenReader` | boolean | `false` | 启用对屏幕阅读器友好的输出模式。为 `true` 时，Claude 输出纯文本，不带装饰性的框线字符、颜色和其他终端 UI 元素。在 `/config` 中显示为 **Screen reader mode**。也可通过 `--ax-screen-reader` CLI 参数启用（v2.1.181） |
| `syntaxHighlightingDisabled` | boolean | `false` | 在 diff、代码块和文件预览中禁用语法高亮。与 `CLAUDE_CODE_SYNTAX_HIGHLIGHT` 环境变量不同，后者只控制 diff 输出 |
| `fileSuggestion` | object | - | 自定义文件建议命令（见下文的文件建议配置） |
| `autoScrollEnabled` | boolean | `true` | 在全屏模式下自动滚动对话。设为 `false` 可禁用自动滚动（v2.1.110）。v2.1.119 之前的版本将此项存储在 `~/.claude.json` 中 |
| `editorMode` | string | `"normal"` | 输入框的按键绑定模式：`"normal"` 或 `"vim"`。在 `/config` 中显示为 **Editor mode**。v2.1.119 之前的版本将此项存储在 `~/.claude.json` 中 |
| `vimInsertModeRemaps` | object | - | 在 vim 插入模式下应用的自定义按键重映射。对象中的键是恰好两个可打印字符（输入序列），值是替换序列——唯一有效的目标值是 `<Esc>`。仅在 `editorMode` 为 `"vim"` 时生效。示例：`{"jk": "<Esc>", "jj": "<Esc>"}`（v2.1.208） |
| `showTurnDuration` | boolean | `true` | 在响应后显示轮次耗时消息（例如 "Cooked for 1m 6s"）。v2.1.119 之前的版本将此项存储在 `~/.claude.json` 中 |
| `teammateMode` | string | `"in-process"` | [agent 团队（Agent Teams）](https://code.claude.com/docs/en/agent-teams)成员的显示方式：`"auto"`（在 tmux 或 iTerm2 中使用分屏窗格，否则进程内运行），`"in-process"`（自 v2.1.179 起的默认值），`"tmux"`，或 `"iterm2"`（无论自动检测结果如何，都强制使用 iTerm2 分屏窗格，v2.1.186）。参见[选择显示模式](https://code.claude.com/docs/en/agent-teams#choose-a-display-mode)。v2.1.119 之前的版本将此项存储在 `~/.claude.json` 中 |
| `terminalProgressBarEnabled` | boolean | `true` | 在支持的终端（ConEmu、Ghostty 1.2.0+ 和 iTerm2 3.6.6+）中显示终端进度条。在 `/config` 中显示为 **Terminal progress bar**。v2.1.119 之前的版本将此项存储在 `~/.claude.json` 中 |
| `preferredNotifChannel` | string | `"auto"` | 任务完成和权限确认提示通知的方式。取值：`"auto"`、`"terminal_bell"`、`"iterm2"`、`"iterm2_with_bell"`、`"kitty"`、`"ghostty"`、`"notifications_disabled"`。默认值 `"auto"` 会在 iTerm2、Ghostty 和 Kitty 中发送桌面通知，在其他终端中不做任何事。设为 `"terminal_bell"` 可在任何终端中响铃。在 `/config` 中显示为 **Notifications**。参见[获取终端响铃或通知](https://code.claude.com/docs/en/terminal-config#get-a-terminal-bell-or-notification) |
| `wheelScrollAccelerationEnabled` | boolean | `true` | 在全屏模式下禁用鼠标滚轮滚动加速。设为 `false` 可使用固定的每刻度滚动步长，而不是操作系统级的加速曲线（v2.1.174） |
| `footerLinksRegexes` | array | - | 一组对象，与**轮次输出**（工具结果、文件内容、抓取的页面、Claude 的回复）进行匹配，匹配到的内容会作为链接徽章显示在页脚行。每个条目是 `{type, pattern, url, label}`，其中 `pattern` 是带命名捕获组的正则表达式，`url`/`label` 可以引用这些组。匹配的模式会在聊天 UI 底部生成一个可点击的徽章。每轮最多 5 个徽章；URL 最长 2048 个字符；允许的协议：`http`、`https`、`vscode`、`cursor`、`windsurf`、`zed`、`jetbrains`、`idea`、`slack`、`linear`、`notion`、`figma`、`vscode-insiders`。仅限用户/`--settings`/托管设置（v2.1.176） |
| `emojiCompletionEnabled` | boolean | `true` | 在输入框中启用 emoji 短代码自动补全（例如 `:tada:` → 🎉）。设为 `false` 可禁用。需要 v2.1.217+ |
| `keybindingFlavor` | string | - | 删除单词的快捷键风格。取值：`"readline"`（Bash/GNU readline 风格的 Ctrl+W——向后删除单词直到空白边界）、`"classic"`（默认的单词删除行为）。未设置时使用经典行为（v2.1.236） |
| `spellcheck` | object | - | 输入框中的拼写检查下划线。作用域：用户或托管设置。对象包含 `enabled`（boolean）、`checker`（string——`"aspell"`、`"hunspell"`、`"ispell"` 或 `"auto"`）、`language`（string——例如 `"en_US"`）和 `color`（string——下划线颜色）。通过 `/config` 设置。需要 v2.1.235+ |
| `promptCacheTtl` | string | - | 覆盖主对话的提示词缓存（prompt caching）TTL。接受 `"5m"` 或 `"1h"`。优先级顺序：`FORCE_PROMPT_CACHING_5M` > `CLAUDE_CODE_PROMPT_CACHE_TTL` > 此键 > `ENABLE_PROMPT_CACHING_1H`。与 `subagentPromptCacheTtl` 配合使用（v2.1.243+） |
| `subagentPromptCacheTtl` | string | - | 覆盖子代理、工作流和后台/辅助请求的提示词缓存 TTL。接受 `"5m"` 或 `"1h"`。优先级顺序：`FORCE_PROMPT_CACHING_5M` > `CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL` > 此键 > `ENABLE_PROMPT_CACHING_1H`。与 `promptCacheTtl` 搭配使用可独立控制（v2.1.243+） |
| `timeFormat` | string | `"auto"` | UI 中的时间显示格式。取值：`"auto"`、`"12-hour"`、`"24-hour"`、`"24-hour-utc"`，或 `strftime` 格式字符串。默认值 `"auto"` 使用系统区域设置。需要 v2.1.257+ |
| `timeZone` | string | - | 用于时间显示的 IANA 时区名称（例如 `"America/New_York"`、`"UTC"`）。未设置时使用系统时区。需要 v2.1.257+ |
| `maxProseWidth` | number | - | 文本输出的最大宽度（以字符计，最小 40）。设置后，Claude 会把长文本换行以适配该宽度。需要 v2.1.282+ |
| `subagentStatusLine` | object | - | 子代理运行时显示的自定义状态栏。对象包含 `type`（设为 `"command"`）和 `command`（shell 命令）。受 `disableAllHooks`/`allowManagedHooksOnly` 控制。需要 v2.1.214+ |
| `bashEditDiffEnabled` | boolean | - | 当 Bash 命令编辑文件时显示 diff 预览。作用域：用户或托管设置。环境变量覆盖：`CLAUDE_CODE_BASH_EDIT_DIFF`。需要 v2.1.269+ |

### 全局配置设置（`~/.claude.json`）

这些与 IDE 相关的偏好设置存储在 `~/.claude.json` 中，**而不是** `settings.json`。

> **v2.1.119 迁移说明：** 自 v2.1.119 起，`autoScrollEnabled`、`editorMode`、`showTurnDuration`、`teammateMode` 和 `terminalProgressBarEnabled` 已移入 `settings.json`，并记录在上方的显示设置表格中。更早的版本将它们存储在这里。

| 键 | 类型 | 默认值 | 说明 |
|-----|------|---------|-------------|
| `autoConnectIde` | boolean | `false` | 当 Claude Code 从外部终端启动时，自动连接到正在运行的 IDE。在 VS Code 或 JetBrains 终端之外运行时，在 `/config` 中显示为 **Auto-connect to IDE (external terminal)** |
| `autoInstallIdeExtension` | boolean | `true` | 从 VS Code 终端运行时自动安装 Claude Code IDE 扩展。在 `/config` 中显示为 **Auto-install IDE extension**。也可以通过 `CLAUDE_CODE_IDE_SKIP_AUTO_INSTALL` 环境变量禁用 |
| `externalEditorContext` | boolean | `false` | 以 `#` 注释的形式把 Claude 的上一条回复前置为上下文；用 `Ctrl+G` 打开外部编辑器时生效。设为 `true` 启用 |
| `teammateDefaultModel` | string | `null` | **已在 v2.1.234 中移除。** 之前用于在队长分派任务时为 [agent 团队（Agent Teams）](https://code.claude.com/docs/en/agent-teams)成员设置默认模型。现在成员默认继承队长的模型 |
| `diffTool` | string | `"auto"` | diff 查看器模式。`"auto"`（默认）在已连接 IDE 时在其中打开 diff；`"terminal"` 无论是否连接 IDE 都强制使用内置终端 diff 视图 |
| `permissionExplainerEnabled` | boolean | `true` | **已在 v2.1.257 中移除。** 之前会在权限确认提示旁显示一段 AI 生成的自然语言说明，解释为何请求该权限。此设置现在不起任何作用；权限解释器已从 UI 中移除 |

### 工作区与团队

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `sshConfigs` | object[] | 在 Desktop 中以下拉列表形式呈现的 SSH 连接定义。每个条目必须包含 `id`、`name` 和 `sshHost`；可选 `sshPort`、`sshIdentityFile` 和 `startDirectory`。仅从托管设置和用户设置生效——项目设置中的值会被忽略 |

**字段参考：**

| 字段 | 必填 | 说明 |
|-------|----------|-------------|
| `id` | yes | 此 SSH 连接条目的唯一标识符 |
| `name` | yes | 在 Desktop 下拉列表中显示的名称 |
| `sshHost` | yes | SSH 主机（例如 `user@dev.example.com` 或 `dev.example.com`） |
| `sshPort` | no | SSH 端口号 |
| `sshIdentityFile` | no | SSH 身份文件（私钥）的路径 |
| `startDirectory` | no | 连接后的初始工作目录 |

**示例：**
```json
{
  "sshConfigs": [
    {
      "id": "dev-vm",
      "name": "Dev VM",
      "sshHost": "user@dev.example.com",
      "sshPort": 22,
      "sshIdentityFile": "~/.ssh/id_ed25519",
      "startDirectory": "/home/user/project"
    }
  ]
}
```

### 状态栏（status line）配置

```json
{
  "statusLine": {
    "type": "command",
    "command": "~/.claude/statusline.sh",
    "padding": 2,
    "refreshInterval": 5
  }
}
```

| 字段 | 说明 |
|-------|-------------|
| `type` | 设为 `"command"` 以运行 shell 脚本 |
| `command` | 生成状态栏输出的 shell 命令或脚本路径 |
| `padding` | 附加到状态栏内容的额外水平间距（以字符为单位）。默认为 `0`。控制在界面内置间距之外的相对缩进 |
| `refreshInterval` | 除事件驱动的更新外，每隔 N 秒重新运行一次命令。最小值为 `1`。当状态栏显示基于时间的数据（例如时钟），或后台子代理（subagent）在主会话空闲时改变 git 状态时很有用。不设置则仅在事件发生时运行（v2.1.97） |
| `hideVimModeIndicator` | 为 `true` 时，从状态区中隐藏内置的 vim 模式指示器，让自定义状态栏命令来渲染它。仅在 `editorMode` 为 `"vim"` 时生效 |

**状态栏输入字段：**

状态栏命令会从 stdin 接收一个 JSON 对象。完整的 JSON schema 和示例请参见[状态栏文档](https://code.claude.com/docs/en/statusline)。

| 字段 | 说明 |
|-------|-------------|
| `model.id`, `model.display_name` | 当前模型的标识符和显示名称 |
| `cwd`, `workspace.current_dir` | 当前工作目录（两者包含相同的值；优先使用 `workspace.current_dir`） |
| `workspace.project_dir` | Claude Code 的启动目录（如果工作目录发生过变化，可能与 `cwd` 不同） |
| `workspace.added_dirs` | 通过 `/add-dir` 或 `--add-dir` 添加的其他目录 |
| `workspace.git_worktree` | 位于用 `git worktree add` 创建的链接 worktree 内时，该 worktree 的名称。在主工作树中不存在（v2.1.97） |
| `cost.total_cost_usd` | 会话总成本（美元） |
| `cost.total_duration_ms` | 会话开始以来经过的总挂钟时间（毫秒） |
| `cost.total_api_duration_ms` | 等待 API 响应所花的总时间（毫秒） |
| `cost.total_lines_added`, `cost.total_lines_removed` | 会话期间更改的代码行数 |
| `context_window.total_input_tokens`, `context_window.total_output_tokens` | 整个会话的累计 token 数 |
| `context_window.context_window_size` | 上下文窗口大小上限（以 token 计）（默认 200000，扩展上下文为 1000000） |
| `context_window.used_percentage` | 预先算好的上下文窗口已用百分比 |
| `context_window.remaining_percentage` | 预先算好的上下文窗口剩余百分比 |
| `context_window.current_usage` | 最近一次 API 调用的 token 数（输入、输出、缓存 token） |
| `exceeds_200k_tokens` | 最近一次 API 响应的总 token 数是否超过 200k（固定阈值） |
| `rate_limits.five_hour.used_percentage` | 5 小时限流的使用百分比（v2.1.80+） |
| `rate_limits.five_hour.resets_at` | 5 小时限流的重置时间戳（Unix 纪元秒） |
| `rate_limits.seven_day.used_percentage` | 7 天限流的使用百分比 |
| `rate_limits.seven_day.resets_at` | 7 天限流的重置时间戳（Unix 纪元秒） |
| `session_id` | 会话的唯一标识符 |
| `session_name` | 用 `--name` 或 `/rename` 设置的自定义会话名称。未设置自定义名称时不存在 |
| `transcript_path` | 会话记录（transcript）文件的路径 |
| `version` | Claude Code 版本 |
| `output_style.name` | 当前输出风格（output style）的名称 |
| `vim.mode` | 启用 vim 模式时的当前 vim 模式（`NORMAL` 或 `INSERT`） |
| `agent.name` | 使用 `--agent` 参数或 agent 设置运行时的 agent 名称 |
| `effort.level` | 当前的推理 effort（`low`、`medium`、`high`、`xhigh` 或 `max`）。反映会话的实时值，包括会话中途的 `/effort` 更改。当前模型不支持 effort 参数时不存在（v2.1.121） |
| `fast_mode` | 会话当前是否处于 fast mode |
| `prompt_cache.write_tokens`, `prompt_cache.read_tokens` | 最近一次 API 调用的提示词缓存（prompt caching）写入和读取 token 数。还可使用 `prompt_cache.cache_creation_input_tokens`（v2.1.251+） |
| `prompt_id` | 最近一次提示词的标识符，便于与 OTel trace 关联 |
| `rate_limits.spend_limit.used_usd` | 当前计费周期的支出限额使用量（美元）（v2.1.284+） |
| `rate_limits.spend_limit.limit_usd` | 支出限额上限（美元） |
| `rate_limits.spend_limit.period` | 计费周期名称 |
| `thinking.enabled` | 会话是否启用了扩展思考（extended thinking）（v2.1.121） |
| `worktree.name` | 当前活动 worktree 的名称（仅在 `--worktree` 会话期间存在） |
| `worktree.path` | worktree 目录的绝对路径 |
| `worktree.branch` | 该 worktree 的 git 分支名。基于钩子（hook）的 worktree 不存在此字段 |
| `worktree.original_cwd` | 进入 worktree 之前的目录 |
| `worktree.original_branch` | 进入 worktree 之前检出的 git 分支。基于钩子的 worktree 不存在此字段 |
| `pr.number` | 当前分支所关联 PR 的编号（v2.1.145+） |
| `pr.url` | 该 PR 的 URL |
| `pr.review_state` | PR 当前的审查状态（`"approved"`、`"changes_requested"`、`"commented"`、`"pending"` 等） |
| `pr.kind` | PR 类型（例如 `"github"`、`"gitlab"`） |
| `workspace.repo.host` | git 托管服务的主机名（例如 `"github.com"`） |
| `workspace.repo.owner` | 仓库所有者或组织 |
| `workspace.repo.name` | 仓库名称 |

### 文件建议配置

文件建议脚本会从 stdin 接收一个 JSON 对象（例如 `{"query": "src/comp"}`），并且必须输出最多 15 个文件路径（每行一个）。

```json
{
  "fileSuggestion": {
    "type": "command",
    "command": "~/.claude/file-suggestion.sh"
  },
  "respectGitignore": true
}
```

**示例：**
```json
{
  "statusLine": {
    "type": "command",
    "command": "git branch --show-current 2>/dev/null || echo 'no-branch'"
  },
  "spinnerTipsEnabled": true,
  "spinnerVerbs": {
    "mode": "replace",
    "verbs": ["Cooking", "Brewing", "Crafting", "Conjuring"]
  },
  "spinnerTipsOverride": {
    "tips": ["Use /compact at ~50% context", "Start with plan mode for complex tasks"],
    "excludeDefault": true
  }
}
```

---

## <a id="aws--cloud-credentials"></a>AWS 与云凭据

### AWS 设置

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `awsAuthRefresh` | string | 刷新 AWS 认证的脚本（会修改 `.aws` 目录） |
| `awsCredentialExport` | string | 输出包含 AWS 凭据的 JSON 的脚本 |

**示例：**
```json
{
  "awsAuthRefresh": "aws sso login --profile myprofile",
  "awsCredentialExport": "/bin/generate_aws_grant.sh"
}
```

### OpenTelemetry

| 键 | 类型 | 说明 |
|-----|------|-------------|
| `otelHeadersHelper` | string | 用于生成动态 OpenTelemetry 请求头的脚本 |

**示例：**
```json
{
  "otelHeadersHelper": "/bin/generate_otel_headers.sh"
}
```

---

## <a id="environment-variables-via-env"></a>环境变量（通过 `env`）

为所有 Claude Code 会话设置环境变量。

```json
{
  "env": {
    "ANTHROPIC_API_KEY": "...",
    "NODE_ENV": "development",
    "DEBUG": "true"
  }
}
```

### 常用环境变量

| 变量 | 描述 |
|----------|-------------|
| `ANTHROPIC_API_KEY` | 用于身份验证的 API 密钥 |
| `ANTHROPIC_AUTH_TOKEN` | OAuth 令牌 |
| `CLAUDE_CODE_OAUTH_TOKEN` | 用于 Claude.ai 身份验证的 OAuth 访问令牌。在 SDK 和自动化环境中可替代 `/login`。优先于钥匙串中存储的凭据 |
| `CLAUDE_CODE_OAUTH_REFRESH_TOKEN` | 用于 Claude.ai 身份验证的 OAuth 刷新令牌。设置后，`claude auth login` 会直接交换此令牌，而不用打开浏览器。需要设置 `CLAUDE_CODE_OAUTH_SCOPES` |
| `CLAUDE_CODE_OAUTH_SCOPES` | 签发刷新令牌时所用的 OAuth scope，以空格分隔（例如 `"user:profile user:inference user:sessions:claude_code"`）。设置 `CLAUDE_CODE_OAUTH_REFRESH_TOKEN` 时必需 |
| `ANTHROPIC_WORKSPACE_ID` | [工作负载身份联合（workload identity federation）](https://platform.claude.com/docs/en/manage-claude/workload-identity-federation)使用的工作区 ID。当你的联合规则作用于多个工作区时设置此项，让令牌交换知道目标工作区是哪个（v2.1.141） |
| `ANTHROPIC_BASE_URL` | 自定义 API 端点 |
| `ANTHROPIC_BEDROCK_BASE_URL` | 覆盖 Bedrock 端点 URL |
| `ANTHROPIC_BEDROCK_MANTLE_BASE_URL` | 覆盖 Bedrock Mantle 端点 URL。参见 [Mantle 端点](https://code.claude.com/docs/en/amazon-bedrock#use-the-mantle-endpoint) |
| `ANTHROPIC_BEDROCK_SERVICE_TIER` | Bedrock 服务层级：`default`、`flex` 或 `priority`。作为 `X-Amzn-Bedrock-Service-Tier` 请求头随每个请求发送。参见 [Amazon Bedrock 服务层级](https://code.claude.com/docs/en/amazon-bedrock#service-tiers)（v2.1.122） |
| `ANTHROPIC_AWS_API_KEY` | Claude Platform on AWS 的工作区 API 密钥 |
| `ANTHROPIC_AWS_BASE_URL` | 覆盖 Claude Platform on AWS 的端点 URL |
| `ANTHROPIC_AWS_WORKSPACE_ID` | Claude Platform on AWS 所需的工作区 ID |
| `CLAUDE_CODE_PROVIDER_MANAGED_BY_HOST` | 由嵌入 Claude Code 并代用户管理模型提供商路由的宿主平台设置。设置后，`settings.json` 中与提供商选择 / 端点 / 身份验证相关的环境变量（如 `CLAUDE_CODE_USE_BEDROCK`、`ANTHROPIC_BASE_URL`、`ANTHROPIC_API_KEY`）将被忽略，用户设置无法覆盖宿主的路由。针对 Bedrock/Vertex/Foundry 的自动遥测退出也会被跳过，遥测遵循标准的 `DISABLE_TELEMETRY` 退出机制（v2.1.126） |
| `ANTHROPIC_VERTEX_BASE_URL` | 覆盖 Vertex AI 端点 URL |
| `ANTHROPIC_BETAS` | 以逗号分隔的 Anthropic beta 请求头值 |
| `ANTHROPIC_VERTEX_PROJECT_ID` | 用于 Vertex AI 的 GCP 项目 ID |
| `GCLOUD_PROJECT` | 用于 Vertex AI 请求的 GCP 项目 ID（覆盖 `ANTHROPIC_VERTEX_PROJECT_ID`） |
| `GOOGLE_APPLICATION_CREDENTIALS` | 用于 Vertex AI 身份验证的 GCP 服务账号凭据文件路径 |
| `GOOGLE_CLOUD_PROJECT` | 用于 Vertex AI 请求的 GCP 项目 ID（覆盖 `ANTHROPIC_VERTEX_PROJECT_ID`） |
| `ANTHROPIC_CUSTOM_MODEL_OPTION` | 要作为自定义条目添加到 `/model` 选择器的模型 ID。用于让非标准或特定于网关的模型可供选择，而不替换内置别名 |
| `ANTHROPIC_CUSTOM_MODEL_OPTION_NAME` | `/model` 选择器中自定义模型条目的显示名称。未设置时默认为模型 ID |
| `ANTHROPIC_CUSTOM_MODEL_OPTION_DESCRIPTION` | `/model` 选择器中自定义模型条目的显示描述。未设置时默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_CUSTOM_MODEL_OPTION_SUPPORTED_CAPABILITIES` | 覆盖自定义模型条目的能力检测。取值为逗号分隔的列表（例如 `effort,thinking`）。当自定义模型支持自动检测无法确认的功能时必需。参见 [模型配置](https://code.claude.com/docs/en/model-config#customize-pinned-model-display-and-capabilities) |
| `ANTHROPIC_MODEL` | 要使用的模型名称。接受别名（`sonnet`、`opus`、`haiku`）或完整模型 ID。覆盖 `model` 设置 |
| `INIT_PROMPT` | 会话初始化时注入的自定义系统提示词 |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL` | 用自定义模型 ID 覆盖 Haiku 模型别名（例如用于第三方部署） |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL_NAME` | 在 Bedrock/Vertex/Foundry 上使用固定（pinned）模型时，自定义 `/model` 选择器中 Haiku 条目的标签。默认为模型 ID |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL_DESCRIPTION` | 自定义 `/model` 选择器中 Haiku 条目的描述。默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_DEFAULT_HAIKU_MODEL_SUPPORTED_CAPABILITIES` | 覆盖 Haiku 固定模型的能力检测。取值为逗号分隔的列表（例如 `effort,thinking`）。当固定模型支持自动检测无法确认的功能时必需 |
| `CLAUDE_PID` | 只读。在 Claude Code 生成的每个子进程（Bash 工具、钩子、状态栏（status line）命令、MCP stdio 服务器）中都设置为 Claude Code 进程的 PID。在脚本中用它向父 Claude Code 进程发信号，或检测是否属于 Claude Code 进程谱系。v2.1.214 引入 |
| `CLAUDECODE` | 在 Claude Code 生成的 shell 环境（Bash 工具、tmux 会话）中设为 `1`。在钩子或状态栏命令中不设置。用于检测脚本是否运行在 Claude Code 的 shell 里 |
| `CLAUDE_CODE_CHILD_SESSION` | 在 Claude Code 通过 Bash、PowerShell 和 Monitor 工具、钩子命令以及状态栏命令生成的子进程中设为 `1`。stdio MCP 服务器的子进程不设置。与 `CLAUDECODE` 不同，它只由 Claude Code 自己的生成路径设置（IDE 扩展不会设置），因此能可靠区分嵌套的 `claude` 会话与在 IDE 集成终端里启动的顶层 `claude`。嵌套的交互式 TUI 会话会被自动排除在 `--resume`、`--continue`、上箭头历史记录和 `claude agents` 之外。非交互的 `claude -p` 会话仍会持久化。设置 `CLAUDE_CODE_FORCE_SESSION_PERSISTENCE=1` 可覆盖这一排除逻辑（v2.1.172） |
| `CLAUDE_CODE_FORCE_SESSION_PERSISTENCE` | 设为 `1` 可覆盖将嵌套交互式 TUI 会话排除在 `--resume`、`--continue`、上箭头历史记录和 `claude agents` 之外的默认行为。默认情况下，嵌套会话（即 `CLAUDE_CODE_CHILD_SESSION=1` 的会话）会被排除，以免污染历史记录。想让嵌套会话被跟踪时，设置此项强制持久化 |
| `CLAUDE_CODE_SESSION_ID` | 只读。在 Bash 和 PowerShell 工具子进程中自动设置为当前会话 ID。与传给钩子的 `session_id` 字段一致。`/clear` 时会更新。用于让脚本和外部工具与启动它们的 Claude Code 会话关联（v2.1.132）。在 `--resume` 时也会注入 stdio MCP 服务器环境 |
| `AI_AGENT` | 由 Claude Code 在子进程环境（Bash 工具、钩子、MCP stdio 服务器）中自动设置。通用标记，表明父进程是一个 AI agent——适合那些只要被任意 AI agent 调用就调整自身行为的工具，而不用逐个检查 `CLAUDECODE` 这类 agent 专属变量 *（见 v2.1.120 更新日志，尚未出现在官方环境变量页面中）* |
| `CLAUDE_CODE_SKIP_FAST_MODE_NETWORK_ERRORS` | 设为 `1` 后，组织状态检查因网络错误失败时也允许使用 fast mode。在公司代理封锁状态端点时很有用 |
| `CLAUDE_CODE_USE_BEDROCK` | 使用 AWS Bedrock（设为 `1` 以启用） |
| `CLAUDE_CODE_USE_VERTEX` | 使用 Google Vertex AI（设为 `1` 以启用） |
| `CLAUDE_CODE_USE_FOUNDRY` | 使用 Microsoft Foundry（设为 `1` 以启用） |
| `CLAUDE_CODE_USE_MANTLE` | 使用 Bedrock [Mantle 端点](https://code.claude.com/docs/en/amazon-bedrock#use-the-mantle-endpoint)（设为 `1` 以启用） |
| `CLAUDE_CODE_USE_POWERSHELL_TOOL` | 设为 `1` 可在 Windows 上启用 PowerShell 工具（可选加入的预览功能）。启用后，Claude 可以原生运行 PowerShell 命令，而不必经由 Git Bash。仅支持原生 Windows，不支持 WSL（v2.1.84） |
| `CLAUDE_CODE_POWERSHELL_RESPECT_EXECUTION_POLICY` | 设为 `1` 后，Claude Code 在为工具调用、钩子和状态栏命令启动 PowerShell 时不再传递 `-ExecutionPolicy Bypass`，转而遵循机器上实际生效的执行策略。默认情况下，Claude Code 会在进程范围内绕过执行策略，让 `.ps1` 脚本和模块导入在默认为 Restricted 的 Windows 上也能正常工作。永远不会覆盖组策略 `MachinePolicy`/`UserPolicy`（v2.1.143） |
| `CLAUDE_CODE_REMOTE` | 只读。当 Claude Code 作为云会话运行时自动设为 `true`。在钩子或设置脚本中读取它，以判断自己是否处于云环境 |
| `CLAUDE_CODE_REMOTE_SESSION_ID` | 只读。在云会话中自动设置为当前会话的 ID。读取它来构造指回该会话记录（transcript）的链接 |
| `CLAUDE_CODE_BRIDGE_SESSION_ID` | 只读。当会话存在活跃的 Remote Control 连接时，在 Bash 工具和钩子命令子进程中自动设置。值为 `session_` 形式的会话 ID（与会话 `claude.ai/code` URL 中的标识符相同）。连接结束时移除。让脚本能链接回运行它的会话。在云会话中请改读 `CLAUDE_CODE_REMOTE_SESSION_ID`（v2.1.199） |
| `CLAUDE_REMOTE_CONTROL_SESSION_NAME_PREFIX` | 自动生成的 Remote Control 会话名的前缀。默认为机器主机名 |
| `CLAUDE_CLIENT_PRESENCE_FILE` | 指向一个文件的路径，该文件存在即表示有活跃客户端，并抑制来自 Remote Control 的移动端推送通知。在桌面客户端始终运行、不希望移动端提醒的环境里很有用 |
| `CLAUDE_CODE_DISABLE_NOTIFICATION_PRESENCE_CHECK` | 设为 `1` 后，即使用户正在会话中活跃输入也会发送推送通知。默认情况下，检测到用户活跃时会抑制通知（v2.1.193） |
| `CLAUDE_CODE_ENABLE_TELEMETRY` | 启用/禁用遥测（`0` 或 `1`） |
| `DISABLE_ERROR_REPORTING` | 禁用错误上报（设为 `1` 以禁用） |
| `DISABLE_AUTOUPDATER` | 设为 `1` 可禁用对 npm registry 的自动更新检查。也可作为仅启动时生效的变量配置——参见 [CLI 启动参数](./claude-cli-startup-flags.md#environment-variables) |
| `DISABLE_UPDATES` | 设为 `1` 可完全阻断所有更新途径——自动检查、通知以及手动 `claude update`。比 `DISABLE_AUTOUPDATER` 更严格，后者只禁用后台检查。用于必须全面禁止更新、直到显式重新启用的环境 |
| `CLAUDE_CODE_PACKAGE_MANAGER_AUTO_UPDATE` | 设为 `1` 后，有新版本可用时 Claude Code 会在后台运行你的包管理器的升级命令。适用于 Homebrew 和 WinGet 安装。其他包管理器仍会显示升级命令但不运行。参见 [自动更新](https://code.claude.com/docs/en/setup#auto-updates)（v2.1.129） |
| `CLAUDE_CODE_ENABLE_GATEWAY_MODEL_DISCOVERY` | 设为 `1` 可让 `/model` 选择器从网关的 `/v1/models` 端点获取条目——前提是 `ANTHROPIC_BASE_URL` 指向 LiteLLM、Kong 或内部代理等 Anthropic 兼容网关。默认关闭，否则由共享 API 密钥支撑的网关会暴露该密钥可访问的所有模型。发现的模型仍会按 `availableModels` 允许列表过滤（v2.1.129，是对此前自动发现行为的可选改动） |
| `DISABLE_TELEMETRY` | 禁用遥测（设为 `1` 以禁用） |
| `DO_NOT_TRACK` | 标准退出（opt-out）变量；设为 `1` 即退出遥测收集。`DISABLE_TELEMETRY` 也会遵循它 |
| `MCP_TIMEOUT` | MCP 启动超时（毫秒） |
| `MCP_CONNECT_TIMEOUT_MS` | MCP 服务器 TCP/Unix 连接阶段的超时（毫秒，默认：`5000`）。与 `MCP_TIMEOUT`（启动）和 `MCP_TOOL_TIMEOUT`（单次调用）不同 |
| `MCP_SERVER_CONNECTION_BATCH_SIZE` | 启动时并行连接的本地（stdio）MCP 服务器数量。用于在服务器较多的机器上限制启动负载 |
| `MCP_REMOTE_SERVER_CONNECTION_BATCH_SIZE` | 启动时并行连接的远程（HTTP/SSE）MCP 服务器数量。与本地批量大小分开设置，以考虑网络延迟 |
| `CLAUDE_CODE_MCP_ALLOWLIST_ENV` | 以仅含安全基线环境的方式启动 stdio MCP 服务器，剥离大部分继承的环境变量，防止凭据泄漏到不受信任的服务器进程 |
| `MAX_MCP_OUTPUT_TOKENS` | MCP 输出 token 上限（默认：25000）。输出超过 10,000 token 时会显示警告 |
| `API_TIMEOUT_MS` | API 请求超时（毫秒，默认：600000） |
| `API_FORCE_IDLE_TIMEOUT` | 覆盖流式连接的 5 分钟空闲超时。设为 `0` 完全禁用空闲超时，设为 `1` 对所有连接强制启用，或不设置以采用默认行为（在经常停滞的慢速或不可靠网关上自动启用）。对慢速 API 网关很有用（v2.1.169） |
| `CLAUDE_CODE_CONNECT_TIMEOUT_MS` | **已在 v2.1.186 中移除。** 该变量已无任何效果。请改用 `API_TIMEOUT_MS`。此前控制流式 API 请求的连接、TLS 和响应头阶段超时 |
| `CLAUDE_AFK_TIMEOUT_MS` | 当 `askUserQuestionTimeout` 被设为一段时长时，未回答的 AskUserQuestion 对话框在多少毫秒后自动继续。自 v2.1.200 起，默认值为 `"never"`（不自动继续），由 `askUserQuestionTimeout` 控制；此环境变量只在有超时时长时生效。设为 `0` 会立即关闭对话框。若要让问题保持打开，建议改用 `askUserQuestionTimeout: "never"`（v2.1.198；默认值在 v2.1.200 更改） |
| `CLAUDE_AFK_COUNTDOWN_MS` | 未回答的 AskUserQuestion 对话框在自动继续前多少毫秒开始屏幕倒计时（默认：`20000` / 20 秒）（v2.1.198） |
| `BASH_MAX_TIMEOUT_MS` | Bash 命令超时 |
| `BASH_MAX_OUTPUT_LENGTH` | bash 输出长度上限 |
| `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` | 自动压缩（auto-compact）触发阈值百分比（1-100）。默认约 95%。设低一些（例如 `50`）可更早触发压缩。高于 95% 的值无效。用 `/context` 监控当前用量。示例：`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=50 claude` |
| `CLAUDE_CODE_MAX_CONTEXT_TOKENS` | 覆盖 Claude Code 为当前模型假定的上下文窗口大小。仅在同时设置 `DISABLE_COMPACT` 时生效。当你通过 `ANTHROPIC_BASE_URL` 路由到的模型，其上下文窗口与按名称内置的大小不一致时使用 |
| `CLAUDE_BASH_MAINTAIN_PROJECT_WORKING_DIR` | 设为 `1` 后，每条 Bash 或 PowerShell 命令执行完都会**返回原始工作目录**。默认情况下，命令内部造成的目录切换会延续到下一条命令——此变量在每次调用后恢复原始 cwd |
| `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS` | 禁用后台任务（设为 `1` 以禁用） |
| `CLAUDE_CODE_DISABLE_BG_SHELL_PRESSURE_REAP` | 设为 `1` 可禁用内存压力下对空闲后台 shell 命令的自动回收。未设置时，Claude Code 会在内存压力下自动回收空闲的后台 shell 以释放资源 |
| `CLAUDE_CODE_DISABLE_BG_EXIT_HANDOFF` | 设为 `1` 后，当监督进程（supervisor）停止、重启或更新某个后台会话的进程时，该会话正在运行的后台 shell 命令、动态工作流和后台子代理（subagent）也会随之停止。默认情况下它们会交接给该会话的下一个进程（v2.1.198） |
| `CLAUDE_CODE_DISABLE_ADVISOR_TOOL` | 设为 `1` 可禁用 advisor 工具和 `/advisor` 命令。相当于以环境变量方式省略 advisor 功能。与 `advisorModel` 搭配进行 advisor 配置（最低版本 v2.1.98） |
| `CLAUDE_CODE_DISABLE_AGENT_VIEW` | 设为 `1` 可关闭后台 agent 和 agent 视图（`claude agents`、`--bg`、`/background`、按需监督进程）。相当于环境变量版的 `disableAgentView` 设置 |
| `CLAUDE_CODE_DISABLE_EXPLORE_PLAN_AGENTS` | 设为 `1` 可禁用内置的 Explore 和 Plan 子代理。Claude 会改用搜索工具或通用子代理来探索。计划模式（plan mode）会直接读取文件，而不是启动 Explore 和 Plan agent（v2.1.198） |
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` | 启用实验性的 agent 团队（Agent Teams）功能（设为 `1` 以启用）。允许在会话内生成相互协作的子代理团队。也可作为仅启动时生效的变量配置——参见 [CLI 启动参数](./claude-cli-startup-flags.md#environment-variables) |
| `CLAUDE_CODE_DISABLE_WORKFLOWS` | 设为 `1` 可禁用[动态工作流](https://code.claude.com/docs/en/workflows)（`/workflows`）及捆绑的工作流斜杠命令。相当于环境变量版的 `disableWorkflows` 设置 |
| `CLAUDE_CODE_ENABLE_AUTO_MODE` | **自 v2.1.207 起，自动模式（auto mode）在 Bedrock、Vertex AI 和 Foundry 上默认可用——不再需要这个选择加入开关。**此前（v2.1.158–v2.1.206）：设为 `1` 可让[自动模式](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)在这些提供商上可用。在设置中使用 `disableAutoMode: "disable"` 可关闭自动模式 |
| `CLAUDE_CODE_DISABLE_BUNDLED_SKILLS` | 设为 `1` 可对模型隐藏 Claude Code 的内置能力（捆绑技能）。相当于环境变量版的 `disableBundledSkills` 设置（v2.1.169） |
| `CLAUDE_CODE_DISABLE_ARTIFACT` | 设为 `1` 可禁用 [Artifact](https://code.claude.com/docs/en/artifacts) 工具，该工具会把会话输出发布为 claude.ai 上的私有网页。等效于 `disableArtifact` 设置 |
| `CLAUDE_CODE_ARTIFACT_AUTO_OPEN` | 设为 `0` 后，发布新 artifact 时 Claude Code 不会自动打开浏览器。无论此项如何设置，重新发布已有 artifact 都不会打开浏览器 |
| `ENABLE_TOOL_SEARCH` | MCP 工具搜索阈值（例如 `auto:5`） |
| `ENABLE_PROMPT_CACHING_1H` | 选择使用 1 小时的提示词缓存（prompt caching）TTL。取代已弃用的 `ENABLE_PROMPT_CACHING_1H_BEDROCK` |
| `FORCE_PROMPT_CACHING_5M` | 强制使用 5 分钟的提示词缓存 TTL |
| `CLAUDE_CODE_ENABLE_AWAY_SUMMARY` | 用于退出离开摘要 / 空闲会话回顾。设为 `0` 以禁用。与 `awaySummaryEnabled` 设置配合使用（v2.1.110） |
| `DISABLE_PROMPT_CACHING` | 禁用所有提示词缓存（设为 `1` 以禁用） |
| `DISABLE_PROMPT_CACHING_HAIKU` | 禁用 Haiku 的提示词缓存 |
| `DISABLE_PROMPT_CACHING_SONNET` | 禁用 Sonnet 的提示词缓存 |
| `DISABLE_PROMPT_CACHING_OPUS` | 禁用 Opus 的提示词缓存 |
| `ENABLE_PROMPT_CACHING_1H_BEDROCK` | **已弃用。** 在 Bedrock 上请求 1 小时缓存 TTL（设为 `1` 以启用）。已被 `ENABLE_PROMPT_CACHING_1H` 取代 |
| `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` | 禁用实验性 beta 功能（设为 `1` 以禁用） |
| `CLAUDE_CODE_SHELL` | 覆盖自动 shell 检测 |
| `CLAUDE_CODE_FILE_READ_MAX_OUTPUT_TOKENS` | 覆盖默认的文件读取 token 上限 |
| `CLAUDE_CODE_GLOB_HIDDEN` | 设为 `false` 后，Claude 调用 Glob 工具时结果会排除点文件（dotfiles）。默认包含。不影响 `@` 文件自动补全、`ls`、Grep 或 Read |
| `CLAUDE_CODE_GLOB_NO_IGNORE` | 设为 `false` 可让 Glob 工具遵循 `.gitignore` 模式。默认情况下，Glob 返回所有匹配文件，包括被 gitignore 忽略的文件。不影响 `@` 文件自动补全，后者有自己的 `respectGitignore` 设置 |
| `CLAUDE_CODE_GLOB_TIMEOUT_SECONDS` | Glob 文件发现的超时时间（秒） |
| `CLAUDE_CODE_ENABLE_TASKS` | 控制会话使用结构化 Task 工具（`TaskCreate`、`TaskUpdate`、`TaskGet`、`TaskList`）还是旧版 `TodoWrite` 工具。自 v2.1.142 起，Task 工具在所有模式下都是默认。设为 `0` 可回退到 `TodoWrite` |
| `CLAUDE_CODE_SIMPLE` | 设为 `1` 可使用最小化的系统提示词，且只带 Bash、文件读取和文件编辑工具运行。也可作为仅启动时生效的变量配置——参见 [CLI 启动参数](./claude-cli-startup-flags.md#environment-variables) |
| `CLAUDE_CODE_EXIT_AFTER_STOP_DELAY` | 空闲指定时长（毫秒）后自动退出 SDK 模式 |
| `CLAUDE_CODE_DISABLE_ADAPTIVE_THINKING` | 禁用自适应思考（adaptive thinking）（设为 `1` 以禁用） |
| `CLAUDE_CODE_DISABLE_THINKING` | 强制禁用扩展思考（extended thinking）（设为 `1` 以禁用） |
| `DISABLE_INTERLEAVED_THINKING` | 阻止发送交错思考（interleaved thinking）beta 请求头（设为 `1` 以禁用） |
| `CLAUDE_CODE_DISABLE_1M_CONTEXT` | 通过自动压缩把所有 1M 上下文窗口模型限制在 200K 上下文大小。自 v2.1.223 起，这适用于所有 1M 模型（不只一个）。设为 `1` 可在整个部署中禁用 1M 上下文 |
| `CLAUDE_CODE_ACCOUNT_UUID` | 覆盖用于身份验证的账户 UUID |
| `CLAUDE_CODE_DISABLE_GIT_INSTRUCTIONS` | 禁用与 git 相关的系统提示词指令 |
| `CLAUDE_CODE_ATTRIBUTION_HEADER` | 设为 `0` 可在系统提示词中省略 Claude Code 署名块 |
| `CLAUDE_CODE_NEW_INIT` | 设为 `true` 可让 `/init` 运行交互式设置流程。在探索代码库之前询问要生成哪些文件（CLAUDE.md、技能（skill）、钩子（hook））。不设置时，`/init` 会自动生成一个 CLAUDE.md |
| `CLAUDE_CODE_PLUGIN_SEED_DIR` | 一个或多个只读插件种子目录的路径，Unix 上用 `:` 分隔，Windows 上用 `;` 分隔。把预先填充好的插件打包进容器镜像。Claude Code 会在启动时从这些目录注册插件市场（marketplace），并直接使用预缓存的插件而无需重新克隆 |
| `ENABLE_CLAUDEAI_MCP_SERVERS` | 启用 Claude.ai 的 MCP 服务器 |
| `CLAUDE_CODE_EFFORT_LEVEL` | 设置 effort 级别：`low`、`medium`、`high`、`xhigh`（Fable 5.x、Opus 5.x、Sonnet 5.x、Haiku 5.x、Opus 4.7、Opus 4.8，v2.1.111+）、`max`（所有支持 effort 的模型）或 `auto`（使用模型默认值）。优先于 `/effort` 和 `effortLevel` 设置。`maxEffortLevel` 上限仍然适用。也可作为仅启动时生效的变量配置——参见 [CLI 启动参数](./claude-cli-startup-flags.md#environment-variables) |
| `CLAUDE_EFFORT` | 只读。注入 Bash 工具子进程和钩子处理器，值为当前生效的 effort 级别，让 shell 脚本和钩子能适配当前档位（与 `CLAUDE_CODE_EFFORT_LEVEL` 配套；v2.1.133）。在技能文件中使用 `${CLAUDE_EFFORT}` *（见更新日志，不在官方环境变量页面中——只读，不可由用户配置）* |
| `CLAUDE_CODE_ALWAYS_ENABLE_EFFORT` | 设为 `1` 可在所有模型上强制启用 effort 参数，即使是通常不支持 effort 级别选择的模型。让 `/effort` 和 `effortLevel` 设置能在标准支持 effort 的模型之外生效（v2.1.154） |
| `CLAUDE_CODE_MAX_TURNS` | 停止前的最大 agent 轮数 |
| `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` | 等同于同时设置 `DISABLE_AUTOUPDATER`、`DISABLE_FEEDBACK_COMMAND`、`DISABLE_ERROR_REPORTING` 和 `DISABLE_TELEMETRY` |
| `CLAUDE_CODE_SKIP_SETTINGS_SETUP` | 跳过首次运行的设置流程 *（不在官方文档中——未经验证）* |
| `CLAUDE_CODE_PROMPT_CACHING_ENABLED` | 覆盖提示词缓存行为 *（不在官方文档中——未经验证）* |
| `CLAUDE_CODE_DISABLE_TOOLS` | 要禁用的工具列表，以逗号分隔 *（不在官方文档中——未经验证）* |
| `CLAUDE_CODE_DISABLE_MCP` | 禁用所有 MCP 服务器（设为 `1` 以禁用）*（不在官方文档中——未经验证）* |
| `CLAUDE_CODE_MAX_OUTPUT_TOKENS` | 每次响应的最大输出 token 数。默认值和上限因模型而异；未知模型默认 32,000，上限 128,000。覆盖各模型的默认值 |
| `CLAUDE_CODE_DISABLE_FAST_MODE` | 完全禁用 fast mode（设为 `1` 以禁用） |
| `CLAUDE_CODE_OPUS_4_6_FAST_MODE_OVERRIDE` | **已在 v2.1.160 中移除**——该环境变量已无任何效果。无论此变量如何，fast mode 都在默认模型上运行。此前它把 [fast mode](https://code.claude.com/docs/en/fast-mode) 固定到 Claude Opus 4.6 而不是默认模型（v2.1.142–v2.1.159） |
| `CLAUDE_CODE_DISABLE_NONSTREAMING_FALLBACK` | 设为 `1` 可在流式请求中途失败时禁用非流式回退。流式错误会改为传播到重试层。当代理或网关导致回退产生重复工具执行时很有用（v2.1.83） |
| `CLAUDE_ENABLE_STREAM_WATCHDOG` | 流式空闲看门狗（watchdog），用于中止停滞的流。自 v2.1.163 起默认启用；设为 `0` 可禁用 |
| `CLAUDE_CODE_ENABLE_FINE_GRAINED_TOOL_STREAMING` | 在 Anthropic API 上默认启用（v2.1.139+）；设为 `0` 可退出 |
| `CLAUDE_CODE_DISABLE_AUTO_MEMORY` | 禁用自动记忆（auto memory）（设为 `1` 以禁用） |
| `CLAUDE_CODE_DISABLE_FILE_CHECKPOINTING` | 禁用 `/rewind` 的文件检查点（checkpoint）（设为 `1` 以禁用） |
| `CLAUDE_CODE_DISABLE_ATTACHMENTS` | 禁用附件处理（设为 `1` 以禁用） |
| `CLAUDE_CODE_DISABLE_CLAUDE_MDS` | 阻止加载 CLAUDE.md 文件（设为 `1` 以禁用） |
| `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD` | 从启动时通过 `--add-dir` 指定的额外目录加载 CLAUDE.md 记忆文件（设为 `1` 以启用）。也可作为仅启动时生效的变量配置——参见 [CLI 启动参数](./claude-cli-startup-flags.md#environment-variables) |
| `CLAUDE_CODE_DISABLE_POLICY_SKILLS` | 跳过从系统级托管技能目录加载技能（设为 `1` 以禁用） |
| `CLAUDE_CODE_RESUME_INTERRUPTED_TURN` | 若上一个会话在轮次中途结束则自动恢复（设为 `1` 以启用） |
| `CLAUDE_CODE_RESUME_INTERRUPTED_TURN_MAX_AGE_MS` | 重启时会被自动恢复的中断轮次的最大时长（毫秒）。超过该时长的轮次会被跳过。仅在 `CLAUDE_CODE_RESUME_INTERRUPTED_TURN=1` 时适用 |
| `CLAUDE_CODE_RESUME_PROMPT` | 在自动恢复的中断轮次开头注入的自定义提示词。默认为内置的继续消息 |
| `CLAUDE_CODE_SAFE_MODE` | 设为 `1` 可在不加载 CLAUDE.md、技能、插件、钩子、MCP 服务器或其他外部配置的情况下启动 Claude Code。等效于 `--safe-mode` CLI 参数。用于在干净环境中审计会话或排查问题 |
| `CLAUDE_CODE_SKIP_PROMPT_HISTORY` | 设为 `1` 可跳过把提示词历史和会话记录写入磁盘。设置了此变量启动的会话不会出现在 `--resume`、`--continue` 或上箭头历史中。用于一次性的脚本化会话 |
| `CLAUDE_CODE_USER_EMAIL` | 同步提供用户邮箱用于身份验证 |
| `CLAUDE_CODE_ORGANIZATION_UUID` | 同步提供组织 UUID 用于身份验证 |
| `CLAUDE_CONFIG_DIR` | 自定义配置目录（覆盖默认的 `~/.claude`） |
| `CLAUDE_CODE_TMPDIR` | 覆盖内部临时文件使用的临时目录。Claude Code 会在该路径后追加 `/claude/`。默认值：Unix/macOS 上为 `/tmp`，Windows 上为 `os.tmpdir()` |
| `ANTHROPIC_CUSTOM_HEADERS` | API 请求的自定义请求头（`Name: Value` 格式，多个请求头以换行分隔） |
| `CLAUDE_CODE_EXTRA_BODY` | 要合并进每个 API 请求体顶层的 JSON 对象。用于注入厂商特定字段（例如自定义网关的路由提示） |
| `CLAUDE_CODE_PROPAGATE_TRACEPARENT` | 设为 `1` 后，经由自定义代理路由请求时会透传 W3C `traceparent` 请求头，把 Claude Code 的追踪与你的上游遥测关联起来 |
| `ANTHROPIC_FOUNDRY_API_KEY` | 用于 Microsoft Foundry 身份验证的 API 密钥 |
| `ANTHROPIC_FOUNDRY_BASE_URL` | Foundry 资源的 Base URL |
| `ANTHROPIC_FOUNDRY_RESOURCE` | Foundry 资源名称 |
| `ANTHROPIC_FOUNDRY_AUTH_TOKEN` | 用于 Foundry 的 Azure 身份验证令牌（替代服务主体（service principal）认证，v2.1.203+） |
| `AWS_BEARER_TOKEN_BEDROCK` | 用于身份验证的 Bedrock API 密钥 |
| `ANTHROPIC_SMALL_FAST_MODEL` | **已弃用**——请改用 `ANTHROPIC_DEFAULT_HAIKU_MODEL` |
| `ANTHROPIC_SMALL_FAST_MODEL_AWS_REGION` | 已弃用的 Haiku 类模型覆盖所用的 AWS 区域 |
| `CLAUDE_CODE_SHELL_PREFIX` | 加在 bash 命令前面的命令前缀 |
| `BASH_DEFAULT_TIMEOUT_MS` | bash 命令默认超时（毫秒） |
| `CLAUDE_CODE_SKIP_BEDROCK_AUTH` | 跳过 Bedrock 的 AWS 身份验证（设为 `1` 以跳过） |
| `CLAUDE_CODE_AWS_CHAIN_RESOLVE_TIMEOUT_MS` | Bedrock 上解析 AWS 凭据链的超时（毫秒）。在没有凭据来源的环境中设低一些（例如 `5000`），让凭据链快速失败。默认：`60000`（60 秒）（v2.1.207） |
| `CLAUDE_CODE_DISABLE_BEDROCK_CONTENT_TYPE_GUARD` | 设为 `1` 可禁用拒绝意外 MIME 类型响应的 Bedrock content-type 防护。当网关返回非标准内容类型但响应体有效时使用（v2.1.208） |
| `CLAUDE_CODE_SKIP_FOUNDRY_AUTH` | 跳过 Foundry 的 Azure 身份验证（设为 `1` 以跳过） |
| `CLAUDE_CODE_SKIP_MANTLE_AUTH` | 跳过 Bedrock Mantle 的 AWS 身份验证（例如使用 LLM 网关时） |
| `CLAUDE_CODE_SKIP_VERTEX_AUTH` | 跳过 Vertex 的 Google 身份验证（设为 `1` 以跳过） |
| `CLAUDE_CODE_PROXY_RESOLVES_HOSTS` | 允许代理执行 DNS 解析 |
| `CLAUDE_CODE_API_KEY_HELPER_TTL_MS` | `apiKeyHelper` 的凭据刷新间隔（毫秒） |
| `CLAUDE_CODE_CLIENT_CERT` | mTLS 的客户端证书路径 |
| `CLAUDE_CODE_CLIENT_KEY` | mTLS 的客户端私钥路径 |
| `CLAUDE_CODE_CLIENT_KEY_PASSPHRASE` | 加密 mTLS 密钥的口令 |
| `CLAUDE_CODE_CERT_STORE` | TLS 连接的 CA 证书来源列表，逗号分隔：`bundled`（Claude Code 自带的 Mozilla CA 集合）和/或 `system`（操作系统信任库）。默认：`bundled,system`。使用系统信任库需要原生二进制发行版；在 Node.js 运行时上，无论此值如何都只使用捆绑集合（v2.1.101） |
| `CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS` | 插件市场 git clone 超时（毫秒，默认：120000） |
| `CLAUDE_CODE_PLUGIN_PREFER_HTTPS` | 设为 `1` 后，克隆 GitHub `owner/repo` 简写形式的插件源时改用 HTTPS 而不是 SSH。适用于插件安装/更新以及 `/plugin marketplace add`/`update`。在没有为 `github.com` 配置 SSH 密钥的 CI runner 或容器中很有用（v2.1.141） |
| `CLAUDE_CODE_PLUGIN_CACHE_DIR` | 覆盖插件根目录 |
| `CLAUDE_CODE_DISABLE_OFFICIAL_MARKETPLACE_AUTOINSTALL` | 跳过自动添加官方插件市场（设为 `1` 以禁用） |
| `CLAUDE_CODE_SYNC_PLUGIN_INSTALL` | 首次查询前等待插件安装完成（设为 `1` 以启用） |
| `CLAUDE_CODE_SYNC_PLUGIN_INSTALL_TIMEOUT_MS` | 同步插件安装的超时（毫秒） |
| `CLAUDE_CODE_SYNC_SKILLS` | 设为 `1` 可在首次查询前等待技能同步完成，确保会话开始前技能是最新的 |
| `CLAUDE_CODE_SYNC_SKILLS_INSTALL_TIMEOUT_MS` | 同步技能同步流程中安装阶段的超时（毫秒） |
| `CLAUDE_CODE_SYNC_SKILLS_WAIT_TIMEOUT_MS` | 当 `CLAUDE_CODE_SYNC_SKILLS=1` 时，等待所有技能同步完成的总超时（毫秒） |
| `CLAUDE_CODE_PLUGIN_KEEP_MARKETPLACE_ON_FAILURE` | 设为 `1` 后，`git pull` 失败时保留现有的插件市场缓存，而不是清空后重新克隆。在离线或气隙隔离环境中很有用——重新克隆会以同样方式失败 |
| `CLAUDE_CODE_ENABLE_BACKGROUND_PLUGIN_REFRESH` | 后台安装完成后，在会话轮次边界刷新插件状态（设为 `1` 以启用）。不设置时，新安装的插件要到下一个会话才生效 |
| `CLAUDE_CODE_HIDE_ACCOUNT_INFO` | 在界面中隐藏邮箱/组织信息 *（不在官方文档中——未经验证）* |
| `CLAUDE_CODE_DISABLE_CRON` | 禁用定时/cron 任务（设为 `1` 以禁用） |
| `DISABLE_INSTALLATION_CHECKS` | 禁用安装警告 |
| `DISABLE_FEEDBACK_COMMAND` | 禁用 `/feedback` 命令。旧名称 `DISABLE_BUG_COMMAND` 也被接受 |
| `DISABLE_DOCTOR_COMMAND` | 隐藏 `/doctor` 命令（设为 `1` 以禁用） |
| `DISABLE_LOGIN_COMMAND` | 隐藏 `/login` 命令（设为 `1` 以禁用） |
| `DISABLE_LOGOUT_COMMAND` | 隐藏 `/logout` 命令（设为 `1` 以禁用） |
| `DISABLE_UPGRADE_COMMAND` | 隐藏 `/upgrade` 命令（设为 `1` 以禁用） |
| `DISABLE_EXTRA_USAGE_COMMAND` | 隐藏 `/extra-usage` 命令——该命令在 v2.1.144 已改名为 `/usage-credits`，但此环境变量名未变（设为 `1` 以禁用） |
| `DISABLE_INSTALL_GITHUB_APP_COMMAND` | 隐藏 `/install-github-app` 命令（设为 `1` 以禁用） |
| `DISABLE_NON_ESSENTIAL_MODEL_CALLS` | 禁用装饰性文案和非必要的模型调用 *（不在官方文档中——未经验证）* |
| `CLAUDE_CODE_DEBUG_LOGS_DIR` | 覆盖调试日志文件路径。尽管名字如此，这是一个文件路径而不是目录。需要单独通过 `--debug`、`/debug` 或 `DEBUG` 环境变量启用调试模式；只设置此变量不会开启日志。使用 `--debug-file` 可以一步完成启用调试模式和设置路径。默认：`~/.claude/debug/<session-id>.txt` |
| `CLAUDE_CODE_DEBUG_LOG_LEVEL` | 调试日志的最低级别 |
| `CLAUDE_AUTO_BACKGROUND_TASKS` | 强制把长任务自动转入后台（设为 `1` 以启用） |
| `CLAUDE_CODE_DISABLE_LEGACY_MODEL_REMAP` | 阻止把 Opus 4.0/4.1 重映射到更新的模型（设为 `1` 以禁用） |
| `FALLBACK_FOR_ALL_PRIMARY_MODELS` | 对所有主模型（而不只是默认模型）触发回退模型（设为 `1` 以启用） |
| `CCR_FORCE_BUNDLE` | 设为 `1` 可强制 `claude --remote` 打包并上传你的本地仓库，即使 GitHub 访问可用。也可作为仅启动时生效的变量配置——参见 [CLI 启动参数](./claude-cli-startup-flags.md#environment-variables) |
| `CLAUDE_CODE_GIT_BASH_PATH` | 仅限 Windows：Git Bash 可执行文件（`bash.exe`）的路径。当 Git Bash 已安装但不在 PATH 中时使用 |
| `DISABLE_COST_WARNINGS` | 禁用成本警告消息 |
| `CLAUDE_CODE_SUBAGENT_MODEL` | 子代理的默认模型（例如 `haiku`、`sonnet`）。**自 v2.1.238 起（破坏性变更）：**从此前的覆盖项改为默认值——显式设置模型的 agent 定义，以及传入显式模型的子代理工具调用，现在都优先于此变量 |
| `CLAUDE_CODE_FORWARD_SUBAGENT_TEXT` | 设为 `1` 可把子代理的流式文本输出实时转发给父会话。默认情况下，子代理输出会缓冲到子代理完成。自 v2.1.219 起，深度 2 以上的嵌套子代理也支持转发（v2.1.211） |
| `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB` | 设为 `1` 可从子进程环境（Bash 工具、钩子、MCP stdio 服务器）中剥离 Anthropic 和云提供商的凭据。当子进程不应继承 API 密钥时，作为纵深防御（defense-in-depth）手段使用（v2.1.83） |
| `CLAUDE_CODE_SCRIPT_CAPS` | 一个 JSON 对象，在设置了 `CLAUDE_CODE_SUBPROCESS_ENV_SCRUB` 时限制特定脚本每个会话可被调用的次数。键是与命令文本匹配的子串；值是整数调用上限。例如 `{"deploy.sh": 2}` 允许 `deploy.sh` 最多被调用两次。匹配基于子串；通过 `xargs` 或 `find -exec` 在运行时扇出的情况检测不到——这是一种纵深防御控制 |
| `CLAUDE_CODE_PERFORCE_MODE` | 设为 `1` 可启用感知 Perforce 的写保护。设置后，如果目标文件缺少所有者写位，Edit、Write 和 NotebookEdit 会失败并提示 `p4 edit <file>`——Perforce 会在同步的文件上清除该位，直到用 `p4 edit` 打开文件。防止 Claude Code 绕过 Perforce 变更跟踪（v2.1.98） |
| `CLAUDE_CODE_PROCESS_WRAPPER` | 在启动时包裹 Claude Code 进程。指定包装可执行文件及其参数；Claude Code 会作为最后一个参数追加。用于性能分析工具、沙箱或追踪（例如 `CLAUDE_CODE_PROCESS_WRAPPER="strace -e trace=file"`） |
| `CLAUDE_CODE_MAX_RETRIES` | 覆盖 API 请求重试次数（默认：10） |
| `CLAUDE_CODE_RETRY_WATCHDOG` | 把非容量类 API 错误的重试次数提高到 300。标准重试上限（`CLAUDE_CODE_MAX_RETRIES`，默认：10）仍适用于容量类错误（v2.1.199） |
| `CLAUDE_CODE_MAX_TOOL_USE_CONCURRENCY` | 并行只读工具数量上限（默认：10） |
| `CLAUDE_CODE_MAX_WEB_SEARCHES_PER_SESSION` | 每个会话允许的最大网络搜索次数（默认：`200`）。防止长 agent 会话中工具调用失控。自 v2.1.290 起，该配额还会按 `CLAUDE_CODE_WEB_SEARCH_REFILLS_PER_HOUR` 的速率每小时补充 |
| `CLAUDE_CODE_MAX_SUBAGENTS_PER_SESSION` | 每个会话可生成的子代理（subagent）数量上限（默认：`200`）。防止深度嵌套的 agent 工作流耗尽资源 |
| `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` | 并发运行的子代理数量上限（默认：`20`）。限制并行的 agent 扇出；超出的 agent 会排队，等有空位再运行（v2.1.217） |
| `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` | 子代理的最大嵌套深度（自 v2.1.219 起默认为 `3`）。达到深度上限的子代理无法再生成更多子代理（v2.1.217） |
| `CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS` | 在 SDK 模式下禁用内置子代理类型（设为 `1` 以禁用） |
| `CLAUDE_AGENT_SDK_MCP_NO_PREFIX` | 在 SDK 模式下跳过 MCP 工具的 `mcp__<server>__` 前缀（设为 `1` 以启用） |
| `CLAUDE_ASYNC_AGENT_STALL_TIMEOUT_MS` | 后台子代理的停滞超时（毫秒，默认：600000 / 10 分钟）。子代理在此时长内没有任何输出就会被终止 |
| `MCP_CONNECTION_NONBLOCKING` | 设为 `true` 可在 `-p` 模式下完全跳过 MCP 连接等待。把 `--mcp-config` 服务器的连接时间限制在 5 秒内，而不是阻塞在最慢的服务器上 |
| `CLAUDE_CODE_MCP_AUTO_BACKGROUND_MS` | 慢速 MCP 工具调用在多少毫秒后自动转入后台（默认：`120000` / 2 分钟）。超过该阈值的 MCP 调用会在后台继续运行，不阻塞 agent 轮次 |
| `CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT` | MCP 工具调用的空闲超时（毫秒）。工具调用在此窗口内没有流式响应就会被取消。用于网关或 MCP 服务器静默挂起的场景——不同于 `MCP_TOOL_TIMEOUT`，后者是总时长上限（v2.1.187） |
| `CLAUDE_CODE_SESSIONEND_HOOKS_TIMEOUT_MS` | SessionEnd 钩子的超时（毫秒，取代原先硬编码的 1.5 秒上限） |
| `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP` | Stop 钩子可以阻止会话结束的最大次数（默认：`8`）。达到该次数后，无论钩子退出码如何，会话都会结束 |
| `CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY` | 禁用反馈问卷提示（设为 `1` 以禁用） |
| `CLAUDE_CODE_ENABLE_FEEDBACK_SURVEY_FOR_OTEL` | 设为 `1` 后，当发往 Anthropic 的非必要流量被阻断时，会话质量问卷会改道到你自己的 OpenTelemetry 收集器。问卷评分只作为 OTEL 事件发送到你配置的收集器——不会向 Anthropic 发送任何问卷数据。在设置了 `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC`、`DISABLE_TELEMETRY` 或 `DO_NOT_TRACK` 时生效，否则无效。`CLAUDE_CODE_DISABLE_FEEDBACK_SURVEY` 和组织的产品反馈策略优先（v2.1.136） |
| `CLAUDE_CODE_DISABLE_TERMINAL_TITLE` | 禁用终端标题更新（设为 `1` 以禁用） |
| `CLAUDE_CODE_TMUX_TRUECOLOR` | 设为 `1` 可在 tmux 内允许 24 位真彩色输出。默认情况下，设置了 `$TMUX` 时 Claude Code 会把颜色限制在 256 色，因为除非专门配置，tmux 不透传真彩色转义序列。先把 `set -ga terminal-overrides ',*:Tc'` 加入你的 `~/.tmux.conf`，然后再设置此项 |
| `CLAUDE_CODE_NO_FLICKER` | 设为 `1` 可启用无闪烁的备用屏幕（alt-screen）渲染。消除全屏重绘时的视觉闪烁（v2.1.88） |
| `CLAUDE_CODE_ALT_SCREEN_FULL_REPAINT` | 设为 `1` 可让全屏渲染的每一帧都重绘整个屏幕。当部分重绘在不常见的终端模拟器中产生视觉伪影时使用 |
| `CLAUDE_CODE_DISABLE_ALTERNATE_SCREEN` | 设为 `1` 可禁用全屏渲染，改用经典的主屏渲染器。对话会留在终端原生的回滚缓冲区中，`Cmd+f` 和 tmux 复制模式照常可用。优先于 `CLAUDE_CODE_NO_FLICKER` 和 `tui` 设置。也可以用 `/tui default` 切换（v2.1.132） |
| `CLAUDE_CODE_FORCE_SYNC_OUTPUT` | 设为 `1` 可在终端支持 DEC 私有模式 2026 同步输出但未被自动检测到时强制启用。对实现了 BSU/ESU 但不回应能力探测的模拟器（如 Emacs 的 `eat`）很有用。在 tmux 下无效（v2.1.129） |
| `CLAUDE_CODE_SCROLL_SPEED` | 全屏渲染下的鼠标滚轮滚动倍率。调大滚动更快，调小控制更精细 |
| `CLAUDE_CODE_DISABLE_VIRTUAL_SCROLL` | 设为 `1` 可禁用全屏渲染中的虚拟滚动，改为渲染会话记录（transcript）中的每条消息。如果全屏模式下滚动时本应显示消息的区域出现空白，就用它 |
| `CLAUDE_CODE_DISABLE_MOUSE` | 设为 `1` 可禁用全屏渲染中的鼠标跟踪。当鼠标事件干扰终端复用器或无障碍工具时很有用 |
| `CLAUDE_CODE_DISABLE_MOUSE_CLICKS` | 设为 `1` 可在保留滚轮滚动的同时禁用全屏渲染中的鼠标点击交互。它把“抑制点击事件”与“完全禁用鼠标跟踪”（`CLAUDE_CODE_DISABLE_MOUSE`）区分开来。当终端选区或外部无障碍工具与应用内鼠标点击冲突时很有用 |
| `CLAUDE_CODE_HIDE_CWD` | 设为 `1` 可在 Claude Code 启动 logo 横幅中隐藏当前工作目录。在录屏、演示或共享会话中很有用——这些场景下 CWD 路径会泄露主机或项目布局信息（v2.1.119） |
| `CLAUDE_CODE_ACCESSIBILITY` | 设为 `1` 可让原生终端光标保持可见，便于屏幕阅读器和无障碍工具使用 |
| `CLAUDE_AX_SCREEN_READER` | 设为 `1` 可渲染对屏幕阅读器友好的输出：不带装饰性边框或动画的纯文本。设为 `0` 可强制关闭屏幕阅读器模式，即使 `axScreenReader` 设置为 `true`。`--ax-screen-reader` CLI 参数优先（v2.1.181+） |
| `CLAUDE_CODE_NATIVE_CURSOR` | 设为 `1` 可在输入光标位置显示终端自身的光标，而不是 Claude Code 的自定义光标字符 |
| `CLAUDE_CODE_SYNTAX_HIGHLIGHT` | 设为 `0` 可禁用 diff 输出中的语法高亮 |
| `CLAUDE_CODE_IDE_SKIP_AUTO_INSTALL` | 跳过自动安装 IDE 扩展（设为 `1` 以跳过） |
| `CLAUDE_CODE_AUTO_CONNECT_IDE` | 覆盖自动连接 IDE 的行为 |
| `CLAUDE_CODE_IDE_HOST_OVERRIDE` | 覆盖连接所用的 IDE 主机地址 |
| `CLAUDE_CODE_IDE_SKIP_VALID_CHECK` | 跳过 IDE 锁文件校验（设为 `1` 以跳过） |
| `CLAUDE_CODE_OTEL_HEADERS_HELPER_DEBOUNCE_MS` | OTel headers helper 脚本的防抖间隔（毫秒） |
| `CLAUDE_CODE_OTEL_FLUSH_TIMEOUT_MS` | OpenTelemetry 数据刷出的超时时间（毫秒） |
| `CLAUDE_CODE_OTEL_SHUTDOWN_TIMEOUT_MS` | OpenTelemetry 关闭的超时时间（毫秒） |
| `CLAUDE_ENABLE_BYTE_WATCHDOG` | 设为 `1` 强制启用字节级流式空闲看门狗（watchdog），或设为 `0` 强制禁用。未设置时，Anthropic API 连接默认启用看门狗。当线路上在 `CLAUDE_STREAM_IDLE_TIMEOUT_MS` 设定的时长内（最少 5 分钟）没有任何字节到达时，字节看门狗会中止连接，独立于事件级看门狗 |
| `CLAUDE_ENABLE_BYTE_WATCHDOG_BEDROCK` | 设为 `1` 可专门为 Bedrock 连接启用字节级流式空闲看门狗。默认情况下字节看门狗在 Bedrock 上不生效。与 `CLAUDE_STREAM_IDLE_TIMEOUT_MS` 搭配配置超时 |
| `CLAUDE_STREAM_IDLE_TIMEOUT_MS` | 流式空闲看门狗的超时（毫秒）。有两个看门狗：**字节级**（默认和最小值 `300000` / 5 分钟，线路上没有字节到达时中止）和**事件级**（默认 `90000` / 90 秒，无最小值，没有 SSE 事件到达时中止）。字节看门狗在 Anthropic API 连接上默认启用；通过 `CLAUDE_ENABLE_BYTE_WATCHDOG` 控制。如果长时间运行的工具或慢速网络导致过早超时报错，就调大事件超时 |
| `OTEL_LOG_TOOL_DETAILS` | 设为 `1` 可在 OpenTelemetry 事件中包含 `tool_parameters`。出于隐私考虑默认省略（v2.1.85） |
| `CLAUDE_CODE_OTEL_CONTENT_MAX_LENGTH` | OpenTelemetry 事件负载的最大内容长度（字节，默认：`61440` / 60 KB）。在把较大的工具输入、输出或消息体作为 OTel 事件发出前先截断，防止负载过大 |
| `OTEL_LOG_RAW_API_BODIES` | 设为 `1` 可把完整的 API 请求和响应体作为 OpenTelemetry 日志事件发出。出于隐私和负载大小考虑默认省略。在网关或代理处调试时很有用 |
| `OTEL_RESOURCE_ATTRIBUTES` | 以逗号分隔的 `key=value` 对，会作为资源属性加到 Claude Code 发出的所有 OpenTelemetry 指标数据点上。用于附加环境或部署标签（例如 `environment=production,team=platform`），它们会出现在每个指标上，便于在收集器中过滤（v2.1.162） |
| `OTEL_LOG_USER_PROMPTS` | 设为 `1` 可在 OpenTelemetry LLM 请求 span 中包含 `user_system_prompt` 字段。出于隐私考虑默认省略——用户提示词可能包含敏感数据，只有在你控制 OTel 收集器并有相应策略时才选择加入 |
| `OTEL_LOG_ASSISTANT_RESPONSES` | 设为 `1` 可在 OpenTelemetry 日志事件中包含模型响应文本。出于隐私和负载大小考虑默认省略。只有在你控制 OTel 收集器并有处理模型输出的策略时才使用 |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | 用于指标和日志的 OpenTelemetry 收集器端点 URL。参见 [监控](https://code.claude.com/docs/en/monitoring-usage) |
| `OTEL_EXPORTER_OTLP_HEADERS` | OpenTelemetry 导出器请求头（`Name=Value` 格式，逗号分隔），用于向收集器做身份验证 |
| `OTEL_LOG_TOOL_CONTENT` | 设为 `1` 可把完整的工具输入和输出作为 OpenTelemetry 日志事件发出。出于隐私考虑默认省略 |
| `OTEL_METRICS_EXPORTER` | OpenTelemetry 指标导出器类型（例如 `otlp`）。参见 [监控](https://code.claude.com/docs/en/monitoring-usage) |
| `OTEL_TRACES_EXPORTER` | OpenTelemetry 追踪（trace）导出器类型（例如 `otlp`）。参见 [监控](https://code.claude.com/docs/en/monitoring-usage) |
| `OTEL_METRICS_INCLUDE_ENTRYPOINT` | 设为 `1` 可把会话入口点（例如交互式、`-p` 或 SDK）作为标签加到所有 OpenTelemetry 指标数据点上。便于按 Claude Code 的调用方式细分指标（v2.1.161） |
| `OTEL_ATTRIBUTE_VALUE_LENGTH_LIMIT` | OpenTelemetry 属性值的最大长度（字节）。超过该限制的属性值会被截断。用于在发出带有大属性值的 span 时限制内存和负载大小 |
| `OTEL_METRICS_INCLUDE_ACCOUNT_UUID` | 设为 `1` 可把已验证的账户 UUID 作为标签加到所有 OpenTelemetry 指标数据点上 |
| `OTEL_METRICS_INCLUDE_SESSION_ID` | 设为 `1` 可把会话 ID 作为标签加到所有 OpenTelemetry 指标数据点上 |
| `OTEL_METRICS_INCLUDE_VERSION` | 设为 `1` 可把 Claude Code 版本作为标签加到所有 OpenTelemetry 指标数据点上 |
| `OTEL_METRICS_INCLUDE_RESOURCE_ATTRIBUTES` | 设为 `1` 可把 `OTEL_RESOURCE_ATTRIBUTES` 的键值对提升为每个指标数据点上的维度 |
| `CLAUDE_CODE_OTEL_DIAG_STDERR` | 设为 `1` 可把 OpenTelemetry SDK 的诊断输出打到 stderr。用于排查收集器连接或导出器配置问题 |
| `CLAUDE_CODE_FORK_SUBAGENT` | 派生子代理（forked subagent）**默认启用**。设为 `0` 可禁用派生子代理。派生子代理在隔离子进程中运行，而不是共享主 agent 的上下文 |
| `CLAUDE_CODE_MCP_SERVER_NAME` | MCP 服务器的名称，作为环境变量传给 `headersHelper` 脚本，让它能生成特定于服务器的身份验证请求头 *（见 v2.1.85 更新日志，尚未出现在官方环境变量页面中）* |
| `CLAUDE_CODE_MCP_SERVER_URL` | MCP 服务器的 URL，会作为环境变量传给 `headersHelper` 脚本，与 `CLAUDE_CODE_MCP_SERVER_NAME` 一起传入 *（见 v2.1.85 更新日志，尚未出现在官方环境变量页面中）* |
| `ANTHROPIC_DEFAULT_OPUS_MODEL` | 覆盖 Opus 模型别名（例如 `claude-opus-4-6[1m]`） |
| `ANTHROPIC_DEFAULT_OPUS_MODEL_NAME` | 在 Bedrock/Vertex/Foundry 上使用固定模型时，自定义 `/model` 选择器中 Opus 条目的标签。默认为模型 ID |
| `ANTHROPIC_DEFAULT_OPUS_MODEL_DESCRIPTION` | 自定义 `/model` 选择器中 Opus 条目的描述。默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_DEFAULT_OPUS_MODEL_SUPPORTED_CAPABILITIES` | 覆盖 Opus 固定模型的能力检测。取值为逗号分隔的列表（例如 `effort,thinking`）。当固定模型支持自动检测无法确认的功能时必需 |
| `ANTHROPIC_DEFAULT_SONNET_MODEL` | 覆盖 Sonnet 模型别名（例如 `claude-sonnet-4-6`） |
| `ANTHROPIC_DEFAULT_SONNET_MODEL_NAME` | 在 Bedrock/Vertex/Foundry 上使用固定模型时，自定义 `/model` 选择器中 Sonnet 条目的标签。默认为模型 ID |
| `ANTHROPIC_DEFAULT_SONNET_MODEL_DESCRIPTION` | 自定义 `/model` 选择器中 Sonnet 条目的描述。默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_DEFAULT_SONNET_MODEL_SUPPORTED_CAPABILITIES` | 覆盖 Sonnet 固定模型的能力检测。取值为逗号分隔的列表（例如 `effort,thinking`）。当固定模型支持自动检测无法确认的功能时必需 |
| `ANTHROPIC_DEFAULT_FABLE_MODEL` | 覆盖 Fable 模型别名（例如 `claude-fable-5`） |
| `ANTHROPIC_DEFAULT_FABLE_MODEL_NAME` | 在 Bedrock/Vertex/Foundry 上使用固定模型时，自定义 `/model` 选择器中 Fable 条目的标签。默认为模型 ID |
| `ANTHROPIC_DEFAULT_FABLE_MODEL_DESCRIPTION` | 自定义 `/model` 选择器中 Fable 条目的描述。默认为 `Custom model (<model-id>)` |
| `ANTHROPIC_DEFAULT_FABLE_MODEL_SUPPORTED_CAPABILITIES` | 覆盖 Fable 固定模型的能力检测。取值为逗号分隔的列表（例如 `effort,thinking`）。当固定模型支持自动检测无法确认的功能时必需 |
| `MAX_THINKING_TOKENS` | 每次响应的最大扩展思考 token 数。设为 `0` 可在 Anthropic API 上完全禁用扩展思考（等效于 `--thinking disabled`）。仅在使用固定思考预算时生效——在自适应思考模型（Opus 4.7+）上，改由 effort 级别控制思考深度 |
| `CLAUDE_CODE_AUTO_COMPACT_WINDOW` | 设置用于自动压缩计算的上下文容量（token 数）。默认为模型的上下文窗口（标准 200K，扩展上下文模型 1M）。在 1M 模型上设一个较低的值（例如 `500000`），压缩时会把它当作 500K 处理。上限为实际上下文窗口。`CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` 会按该值的百分比来应用。设置此项会把压缩阈值与状态栏的 `used_percentage` 解耦 |
| `DISABLE_AUTO_COMPACT` | 禁用自动上下文压缩（设为 `1` 以禁用）。手动 `/compact` 仍然可用 |
| `DISABLE_COMPACT` | 禁用所有压缩——自动和手动都包括（设为 `1` 以禁用） |
| `CLAUDE_CODE_ENABLE_PROMPT_SUGGESTION` | 启用提示词建议 |
| `CLAUDE_CODE_PLAN_MODE_REQUIRED` | 要求会话使用计划模式（plan mode） |
| `CLAUDE_CODE_TEAM_NAME` | agent 团队（Agent Teams）的团队名称 |
| `CLAUDE_CODE_TASK_LIST_ID` | 任务集成使用的任务列表 ID |
| `CLAUDE_ENV_FILE` | 自定义环境文件路径 |
| `FORCE_AUTOUPDATE_PLUGINS` | 强制插件自动更新（设为 `1` 以启用） |
| `HTTP_PROXY` | 网络请求使用的 HTTP 代理 URL |
| `HTTPS_PROXY` | 网络请求使用的 HTTPS 代理 URL |
| `NO_PROXY` | 绕过代理的主机列表，以逗号分隔 |
| `MCP_TOOL_TIMEOUT` | MCP 工具执行超时（毫秒） |
| `MCP_CLIENT_SECRET` | MCP OAuth 客户端密钥（client secret） |
| `MCP_OAUTH_CALLBACK_PORT` | MCP OAuth 回调端口 |
| `IS_DEMO` | 启用演示模式 |
| `SLASH_COMMAND_TOOL_CHAR_BUDGET` | 斜杠命令工具输出的字符预算 |
| `TASK_MAX_OUTPUT_LENGTH` | 后台任务结果的最大输出长度（字节）。超过该限制的结果会被截断 |
| `MAX_STRUCTURED_OUTPUT_RETRIES` | 结构化输出（受 schema 约束的工具调用）校验失败时的最大重试次数。默认：`3` |
| `DEBUG` | 设为 `claude:*` 或其他调试命名空间可启用详细的调试日志。对大多数用途而言等效于 `--debug` 参数 |
| `FORCE_HYPERLINK` | 设为 `1` 可强制渲染 OSC 8 超链接，即使终端没有显式声明支持。设为 `0`、`false`、`no` 或 `off` 可禁用超链接，即使终端本身支持（v2.1.314） |
| `DISABLE_GROWTHBOOK` | 设为 `1` 可禁用 GrowthBook 功能开关（feature flag）客户端，阻止对功能开关 CDN 的出站调用。在气隙隔离或受防火墙限制的环境中很有用 |
| `DISABLE_PROMPT_CACHING_FABLE` | 设为 `1` 可专门对 Fable 模型请求禁用提示词缓存 |
| `CLAUDE_CODE_FORCE_STRIKETHROUGH` | 设为 `1` 可强制在 diff 输出中对删除行渲染删除线，即使终端未确认支持 |
| `CLAUDE_DISABLE_ADOPT` | 设为 `1` 可阻止 Claude Code 接管可能正在同一终端运行的现有 `claude` 进程。用于进程接管会导致意外行为的环境 |
| `CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS` | 打印等待指示器之前，等待后台任务产生输出的最长时间（毫秒）。控制 Claude Code 在告知用户后台任务仍在运行之前静默等待多久 |
| `CLAUDE_CODE_TEAM_TEARDOWN_PARK_TIMEOUT_MS` | 停放队友时 agent 团队清理（teardown）的超时（毫秒）。控制主 agent 在继续之前等待团队成员完成清理的时长 |
| `CLAUDE_CODE_SIMPLE_SYSTEM_PROMPT` | 覆盖系统提示词的长度模式。设为 `1` 强制使用较短/最小化的系统提示词；设为 `0`、`false`、`no` 或 `off` 强制使用完整系统提示词。未设置时，会根据会话类型自动选择提示词长度（v2.1.312） |
| `CLAUDE_CODE_ENABLE_APPEND_SUBAGENT_PROMPT` | 设为 `1` 会把父级的系统提示词追加到每个子代理的系统提示词之后。未设置时，子代理只接收自己的系统提示词 |
| `CLAUDE_CODE_SKIP_FAST_MODE_ORG_CHECK` | 设为 `1` 跳过判断 Fast Mode 是否可用的组织级检查。适用于组织状态端点不可达、且希望始终把 Fast Mode 视为可用的环境 |
| `CLAUDE_CODE_USE_ANTHROPIC_AWS` | 设为 `1` 使用 AWS 上的 Claude Platform 处理 API 请求。需要 `ANTHROPIC_AWS_API_KEY` 和 `ANTHROPIC_AWS_WORKSPACE_ID` |
| `CLAUDE_CODE_SKIP_ANTHROPIC_AWS_AUTH` | 设为 `1` 在使用 AWS 上的 Claude Platform 时跳过身份验证。适用于由外部注入凭证的环境 |
| `CLAUDE_CODE_SKIP_AWS_CRED_CACHE` | 设为 `1` 禁用 AWS 凭证缓存。强制每次请求都重新解析凭证。凭证频繁轮换时很有用 |
| `CLAUDE_CODE_USE_NATIVE_FILE_SEARCH` | 设为 `1` 让 Glob 工具在 macOS（Spotlight/mdfind）和 Windows（Windows Search）上使用操作系统原生的文件搜索，而不是内置搜索。在配置了原生索引的大型仓库上可能更快 |
| `VERTEX_REGION_CLAUDE_3_5_HAIKU` | Claude 3.5 Haiku 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_3_5_SONNET` | Claude 3.5 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_3_7_SONNET` | Claude 3.7 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_0_OPUS` | Claude 4.0 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_0_SONNET` | Claude 4.0 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_1_OPUS` | Claude 4.1 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_5_OPUS` | Claude 4.5 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_5_SONNET` | Claude 4.5 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_6_OPUS` | Claude 4.6 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_6_SONNET` | Claude 4.6 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_7_OPUS` | Claude 4.7 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_4_8_OPUS` | Claude 4.8 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_5_OPUS` | Claude 5 Opus 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_5_SONNET` | Claude 5 Sonnet 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_FABLE_5` | Claude Fable 5 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_FABLE_5_1` | Claude Fable 5.1 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_FABLE_5_2` | Claude Fable 5.2 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_5_5_OPUS` | Claude Opus 5.5 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_5_5_SONNET` | Claude Sonnet 5.5 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_HAIKU_5_5` | Claude Haiku 5.5 的 Vertex AI 区域覆盖 |
| `VERTEX_REGION_CLAUDE_HAIKU_4_5` | Claude Haiku 4.5 的 Vertex AI 区域覆盖 |
| `CLAUDE_BYTE_STREAM_IDLE_TIMEOUT_MS` | 字节级流式空闲看门狗在中止停滞连接前的超时时间（毫秒）。仅在 `CLAUDE_ENABLE_BYTE_WATCHDOG` 生效时适用。最小值：300,000（5 分钟） |
| `CLAUDE_CODE_DISABLE_ADMIN_ENV_UNION` | 设为 `1` 禁用在多个管理员控制的托管设置源之间对 `env` 按键做并集的行为。设置后，只使用胜出的托管设置源中的 `env` 块（v2.1.223） |
| `CLAUDE_CODE_ENABLE_OPUS_4_7_FAST_MODE` | **已在 v2.1.142 中移除。** 此前用于在 Opus 4.7 上启用 Fast Mode。这个环境变量现在已无任何效果 |
| `MCP_DISCOVERY_CACHE` | MCP 服务器发现结果本地缓存文件的路径。设置后，Claude Code 启动时从这个文件读取发现结果，而不再查询发现端点，在 MCP 服务器较多的环境中可降低延迟 |
| `USE_BUILTIN_RIPGREP` | 设为 `0` 让 Grep 工具使用系统的 `rg` 二进制文件，而不是 Claude Code 自带的 ripgrep。默认使用自带的二进制文件。也可以作为仅启动时读取的变量来配置——参见 [CLI 启动参数](./claude-cli-startup-flags.md#environment-variables) |
| `ANTHROPIC_BEDROCK_REGION_PREFIX` | Bedrock 跨区域推理配置文件 ID 的区域前缀。设置后，Claude Code 会把这个值加在 Bedrock 模型 ID 前面，自动构造跨区域推理配置文件的 ARN（v2.1.224） |
| `ANTHROPIC_DEFAULT_MODEL` | 在所有设置文件都没有设置 `model` 键时应用的默认模型名。与总是覆盖模型的 `ANTHROPIC_MODEL` 不同，这个变量只在没有任何设置文件指定模型时才作为最后的兜底（v2.1.236+） |
| `CLAUDE_CODE_PROJECT_DIR_NAME` | 当前项目的短显示名，用于会话记录目录名。设置后，会覆盖会话记录路径中自动推导的项目名（通常是仓库名或目录名）。多个项目共用同一目录名时很有用（v2.1.234+） |
| `CLAUDE_CODE_TOOL_MEMORY_LIMIT` | Linux 上沙箱化工具进程的内存限制（由 cgroup 强制执行）。防止失控的构建耗尽全部可用内存。接受字节数或人类可读的大小（例如 `"2G"`）。仅在 Linux 沙箱启用时强制执行（v2.1.233） |
| `CLAUDE_CODE_WEBFETCH_CACHE_TTL_MS` | WebFetch 响应的缓存 TTL（毫秒）。默认：`900000`（15 分钟）。设置后，抓取的页面会缓存这段时间。设为 `0` 表示保持默认——它**不会**禁用缓存（v2.1.233） |
| `CLAUDE_CODE_ENABLE_TODO_TOOLS` | 设为 `1` 在所有模型上提供任务跟踪工具（`TodoWrite`/`TodoRead`/`TodoDone`），包括通常拿不到这些工具的模型。这些是旧版工具；默认的任务工具是 `TaskCreate`/`TaskUpdate`/`TaskGet`（v2.1.234） |
| `CLAUDE_CODE_WORKFLOW_PREFIX_STAGGER_MS` | 动态工作流中启动同前缀 agent 时的错峰延迟（毫秒）。当多个 agent 共用同一个标签前缀时，这个延迟可避免同时启动而压垮下游服务。默认：`0`（无错峰）（v2.1.229） |
| `CLAUDE_CODE_DISABLE_STRUCTURED_OUTPUTS` | 设为 `1` 禁用模型响应的结构化输出格式。在与不支持结构化输出功能的旧版模型或自定义 API 代理搭配使用时，可能改善兼容性（v2.1.288） |
| `CLAUDE_CODE_WEB_SEARCH_REFILLS_PER_HOUR` | WebSearch 预算每小时补充的次数（默认：`100`）。控制补充型预算的回充速率。需要 v2.1.290+ |
| `CLAUDE_CODE_OVERLOADED_RETRY_BASE_DELAY_MS` | API 返回过载错误时首次重试的基础延迟（毫秒）。后续重试以这个基础值做指数退避（v2.1.292） |
| `CLAUDE_CODE_OVERLOADED_RETRY_MAX_DELAY_MS` | 过载错误重试的最大延迟上限（毫秒）。防止指数退避无限增长（v2.1.296） |
| `CLAUDE_CODE_RETRY_WATCHDOG_MAX_WAIT_MS` | 重试看门狗放弃停滞请求前的最长总等待时间（毫秒）。防止重试无限期挂起（v2.1.295） |
| `CLAUDE_CODE_WORKFLOW_SUBAGENT_MODEL` | 专门覆盖工作流子代理使用的模型。对动态工作流中启动的 agent，其优先级高于 `CLAUDE_CODE_SUBAGENT_MODEL`。接受模型别名或完整 ID（v2.1.296） |
| `MCP_PROTOCOL_NEGOTIATION` | 控制 MCP 协议版本协商。设为 `"legacy"` 可让 stdio MCP 服务器和连接器退出 2026-07-28 协议版本（自 v2.1.292 起默认协商）。（v2.1.292） |
| `CLAUDE_CODE_DISABLE_FILE_MENTIONS` | 设为 `1` 禁用文件提及系统——它会根据 Claude 在一轮中引用的内容给出相关文件建议。设置后，UI 中不会出现文件建议（v2.1.299） |
| `CLAUDE_CODE_IDLE_COMPACT_MIN_TOKENS` | 空闲触发的自动压缩（auto-compact）所需的最小 token 数阈值。只有当对话超过这个 token 数时，空闲计时器触发的自动压缩才会执行。默认：`0`（空闲限制触发时总是压缩）。与 `idleCompaction` 设置键配合使用（v2.1.299） |
| `CLAUDE_CODE_RETRY_WATCHDOG_MAX_USAGE_LIMIT_WAIT_MS` | 重试触及用量限制的请求时放弃前的最长总等待时间（毫秒）。防止在持续的用量限制限流期间无限等待（v2.1.301） |
| `CLAUDE_CODE_AUTO_MODE_MODEL` | 自动化/非交互模式（例如 GitHub Actions、CI）使用的模型。设置后，会覆盖无头（headless）会话已配置的模型。接受模型别名或完整模型 ID（v2.1.302） |
| `CLAUDE_CODE_RETRY_WATCHDOG_USAGE_LIMIT_RECHECK_MS` | 重试看门狗中用量限制复查轮询的间隔（毫秒）。控制 Claude Code 轮询用量限制配额是否已刷新的频率（v2.1.305） |
| `CLAUDE_CODE_DISABLE_REFUSAL_FALLBACK` | 设为 `1` 禁用检测到模型拒绝时的自动回退行为。设置后，拒绝会直接呈现给用户，而不是触发一次使用修改后提示词的重试（v2.1.312） |
| `CLAUDE_CODE_MODEL_CATALOG` | 定义自定义模型目录的本地 JSON 文件路径，用于覆盖或扩展内置模型列表。允许添加默认目录中还没有的专有模型或预览模型（v2.1.311） |
| `CLAUDE_CODE_DISABLE_LOOPED_CROSS_CERT_DROP` | 设为 `1` 禁用循环/长时间运行会话中自动丢弃跨证书机构证书的行为。在上下文重置后仍保持 CA 证书有效（v2.1.316） |
| `CLAUDE_CODE_DISABLE_ULTRATHINK` | 设为 `1` 禁用 ultrathink 扩展思考预算，即使在支持该功能的模型生效、且本应应用该预算时也照样禁用（v2.1.316） |
| `CLAUDE_CODE_SUBAGENT_EFFORT` | 通过 Agent 工具启动的子代理的默认 effort 级别。接受 effort 别名：`low`、`medium`、`high`、`xhigh`、`max`。设置后，会为所有生成的子代理覆盖会话 effort 级别，除非 agent 定义指定了自己的 `effort` 字段（v2.1.316） |
| `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID` | 设为 `1` 阻止 Claude Code 把父会话 ID 传播到嵌套会话/子代理会话。设置后，每个子代理都会生成自己独立的会话 ID，而不是继承父级的（v2.1.317） |
| `CLAUDE_CODE_AUTO_MODE_SERVER` | 自动化模式 API 请求使用的服务器端点 URL。与 `CLAUDE_CODE_AUTO_MODE_MODEL` 一起设置时，会把非交互/CI 会话路由到这个端点，而不是默认的 Anthropic API 端点（v2.1.319） |
| `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` | 设为 `1` 禁用功能开关（feature flag）客户端，并阻止对功能开关 CDN 的出站调用。取代 `DISABLE_GROWTHBOOK`（后者为向后兼容仍然有效）。在隔离网络或防火墙受限的环境中很有用（v2.1.319） |
| `CLAUDE_CODE_DISABLE_MCP_TASK_BACKGROUND` | 设为 `1` 禁用 MCP 任务操作的后台执行。强制 MCP 任务工具调用同步运行（v2.1.319） |
| `CLAUDE_CODE_DISABLE_MCP_TASKS` | 设为 `1` 完全禁用 MCP 任务子系统。设置后，与任务相关的 MCP 工具不可用（v2.1.319） |
| `CLAUDE_CODE_LOOP_KEEPALIVE` | `/loop` 会话的保活间隔（毫秒）。发送心跳信号，防止长时间运行的循环迭代在检测空闲的网络代理或负载均衡器上超时（v2.1.319） |
| `CLAUDE_CODE_PLUGIN_DIR_WATCH` | 设为 `1` 启用对插件目录的文件系统监听。生效后，Claude Code 在运行时就能检测到新增或删除的插件文件，无需重启（v2.1.321） |
| `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` | 强制所有子代理使用特定模型，同时覆盖其 agent 定义中的 `model` 字段和 `CLAUDE_CODE_SUBAGENT_MODEL`。接受模型别名或完整模型 ID。用于在测试或成本管理期间把一批子代理固定在同一个模型上 |

---

## <a id="useful-commands"></a>常用命令

| 命令 | 说明 |
|---------|-------------|
| `/model` | 切换模型并调整 effort 级别。会保存为持久默认值；按 `s` 可仅应用于当前会话 |
| `/effort` | 直接设置 effort 级别：`low`、`medium`、`high`、`xhigh`（Fable 5、Opus 5、Sonnet 5、Opus 4.7、4.8）、`max`（仅当前会话；所有支持 effort 的模型均可用）或 `ultracode`（仅当前会话；启用 ultracode 工作流，v2.1.203+）（v2.1.76+） |
| `/config` | 交互式配置界面；也接受 `key=value` 语法来设置基于提示词的设置项：`/config model=sonnet`（v2.1.181） |
| `/autocompact` | 设置自动压缩（auto-compact）的窗口大小（以 token 计）。会把 `autoCompactWindow` 写入用户设置。也可以用 `--autocompact <tokens>` CLI 参数达到同样的单次会话效果（v2.1.221+） |
| `/memory` | 查看和编辑所有记忆文件 |
| `/agents` | 管理子代理 |
| `/mcp` | 管理 MCP 服务器 |
| `/hooks` | 查看已配置的钩子 |
| `/plugin` | 管理插件 |
| `claude plugin tag` | 在插件市场（marketplace）中为插件版本打标签以便分发。在 marketplace 仓库中运行，并传入插件名和版本（v2.1.118） |
| `claude plugin prune` | 移除其 marketplace 来源已不存在的插件（例如 marketplace 已删除或 `extraKnownMarketplaces` 条目已移除）。会清理本地缓存并停用失去来源的插件（v2.1.121） |
| `claude plugin details <plugin>` | 显示插件的组件清单（命令、agent、技能、钩子）以及它在每个会话中增加的上下文 token 开销。在受管环境中启用插件之前，可用于审计 token 消耗（v2.1.139） |
| `/keybindings` | 配置自定义键盘快捷键 |
| `/skills` | 查看和管理技能（skill） |
| `/permissions` | 查看和管理权限规则 |
| `/usage-credits` | 查看剩余的使用额度和限制。v2.1.144 中由 `/extra-usage` 改名而来（旧名称仍然可用） |
| `claude gateway` | 管理组织托管部署的 Claude Gateway 连接。需要在托管设置（managed settings）中配置 `forceLoginMethod: "gateway"`（v2.1.195） |
| `claude auto-mode reset` | 重置当前会话的自动模式（auto mode）分类。会提示确认；传入 `--yes` 可跳过提示（v2.1.212） |
| `/fork` | 把当前会话上下文分叉（fork）到一个新的隔离子代理会话（v2.1.212） |
| `/subtask` | 在独立的上下文中启动一个隔离子任务。子任务独立运行，完成时返回结果（v2.1.212） |
| `claude doctor` / `/doctor` | 诊断配置问题 |
| `--debug` | 调试模式，显示钩子执行细节 |

---

## 快速参考：完整示例

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "model": "sonnet",
  "advisorModel": "opus",
  "agent": "code-reviewer",
  "language": "english",
  "cleanupPeriodDays": 30,
  "autoUpdatesChannel": "stable",
  "alwaysThinkingEnabled": false,
  "showThinkingSummaries": true,
  "viewMode": "default",
  "tui": "fullscreen",
  "awaySummaryEnabled": false,
  "includeGitInstructions": true,
  "defaultShell": "bash",
  "plansDirectory": "./plans",
  "claudeMdExcludes": ["**/vendor/**/CLAUDE.md"],
  "effortLevel": "high",
  "autoCompactWindow": 800000,
  "skillListingMaxDescChars": 1536,
  "skillListingBudgetFraction": 0.01,
  "disableAgentView": false,
  "disableWorkflows": false,
  "workflowKeywordTriggerEnabled": true,
  "workflowSizeGuideline": "medium",
  "syntaxHighlightingDisabled": false,
  "emojiCompletionEnabled": true,

  "worktree": {
    "symlinkDirectories": ["node_modules"],
    "sparsePaths": ["packages/my-app", "shared/utils"],
    "baseRef": "fresh",
    "bgIsolation": "worktree"
  },

  "skillOverrides": {
    "legacy-context": "name-only",
    "deploy": "off"
  },

  "modelOverrides": {
    "claude-opus-4-6": "arn:aws:bedrock:us-east-1:123456789:inference-profile/anthropic.claude-opus-4-6-v1:0"
  },

  "autoMode": {
    "classifyAllShell": false,
    "environment": [
      "Source control: github.example.com/acme-corp and all repos under it",
      "Trusted internal domains: *.internal.example.com"
    ],
    "soft_deny": ["$defaults", "Never run terraform apply"],
    "hard_deny": ["Never run rm -rf on directories outside the project"]
  },

  "permissions": {
    "allow": [
      "Edit(*)",
      "Bash(npm run *)",
      "Bash(git *)",
      "WebFetch(domain:*)",
      "mcp__memory__*",
      "Agent(*)"
    ],
    "deny": [
      "Read(.env)",
      "Read(./secrets/**)"
    ],
    "additionalDirectories": ["../shared/"],
    "defaultMode": "acceptEdits"
  },

  "enableAllProjectMcpServers": true,

  "sshConfigs": [
    {
      "id": "dev-vm",
      "name": "Dev VM",
      "sshHost": "user@dev.example.com"
    }
  ],

  "sandbox": {
    "enabled": true,
    "excludedCommands": ["git", "docker"],
    "filesystem": {
      "denyRead": ["./secrets/"],
      "denyWrite": ["./.env"]
    }
  },

  "attribution": {
    "commit": "Generated with Claude Code",
    "pr": ""
  },
  "prUrlTemplate": "https://github.example.com/{owner}/{repo}/pull/{number}",

  "statusLine": {
    "type": "command",
    "command": "git branch --show-current"
  },

  "spinnerTipsEnabled": true,
  "spinnerTipsOverride": {
    "tips": ["Custom tip 1", "Custom tip 2"],
    "excludeDefault": false
  },
  "prefersReducedMotion": false,
  "preferredNotifChannel": "terminal_bell",

  "env": {
    "NODE_ENV": "development",
    "CLAUDE_CODE_EFFORT_LEVEL": "medium",
    "ANTHROPIC_BEDROCK_SERVICE_TIER": "priority"
  }
}
```

---

## 来源

- [Claude Code 设置参考](https://code.claude.com/docs/en/settings-reference) — 权威的键索引（249+ 个键，带 Scope/Type/Default 列）
- [Claude Code 设置文档](https://code.claude.com/docs/en/settings)
- [Claude Code CLI 参考](https://code.claude.com/docs/en/cli-reference)
- [Claude Code 模型配置](https://code.claude.com/docs/en/model-config)
- [Claude Code 状态栏（status line）参考](https://code.claude.com/docs/en/statusline)
- [Claude Code 环境变量](https://code.claude.com/docs/en/env-vars)
- [Claude Code 设置 JSON Schema](https://json.schemastore.org/claude-code-settings.json)
- [Claude Code 更新日志](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
- [Claude Code GitHub 设置示例](https://github.com/feiskyer/claude-code-settings)
- [Claude Code 权限参考](https://code.claude.com/docs/en/permissions)
- [Claude Code 沙箱参考](https://code.claude.com/docs/en/sandboxing)
