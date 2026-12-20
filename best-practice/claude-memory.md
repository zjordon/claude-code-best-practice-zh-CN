# Claude 记忆

通过 CLAUDE.md 文件实现持久上下文——如何编写它们，以及它们在 monorepo 中如何加载。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 1. 写好 CLAUDE.md

一份结构良好的 CLAUDE.md 是改善 Claude Code 在你项目中输出效果的最有效手段。Humanlayer 有一篇出色的指南，涵盖了该写什么、如何组织以及常见陷阱。

- [Humanlayer - 写好 Claude.md](https://www.humanlayer.dev/blog/writing-a-good-claude-md)

---

## 2. 大型 monorepo 中的 CLAUDE.md

在 monorepo 中使用 Claude Code 时，理解 CLAUDE.md 文件如何被加载进上下文，对有效组织项目指令至关重要。

<p align="center">
  <a href="https://x.com/bcherny/status/2016339448863355206"><img src="assets/claude-memory/claude-memory-monorepo.jpg" alt="CLAUDE.md loading in monorepos" width="600"></a>
</p>

### 两种加载机制

Claude Code 使用两种不同的机制加载 CLAUDE.md 文件：

#### 祖先加载（沿目录树向上）

启动 Claude Code 时，它会从你的当前工作目录**向上**遍历到文件系统根目录，并加载沿途找到的每个 CLAUDE.md。这些文件在**启动时立即加载**。

#### 后代加载（沿目录树向下）

当前工作目录之下子目录中的 CLAUDE.md 文件**不会在启动时加载**。只有当 Claude 在会话期间读取这些子目录中的文件时才会被包含进来。这就是所谓的**懒加载（lazy loading）**。

### monorepo 结构示例

考虑一个典型的 monorepo，不同组件分属不同目录：

```
/mymonorepo/
├── CLAUDE.md          # Root-level instructions (shared across all components)
├── frontend/
│   └── CLAUDE.md      # Frontend-specific instructions
├── backend/
│   └── CLAUDE.md      # Backend-specific instructions
└── api/
    └── CLAUDE.md      # API-specific instructions
```

### 场景 1：从根目录运行 Claude Code

当你从 `/mymonorepo/` 运行 Claude Code 时：

```bash
cd /mymonorepo
claude
```

| 文件 | 启动时加载？ | 原因 |
|------|-------------------|--------|
| `/mymonorepo/CLAUDE.md` | 是 | 它是你的当前工作目录 |
| `/mymonorepo/frontend/CLAUDE.md` | 否 | 仅在你读取/编辑 `frontend/` 中的文件时加载 |
| `/mymonorepo/backend/CLAUDE.md` | 否 | 仅在你读取/编辑 `backend/` 中的文件时加载 |
| `/mymonorepo/api/CLAUDE.md` | 否 | 仅在你读取/编辑 `api/` 中的文件时加载 |

### 场景 2：从组件目录运行 Claude Code

当你从 `/mymonorepo/frontend/` 运行 Claude Code 时：

```bash
cd /mymonorepo/frontend
claude
```

| 文件 | 启动时加载？ | 原因 |
|------|-------------------|--------|
| `/mymonorepo/CLAUDE.md` | 是 | 它是祖先目录 |
| `/mymonorepo/frontend/CLAUDE.md` | 是 | 它是你的当前工作目录 |
| `/mymonorepo/backend/CLAUDE.md` | 否 | 目录树的不同分支 |
| `/mymonorepo/api/CLAUDE.md` | 否 | 目录树的不同分支 |

### 要点

1. **祖先目录总在启动时加载**——Claude 沿目录树向上遍历，加载找到的所有 CLAUDE.md 文件。这确保你始终能获得根目录级的、覆盖整个仓库的指令。

2. **后代目录懒加载**——子目录中的 CLAUDE.md 文件只在你操作这些子目录中的文件时才加载。这避免了无关上下文把会话撑大。

3. **同级目录从不加载**——如果你在 `frontend/` 中工作，`backend/CLAUDE.md` 和 `api/CLAUDE.md` 不会加载进上下文。

4. **全局 CLAUDE.md**——你也可以在家目录中放置 `~/.claude/CLAUDE.md`，它适用于**所有** Claude Code 会话，无论什么项目。

### 为什么这种设计适合 monorepo

- **共享指令向下传播**——根目录的 CLAUDE.md 包含覆盖整个仓库的约定、编码标准和通用模式，在任何地方都适用。

- **组件专属指令保持隔离**——前端开发者不需要后端专属指令干扰自己的上下文，反之亦然。

- **上下文得到优化**——通过懒加载后代 CLAUDE.md 文件，Claude Code 避免在启动时加载可能多达数百 KB 的无关指令。

### 最佳实践

1. **把共享约定放进根目录 CLAUDE.md**——编码标准、提交信息格式、PR 模板以及其他覆盖整个仓库的规范。

2. **把组件专属指令放进组件的 CLAUDE.md**——该组件特有的框架模式、组件架构和测试约定。

3. **用 CLAUDE.local.md 存放个人偏好**——不应与团队共享的指令，把它加入 `.gitignore`。

---

## 来源

- [Claude Code 文档 - Claude 如何查找记忆](https://code.claude.com/docs/en/memory#how-claude-looks-up-memories)
- [Boris Cherny 在 X 上 - 关于 CLAUDE.md 加载的澄清](https://x.com/bcherny/status/2016339448863355206)
- [Humanlayer - 写好 Claude.md](https://www.humanlayer.dev/blog/writing-a-good-claude-md)
