# Claude Code：agent 记忆（memory）frontmatter

为子代理提供持久记忆——让 agent 能够跨会话学习、记住并积累知识。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 概览

`memory` frontmatter 字段在 **Claude Code v2.1.33**（2026 年 2 月）中引入，给每个子代理一个自己的、基于 markdown 的持久知识库。在此之前，每次 agent 调用都从零开始。

```yaml
---
name: code-reviewer
description: Reviews code for quality and best practices
tools: Read, Write, Edit, Bash
model: sonnet
memory: user
---

You are a code reviewer. As you review code, update your agent memory with
patterns, conventions, and recurring issues you discover.
```

---

## 记忆作用域

| 作用域 | 存储位置 | 版本控制 | 共享 | 最适合 |
|-------|-----------------|-------------------|--------|----------|
| `user` | `~/.claude/agent-memory/<agent-name>/` | 否 | 否 | 跨项目知识（推荐的默认值） |
| `project` | `.claude/agent-memory/<agent-name>/` | 是 | 是 | 团队应共享的项目专属知识 |
| `local` | `.claude/agent-memory-local/<agent-name>/` | 否（被 git 忽略） | 否 | 属于个人的项目专属知识 |

这些作用域与设置层级（`~/.claude/settings.json` → `.claude/settings.json` → `.claude/settings.local.json`）相对应。

---

## 工作原理

1. **启动时**：`MEMORY.md` 的前 200 行会被注入 agent 的系统提示词
2. **工具访问**：`Read`、`Write`、`Edit` 会自动启用，让 agent 能管理自己的记忆
3. **执行期间**：agent 可以自由读写自己的记忆目录
4. **整理**：如果 `MEMORY.md` 超过 200 行，agent 会把细节移到按主题拆分的文件里

```
~/.claude/agent-memory/code-reviewer/     # user scope example
├── MEMORY.md                              # Primary file (first 200 lines loaded)
├── react-patterns.md                      # Topic-specific file
└── security-checklist.md                  # Topic-specific file
```

---

## agent 记忆与其他记忆系统的对比

| 系统 | 谁写入 | 谁读取 | 作用域 |
|--------|-----------|-----------|-------|
| **CLAUDE.md** | 你（手动） | 主 Claude + 所有 agent | 项目 |
| **自动记忆** | 主 Claude（自动） | 仅主 Claude | 每个项目、每个用户 |
| **`/memory` 命令** | 你（通过编辑器） | 仅主 Claude | 每个项目、每个用户 |
| **agent 记忆** | agent 本身 | 仅那个特定 agent | 可配置（user/project/local） |

这些系统是**互补的**——agent 既读 CLAUDE.md（项目上下文），也读它自己的记忆（agent 专属知识）。

---

## 实际示例

```yaml
---
name: api-developer
description: Implement API endpoints following team conventions
tools: Read, Write, Edit, Bash
model: sonnet
memory: project
skills:
  - api-conventions
  - error-handling-patterns
---

Implement API endpoints. Follow the conventions from your preloaded skills.
As you work, save architectural decisions and patterns to your memory.
```

这把**技能**（启动时的静态知识）和**记忆**（随时间积累的动态知识）结合了起来。

---

## 技巧

- **用提示词驱动记忆的使用**——写明这样的指令：`"Before starting, review your memory. After completing, update your memory with what you learned."`
- **调用 agent 时要求它检查记忆**：`"Review this PR, and check your memory for patterns you've seen before."`
- **选对作用域**——`user` 用于跨项目，`project` 用于团队共享，`local` 用于个人

---

## 来源

- [创建自定义子代理——Claude Code 文档](https://code.claude.com/docs/en/sub-agents)
- [管理 Claude 的记忆——Claude Code 文档](https://code.claude.com/docs/en/memory)
- [Claude Code v2.1.33 发布说明](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
