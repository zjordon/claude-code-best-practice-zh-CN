# 子代理（subagent）最佳实践

![最后更新](https://img.shields.io/badge/Last_Updated-Dec%2026%2C%202026%2011:31%20AM%20PKT-white?style=flat&labelColor=555) ![版本](https://img.shields.io/badge/Claude_Code-v2.1.358-blue?style=flat&labelColor=555)<br>
[![已实现](https://img.shields.io/badge/Implemented-2ea44f?style=flat)](../implementation/claude-subagents-implementation.md)

Claude Code 子代理（subagent）——frontmatter 字段与官方内置 agent 类型。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## frontmatter 字段（16）

| 字段 | 类型 | 必填 | 说明 |
|-------|------|----------|-------------|
| `name` | string | 是 | 使用小写字母和连字符的唯一标识符 |
| `description` | string | 是 | 何时调用。使用 `"PROACTIVELY"` 可让 Claude 自动调用 |
| `tools` | string/list | 否 | 以逗号分隔的工具允许列表（例如 `Read, Write, Edit, Bash`）。省略时继承所有工具。支持 `Agent(agent_type)` 语法来限制可派生的子代理；旧写法 `Task(agent_type)` 别名仍然有效 |
| `disallowedTools` | string/list | 否 | 要拒绝的工具，会从继承或指定的列表中移除 |
| `model` | string | 否 | 要使用的模型：`sonnet`、`opus`、`haiku`、完整模型 ID（例如 `claude-opus-4-6`）或 `inherit`（默认：`inherit`） |
| `permissionMode` | string | 否 | 权限模式：`default`、`acceptEdits`、`auto`、`dontAsk`、`bypassPermissions` 或 `plan` |
| `maxTurns` | integer | 否 | 子代理停止前可执行的最大 agentic 轮数 |
| `skills` | list | 否 | 启动时预加载进 agent 上下文的技能名称（注入完整内容，而不只是提供访问） |
| `mcpServers` | list | 否 | 这个子代理可用的 MCP 服务器——服务器名称字符串或内联的 `{name: config}` 对象 |
| `hooks` | object | 否 | 作用域限定于这个子代理的生命周期钩子。支持所有钩子事件；最常用的是 `PreToolUse`、`PostToolUse` 和 `Stop` |
| `memory` | string | 否 | 持久记忆的作用域：`user`、`project` 或 `local` |
| `background` | boolean | 否 | 设为 `true` 时始终作为后台任务运行（默认：`false`） |
| `effort` | string | 否 | 这个子代理生效时的 effort 级别覆盖：`low`、`medium`、`high`、`xhigh`、`max`（仅 Opus 4.6）。默认：继承会话 |
| `isolation` | string | 否 | 设为 `"worktree"` 时在临时 git worktree 中运行（没有改动会自动清理） |
| `initialPrompt` | string | 否 | 当这个 agent 作为主会话 agent 运行时（通过 `--agent` 或 `agent` 设置），会作为第一轮用户输入自动提交。命令和技能会被处理。会加在用户提供的提示词之前 |
| `color` | string | 否 | 子代理在任务列表和会话记录中的显示颜色：`red`、`blue`、`green`、`yellow`、`purple`、`orange`、`pink` 或 `cyan` |

---

## ![官方](../!/tags/official.svg) **（5）**

| # | Agent | 模型 | 工具 | 说明 |
|---|-------|-------|-------|-------------|
| 1 | `general-purpose` | inherit | 全部 | 复杂的多步任务——研究、代码搜索和自主工作的默认 agent 类型 |
| 2 | `Explore` | haiku | 只读（无 Write、Edit） | 快速的代码库搜索和探索——为查找文件、搜索代码和解答代码库问题而优化 |
| 3 | `Plan` | inherit | 只读（无 Write、Edit） | 计划模式中的预规划研究——在写代码之前探索代码库并设计实现方案 |
| 4 | `statusline-setup` | sonnet | Read、Edit | 配置用户的 Claude Code 状态栏（status line）设置 |
| 5 | `claude-code-guide` | haiku | Glob、Grep、Read、WebFetch、WebSearch | 回答关于 Claude Code 功能、Agent SDK 和 Claude API 的问题 |

---

## 来源

- [创建自定义子代理 — Claude Code 官方文档](https://code.claude.com/docs/en/sub-agents)
- [CLI 参考 — Claude Code 官方文档](https://code.claude.com/docs/en/cli-reference)
- [Claude Code CHANGELOG](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
