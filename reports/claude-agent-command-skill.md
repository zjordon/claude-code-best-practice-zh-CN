# Agent、Command 还是 Skill——什么时候用哪个

本文对比 Claude Code 的三种扩展机制：子代理（subagent）、命令和技能（skill）。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

![斜杠菜单里的 time-skill、time-command 和 time-agent](assets/agent-command-skill-1.jpg)

---

## 一览表

| | agent | 命令 | 技能 |
|---|---|---|---|
| **位置** | `.claude/agents/<name>.md` | `.claude/commands/<name>.md` | `.claude/skills/<name>/SKILL.md` |
| **上下文** | 独立的子代理进程 | 内联（主会话） | 内联（主会话） |
| **用户可调用** | 不进 `/` 菜单——由 Claude 调用或通过 Agent 工具调用 | 是——`/command-name` | 是——`/skill-name`（除非 `user-invocable: false`） |
| **Claude 自动调用** | 是——通过 `description` 字段 | 否 | 是——通过 `description` 字段（除非 `disable-model-invocation: true`） |
| **接受参数** | 通过 `prompt` 参数 | `$ARGUMENTS`、`$0`、`$1` | `$ARGUMENTS`、`$0`、`$1` |
| **动态上下文注入** | 否 | 是——`` !`command` `` | 是——`` !`command` `` |
| **独立的上下文窗口** | 是——隔离 | 否——共享主窗口 | 否——共享主窗口（除非 `context: fork`） |
| **模型覆盖** | `model:` frontmatter | `model:` frontmatter | `model:` frontmatter |
| **工具限制** | `tools:` / `disallowedTools:` | `allowed-tools:` | `allowed-tools:` |
| **钩子（hook）** | `hooks:` frontmatter | — | `hooks:` frontmatter |
| **记忆** | `memory:` frontmatter（user/project/local） | — | — |
| **可预加载技能** | 是——`skills:` frontmatter | — | — |
| **MCP 服务器** | `mcpServers:` frontmatter | — | — |

---

## 各自的适用场景

### 什么时候用 Agent：

- 任务是**自主且多步**的——agent 需要在没有持续指导的情况下探索、决策和行动
- 你需要**上下文隔离**——工作不应污染主会话窗口
- agent 需要**跨会话的持久记忆**（比如一个能学习模式的代码审查者）
- 你想通过技能**预加载领域知识**，又不想把主上下文搞乱
- 任务适合**在后台运行**或在 **git worktree** 中运行
- 你需要**工具限制**或**不同的权限模式**（比如 `acceptEdits`、`plan`）

**示例**：`weather-agent`——用预加载的 `weather-fetcher` 技能自主获取天气数据，在带工具限制的独立上下文中运行。

### 什么时候用 Command：

- 你需要一个**由用户触发的入口点**——用户明确触发的工作流
- 工作流需要**编排**其他 agent 或技能
- 你想**保持上下文精简**——在用户触发之前，命令内容不会注入会话上下文

**示例**：`weather-orchestrator`——用户触发它，它询问摄氏 / 华氏偏好，调用 agent，然后调用 SVG 技能。

### 什么时候用 Skill：

- 你希望 **Claude 根据用户意图自动调用**——技能描述会被注入会话上下文，用于语义匹配
- 任务是一个**可复用的过程**，可以从多个地方调用（命令、agent 或 Claude 本身）
- 你需要 **agent 预加载**——在启动时把领域知识固化进特定 agent

**示例**：`weather-svg-creator`——当用户要天气卡片时，Claude 会自动调用它；也可以从命令中调用。

---

## Command → Agent → Skill 架构

本仓库演示了一种分层的编排模式：

```
User triggers /command
    ↓
Command orchestrates the workflow
    ↓
Command invokes Agent (separate context, autonomous)
    ↓
Agent uses preloaded Skill (domain knowledge)
    ↓
Command invokes Skill (inline, for output generation)
```

**具体示例**——天气系统：

```
/weather-orchestrator (command — entry point, asks C/F)
    ↓
weather-agent (agent — fetches temperature autonomously)
    ├── weather-fetcher (agent skill — preloaded API instructions)
    ↓
weather-svg-creator (skill — creates SVG inline)
```

---

## Frontmatter 对比

### Agent 的 frontmatter

```yaml
---
name: my-agent
description: Use this agent PROACTIVELY when...
tools: Read, Write, Edit, Bash
model: sonnet
maxTurns: 10
permissionMode: acceptEdits
memory: user
skills:
  - my-skill
---
```

### Command 的 frontmatter

```yaml
---
description: Do something useful
argument-hint: [issue-number]
allowed-tools: Read, Edit, Bash(gh *)
model: sonnet
---
```

### Skill 的 frontmatter

```yaml
---
name: my-skill
description: Do something when the user asks for...
argument-hint: [file-path]
disable-model-invocation: false
user-invocable: true
allowed-tools: Read, Grep, Glob
model: sonnet
context: fork
agent: general-purpose
---
```

---

## 关键区别

### 自动调用

| 机制 | Claude 能否自动调用？ | 如何阻止 |
|-----------|------------------------|----------------|
| Agent | 是——通过 `description`（写上 "PROACTIVELY" 来鼓励它） | 删除或弱化描述 |
| Command | 否——总是由用户通过 `/` 触发 | 不适用 |
| Skill | 是——通过 `description` | 设置 `disable-model-invocation: true` |

### 在 `/` 菜单中的可见性

| 机制 | 是否出现在 `/` 菜单？ | 如何隐藏 |
|-----------|---------------------|-------------|
| Agent | 否 | 不适用 |
| Command | 是——始终出现 | 无法隐藏 |
| Skill | 是——默认出现 | 设置 `user-invocable: false` |

### 上下文隔离

| 机制 | 是否在自己的上下文中运行？ | 如何配置 |
|-----------|---------------------|-----------------|
| Agent | 总是 | 内置行为 |
| Command | 从不 | 不适用 |
| Skill | 可选 | 设置 `context: fork` |

---

## 完整示例：“现在几点了？”

本仓库针对同一个任务——显示 PKT 时区的当前时间——定义了全部三种机制。当用户输入**“现在几点了？”**而没有显式调用任何 `/` 命令时，会发生什么：

| 机制 | 会触发吗？ | 原因 |
|-----------|--------------|---------------|
| `time-command` | 否 | 命令**永远不会被自动调用**。用户必须显式输入 `/time-command` 它才会运行。命令没有自动发现通道——它严格由用户触发。 |
| `time-agent` | **是**（有可能） | agent 的 `description` 写着 *“用这个 agent 显示巴基斯坦标准时间的当前时间”*。Claude 会把它与用户意图做匹配，并可能通过 Agent 工具启动它。不过 agent 运行在**独立的上下文窗口**里，对这个简单任务来说太重了。 |
| `time-skill` | **是**（可能性最大） | 技能的 `description` 写着 *“显示巴基斯坦标准时间（PKT，UTC+5）的当前时间。当用户询问当前时间、巴基斯坦时间或 PKT 时使用。”* Claude 匹配到它并通过 Skill 工具调用。由于它**内联**运行、没有上下文开销，是最高效的匹配。 |

### 选择顺序

当多个机制匹配同一个意图时，Claude 会优先选择能满足请求的**最轻量选项**：

```
1. Skill (inline, no context overhead)     ← preferred
2. Agent (separate context, autonomous)    ← used if skill is unavailable or task is complex
3. Command (never — requires explicit /)   ← only if user types /time-command
```

### 如果技能设置了 `disable-model-invocation: true` 会怎样？

那 Claude 就**不能**自动调用该技能。agent 会成为唯一可自动调用的选项，于是 Claude 会转而启动 `time-agent`——为一条单行 bash 命令付出独立上下文窗口的代价。

### 如果技能和 agent 都禁用了自动调用呢？

那就**什么都不会自动触发**。Claude 会退回到自己的通用知识，很可能直接运行 `TZ='Asia/Karachi' date`——不涉及任何扩展机制。用户需要显式输入 `/time-command` 或 `/time-skill` 才能用上其中一个。

![当用户问“现在几点了？”时 Claude 自动调用 time-skill](assets/agent-command-skill-2.png)

---

## 来源

- [Claude Code 技能——文档](https://code.claude.com/docs/en/skills)
- [Claude Code 子代理——文档](https://code.claude.com/docs/en/sub-agents)
- [Claude Code 斜杠命令——文档](https://code.claude.com/docs/en/slash-commands)
- [技能最佳实践](../best-practice/claude-skills.md)
- [命令最佳实践](../best-practice/claude-commands.md)
- [子代理最佳实践](../best-practice/claude-subagents.md)
