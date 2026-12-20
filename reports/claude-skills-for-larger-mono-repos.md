# 理解大型 monorepo 中的 Claude 技能（skill）发现机制

在 monorepo 中使用 Claude Code 时，理解技能如何被发现并加载进上下文，对你有效组织项目专属能力至关重要。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 与 CLAUDE.md 的重要区别

**技能的加载行为与 CLAUDE.md 文件不一样。** CLAUDE.md 文件会沿目录树向上查找（祖先加载），而技能采用另一种发现机制，聚焦于项目内的嵌套目录。

## 技能是如何被发现的

### 1. 标准技能位置

技能按作用域从以下固定位置加载：

| 位置 | 路径 | 适用范围 |
|----------|------|------------|
| 企业级 | 托管设置（managed settings） | 组织内的所有用户 |
| 个人级 | `~/.claude/skills/<skill-name>/SKILL.md` | 你的所有项目 |
| 项目级 | `.claude/skills/<skill-name>/SKILL.md` | 仅限本项目 |
| 插件 | `<plugin>/skills/<skill-name>/SKILL.md` | 插件被启用的地方 |

### 2. 从嵌套目录自动发现

当你在子目录中处理文件时，Claude Code 会自动从嵌套的 `.claude/skills/` 目录中发现技能。例如，如果你正在编辑 `packages/frontend/` 下的文件，Claude Code 还会在 `packages/frontend/.claude/skills/` 里查找技能。

这支持了各个 package 拥有自己技能的 monorepo 结构。

## monorepo 结构示例

看一个包含多个独立 package 的典型 monorepo：

```
/mymonorepo/
├── .claude/
│   └── skills/
│       └── shared-conventions/SKILL.md    # Project-level skill
├── packages/
│   ├── frontend/
│   │   ├── .claude/
│   │   │   └── skills/
│   │   │       └── react-patterns/SKILL.md  # Frontend-specific skill
│   │   └── src/
│   │       └── App.tsx
│   ├── backend/
│   │   ├── .claude/
│   │   │   └── skills/
│   │   │       └── api-design/SKILL.md      # Backend-specific skill
│   │   └── src/
│   └── shared/
│       ├── .claude/
│       │   └── skills/
│       │       └── utils-patterns/SKILL.md  # Shared utilities skill
│       └── src/
```

## 场景 1：刚在根目录启动 Claude（尚未编辑任何文件）

当你从 `/mymonorepo/` 运行 Claude Code 且还没编辑任何文件时：

```bash
cd /mymonorepo
claude
# Just started - no files edited yet
```

| 技能 | 是否在上下文中 | 原因 |
|-------|-------------|--------|
| `shared-conventions` | **是** | 根目录 `.claude/skills/` 中的项目级技能 |
| `react-patterns` | **否** | 未发现——还没在 `packages/frontend/` 中处理过文件 |
| `api-design` | **否** | 未发现——还没在 `packages/backend/` 中处理过文件 |
| `utils-patterns` | **否** | 未发现——还没在 `packages/shared/` 中处理过文件 |

## 场景 2：编辑某个 package 中的文件之后

在你让 Claude 编辑 `packages/frontend/src/App.tsx` 之后：

| 技能 | 是否在上下文中 | 原因 |
|-------|-------------|--------|
| `shared-conventions` | **是** | 根目录 `.claude/skills/` 中的项目级技能 |
| `react-patterns` | **是** | 在 `packages/frontend/` 中编辑文件时被发现 |
| `api-design` | **否** | 仍未发现——还没在 `packages/backend/` 中处理过文件 |
| `utils-patterns` | **否** | 仍未发现——还没在 `packages/shared/` 中处理过文件 |

**关键点**：嵌套技能会在你处理那些目录中的文件时**按需**被发现，不会在会话开始时预加载。

## 关键行为：描述与完整内容

技能描述会加载进上下文，让 Claude 知道有哪些可用；但**技能的完整内容只在被调用时才加载**。这是一个重要的优化：

- **描述**：始终在上下文中（受字符预算限制）
- **完整内容**：按需加载，在技能被调用时载入

> 注意：预加载了技能的子代理行为不同——完整的技能内容会在启动时注入。

## 优先级顺序（当技能重名时）

当不同层级的技能重名时，优先级更高的位置胜出：

| 优先级 | 位置 | 作用域 |
|----------|----------|-------|
| 1（最高） | 企业级 | 全组织范围 |
| 2 | 个人级（`~/.claude/skills/`） | 你的所有项目 |
| 3（最低） | 项目级（`.claude/skills/`） | 仅限本项目 |

插件技能使用 `plugin-name:skill-name` 命名空间，因此不会与其他层级冲突。

## 为什么这种设计适合 monorepo

- **package 专属技能彼此隔离** - 在 `packages/frontend/` 工作的前端开发者只会得到前端专属技能，后端技能不会搅乱上下文。

- **自动发现减少配置** - 无需显式注册 package 级技能；当你在那些目录中工作时，它们会被自动发现。

- **上下文得到优化** - 最初只加载技能描述，嵌套技能按需发现。

- **团队可以维护自己的技能** - 每个 package 团队都能定义自己领域的技能，无需与其他团队协调。

## 字符预算注意事项

技能描述会加载进上下文，上限是一个字符预算（默认 15,000 字符）。在拥有大量 package 和技能的大型 monorepo 里，你可能会触及这个上限。

- 运行 `/context` 查看有关被排除技能的警告
- 设置 `SLASH_COMMAND_TOOL_CHAR_BUDGET` 环境变量来提高上限

## 最佳实践

1. **把共享工作流放在根目录 `.claude/skills/`** - 仓库级约定、提交工作流和共享模式。

2. **把 package 专属技能放在 package 的 `.claude/skills/`** - 该 package 独有的框架特定模式、组件约定和测试工具。

3. **对危险技能使用 `disable-model-invocation: true`** - 部署类或破坏性技能应要求用户显式调用。

4. **保持技能描述简洁** - 描述始终占用上下文（受字符预算限制），冗长的描述会浪费上下文空间。

5. **在技能名中使用命名空间** - 考虑加上 package 名前缀（如 `frontend-review`、`backend-deploy`）以避免混淆。

## 对比：技能与 CLAUDE.md 的加载方式

| 行为 | CLAUDE.md | 技能 |
|----------|-----------|--------|
| 祖先加载（沿目录树向上） | 是 | 否 |
| 嵌套/后代发现（沿目录树向下） | 是（惰性） | 是（自动发现） |
| 全局位置 | `~/.claude/CLAUDE.md` | `~/.claude/skills/` |
| 项目位置 | `.claude/` 或仓库根目录 | `.claude/skills/` |
| 内容加载 | 完整内容 | 仅描述（调用时加载完整内容） |

---

## 来源

- [Claude Code 文档 - 用技能扩展 Claude](https://code.claude.com/docs/en/skills)
- [Claude Code 文档 - 从嵌套目录自动发现](https://code.claude.com/docs/en/skills#automatic-discovery-from-nested-directories)
