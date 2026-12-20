# RPI 工作流

**RPI** = **R**esearch（调研）→ **P**lan（计划）→ **I**mplement（实现）

一套系统化的开发工作流，每个阶段都设有验证关卡。避免在不可行的功能上浪费 effort，并确保文档完整全面。

<table width="100%">
<tr>
<td><a href="../../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 概览

![RPI 工作流](rpi-workflow.svg)

---

## 安装

把 `.claude` 文件夹（包含 `agents/` 和 `commands/rpi/`）复制到你的仓库根目录，然后创建 `rpi/plans` 目录。

---

## 示例工作流

### 功能：用户认证

**第 1 步：描述（Describe）**
```
User: "Add OAuth2 authentication with Google and GitHub providers"

1. Claude generates plan
   → Output: rpi/plans/oauth2-authentication.md
2. Create feature folder: rpi/oauth2-authentication/
3. Copy the plan into the feature folder
4. Rename the plan to REQUEST.md
   → Final: rpi/oauth2-authentication/REQUEST.md
```

**第 2 步：调研（Research）**
```bash
/rpi:research rpi/oauth2-authentication/REQUEST.md
```
输出：
- `research/RESEARCH.md`，包含分析
- 结论：**GO**（可行，符合战略）

**第 3 步：计划（Plan）**
```bash
/rpi:plan oauth2-authentication
```
输出：
- `plan/pm.md` - 用户故事和验收标准
- `plan/ux.md` - 登录界面流程
- `plan/eng.md` - 技术架构
- `plan/PLAN.md` - 3 个阶段，15 个任务

**第 4 步：实现（Implement）**
```bash
/rpi:implement oauth2-authentication
```
进度：
- 阶段 1：后端基础 → PASS
- 阶段 2：前端集成 → PASS
- 阶段 3：测试与打磨 → PASS

结果：功能完成，可以发起 PR。

---

## 功能文件夹结构

所有功能相关的工作都放在 `rpi/{feature-slug}/` 中：

```
rpi/{feature-slug}/
├── REQUEST.md              # Step 1: Initial feature description
├── research/
│   └── RESEARCH.md         # Step 2: GO/NO-GO analysis
├── plan/
│   ├── PLAN.md             # Step 3: Implementation roadmap
│   ├── pm.md               # Product requirements
│   ├── ux.md               # UX design
│   └── eng.md              # Technical specification
└── implement/
    └── IMPLEMENT.md        # Step 4: Implementation record
```

---

## agent 与命令

| 命令 | 使用的 agent |
|---------|-------------|
| `/rpi:research` | requirement-parser, product-manager, Explore, senior-software-engineer, technical-cto-advisor, documentation-analyst-writer |
| `/rpi:plan` | senior-software-engineer, product-manager, ux-designer, documentation-analyst-writer |
| `/rpi:implement` | Explore, senior-software-engineer, code-reviewer |