# CLI 启动参数最佳实践

![最近更新](https://img.shields.io/badge/Last_Updated-Mar%2002%2C%202026-white?style=flat&labelColor=555)

本文是从终端启动 Claude Code 时可用的启动参数、顶层子命令和启动环境变量参考。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 目录

1. [会话管理](#session-management)
2. [模型与配置](#model--configuration)
3. [权限与安全](#permissions--security)
4. [输出与格式](#output--format)
5. [系统提示词](#system-prompt)
6. [agent 与子代理](#agent--subagent)
7. [MCP 与插件](#mcp--plugins)
8. [目录与工作区](#directory--workspace)
9. [预算与限制](#budget--limits)
10. [集成](#integration)
11. [初始化与维护](#initialization--maintenance)
12. [调试与诊断](#debug--diagnostics)
13. [设置覆盖](#settings-override)
14. [版本与帮助](#version--help)
15. [子命令](#subcommands)
16. [环境变量](#environment-variables)

---

## <a id="session-management"></a>会话管理

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--continue` | `-c` | 继续当前目录中最近的一次对话 |
| `--resume` | `-r` | 按 ID 或名称恢复特定会话，或显示交互式选择器 |
| `--from-pr <NUMBER\|URL>` | | 恢复与特定 GitHub PR 关联的会话 |
| `--fork-session` | | 恢复时创建新的会话 ID（与 `--resume` 或 `--continue` 配合使用） |
| `--session-id <UUID>` | | 使用特定的会话 ID（必须是有效的 UUID） |
| `--no-session-persistence` | | 禁用会话持久化（仅打印模式） |
| `--remote` | | 在 claude.ai 上创建新的 Web 会话 |
| `--teleport` | | 在本地终端恢复 Web 会话 |

---

## <a id="model--configuration"></a>模型与配置

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--model <NAME>` | | 用别名（`sonnet`、`opus`、`haiku`）或完整模型 ID 设置模型 |
| `--fallback-model <NAME>` | | 默认模型过载时自动回退到的模型（仅打印模式） |
| `--betas <LIST>` | | 要在 API 请求中包含的 Beta 头（仅限 API key 用户） |

---

## <a id="permissions--security"></a>权限与安全

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--dangerously-skip-permissions` | | 跳过所有权限确认提示。务必极度谨慎使用 |
| `--allow-dangerously-skip-permissions` | | 将权限绕过作为可选项启用，但不激活 |
| `--permission-mode <MODE>` | | 以指定的权限模式启动：`default`、`plan`、`acceptEdits`、`bypassPermissions` |
| `--allowedTools <TOOLS>` | | 无需确认即可执行的工具（权限规则语法） |
| `--disallowedTools <TOOLS>` | | 从模型上下文中完全移除的工具 |
| `--tools <TOOLS>` | | 限制 Claude 可以使用的内置工具（用 `""` 禁用全部） |
| `--permission-prompt-tool <TOOL>` | | 指定在非交互模式下处理权限确认提示的 MCP 工具 |

---

## <a id="output--format"></a>输出与格式

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--print` | `-p` | 以非交互方式打印响应（无头模式/SDK 模式） |
| `--output-format <FORMAT>` | | 输出格式：`text`、`json`、`stream-json` |
| `--input-format <FORMAT>` | | 输入格式：`text`、`stream-json` |
| `--json-schema <SCHEMA>` | | 获取符合 schema 且经过验证的 JSON（仅打印模式） |
| `--include-partial-messages` | | 包含部分流式事件（需要 `--print` 和 `--output-format=stream-json`） |
| `--verbose` | | 启用详细日志，输出完整的逐轮信息 |

---

## <a id="system-prompt"></a>系统提示词

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--system-prompt <TEXT>` | | 用自定义文本替换整个系统提示词 |
| `--system-prompt-file <PATH>` | | 从文件加载系统提示词并替换默认值（仅打印模式） |
| `--append-system-prompt <TEXT>` | | 将自定义文本追加到默认系统提示词 |
| `--append-system-prompt-file <PATH>` | | 将文件内容追加到默认系统提示词（仅打印模式） |

---

## <a id="agent--subagent"></a>agent 与子代理

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--agent <NAME>` | | 为当前会话指定一个 agent |
| `--agents <JSON>` | | 通过 JSON 动态定义自定义子代理 |
| `--teammate-mode <MODE>` | | 设置 agent 团队的显示方式：`auto`、`in-process`、`tmux` |

---

## <a id="mcp--plugins"></a>MCP 与插件

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--mcp-config <PATH\|JSON>` | | 从 JSON 文件或字符串加载 MCP 服务器 |
| `--strict-mcp-config` | | 只使用 `--mcp-config` 中的 MCP 服务器，忽略其他所有 |
| `--plugin-dir <PATH>` | | 仅在本次会话中从目录加载插件（可重复使用） |

---

## <a id="directory--workspace"></a>目录与工作区

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--add-dir <PATH>` | | 添加额外的工作目录供 Claude 访问 |
| `--worktree` | `-w` | 在隔离的 git worktree 中启动 Claude（从 HEAD 分出分支） |

---

## <a id="budget--limits"></a>预算与限制

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--max-budget-usd <AMOUNT>` | | 停止前 API 调用允许的最大美元金额（仅打印模式） |
| `--max-turns <NUMBER>` | | 限制 agentic 轮次的数量（仅打印模式） |

---

## <a id="integration"></a>集成

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--chrome` | | 启用 Chrome 浏览器集成以进行 Web 自动化 |
| `--no-chrome` | | 本次会话禁用 Chrome 浏览器集成 |
| `--ide` | | 启动时如果恰好有一个有效 IDE 可用，则自动连接 |

---

## <a id="initialization--maintenance"></a>初始化与维护

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--init` | | 运行初始化钩子并进入交互模式 |
| `--init-only` | | 运行初始化钩子后退出（不进入交互会话） |
| `--maintenance` | | 运行维护钩子后退出 |

---

## <a id="debug--diagnostics"></a>调试与诊断

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--debug <CATEGORIES>` | | 启用调试模式，可按类别过滤（例如 `"api,hooks"`） |

---

## <a id="settings-override"></a>设置覆盖

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--settings <PATH\|JSON>` | | 要加载的设置 JSON 文件路径或 JSON 字符串 |
| `--setting-sources <LIST>` | | 要加载的来源列表（逗号分隔）：`user`、`project`、`local` |
| `--disable-slash-commands` | | 本次会话禁用所有技能和斜杠命令 |

---

## <a id="version--help"></a>版本与帮助

| 参数 | 简写 | 说明 |
|------|-------|-------------|
| `--version` | `-v` | 输出版本号 |
| `--help` | `-h` | 显示帮助信息 |

---

## <a id="subcommands"></a>子命令

以下是以 `claude <subcommand>` 形式运行的顶层命令：

| 子命令 | 说明 |
|------------|-------------|
| `claude` | 启动交互式 REPL |
| `claude "query"` | 以初始提示词启动 REPL |
| `claude agents` | 列出已配置的 agent |
| `claude auth` | 管理 Claude Code 的身份验证 |
| `claude doctor` | 从命令行运行诊断 |
| `claude install` | 安装或切换 Claude Code 原生构建版本 |
| `claude mcp` | 配置 MCP 服务器（`add`、`remove`、`list`、`get`、`enable`） |
| `claude plugin` | 管理 Claude Code 插件 |
| `claude remote-control` | 管理远程控制（Remote Control）会话 |
| `claude setup-token` | 为订阅使用创建长期有效的 token |
| `claude update` / `claude upgrade` | 更新到最新版本 |

---

## <a id="environment-variables"></a>环境变量

这些仅在启动时生效的环境变量需要在启动 Claude Code 之前在 shell 中设置（无法通过 `settings.json` 配置）：

| 变量 | 说明 |
|----------|-------------|
| `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` | 启用实验性的 agent 团队功能。也可通过环境变量配置 —— 见[设置参考](./claude-settings.md#environment-variables-via-env) |
| `CLAUDE_CODE_TMPDIR` | 覆盖内部文件使用的临时目录。也可通过 `env` 键配置 —— 见[设置参考](./claude-settings.md#environment-variables-via-env) |
| `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` | 启用加载额外目录的 CLAUDE.md。也可通过 `env` 键配置 —— 见[设置参考](./claude-settings.md#environment-variables-via-env) |
| `DISABLE_AUTOUPDATER=1` | 禁用自动更新。也可通过 `env` 键配置 —— 见[设置参考](./claude-settings.md#environment-variables-via-env) |
| `CLAUDE_CODE_EFFORT_LEVEL` | 控制思考深度 —— 见[设置参考](./claude-settings.md#environment-variables-via-env) |
| `USE_BUILTIN_RIPGREP=0` | 使用系统 ripgrep 代替内置版本（Alpine Linux） |
| `CLAUDE_CODE_SIMPLE` | 启用简单模式（仅 Bash + Edit 工具）。也可通过 `env` 键配置 —— 见[设置参考](./claude-settings.md#environment-variables-via-env) |
| `CLAUDE_BASH_NO_LOGIN=1` | 为 BashTool 跳过登录 shell |
| `CCR_FORCE_BUNDLE=1` | 使用 `claude --remote` 时强制打包/上传本地仓库。也可通过 `env` 键配置 —— 见[设置参考](./claude-settings.md#environment-variables-via-env) |

关于可通过 `"env"` 键在 `settings.json` 中配置的环境变量（包括 `MAX_THINKING_TOKENS`、`CLAUDE_CODE_SHELL`、`CLAUDE_CODE_ENABLE_TASKS`、`CLAUDE_CODE_DISABLE_BACKGROUND_TASKS`、`CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` 等），见 [Claude 设置参考](./claude-settings.md#environment-variables-via-env)。

---

## 来源

- [Claude Code CLI 参考](https://code.claude.com/docs/en/cli-reference)
- [Claude Code 无头模式](https://code.claude.com/docs/en/headless)
- [Claude Code 安装与设置](https://code.claude.com/docs/en/setup)
- [Claude Code CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
- [Claude Code 常用工作流](https://code.claude.com/docs/en/common-workflows)
