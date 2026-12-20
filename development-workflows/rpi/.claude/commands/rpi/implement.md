---
description: 按阶段执行实现，并强制经过验证关卡
argument-hint: "<feature-slug> [--phase N] [--validate-only]"
---

## 用户输入

```text
$ARGUMENTS
```

你**必须**解析用户输入，提取 feature slug（即 `rpi/` 下的文件夹名）。

## 用途

此命令基于规划文档按阶段实现功能。它编排专门的 agent、强制执行验证关卡，并确保整个实现过程符合项目章程（constitution）。

**前置条件**：
- `rpi/{feature-slug}/` 下存在功能文件夹
- 规划已完成（存在 `rpi/{feature-slug}/plan/PLAN.md`）

**输出位置**：`rpi/{feature-slug}/implement/`

**这是 RPI 工作流的第 4 步**（最后一步——实际实现）。

## 参数

- `--phase N`：执行指定的阶段编号（1-8），省略时从阶段 1 开始
- `--validate-only`：只验证当前阶段，不进行实现
- `--skip-validation`：跳过验证关卡继续执行（谨慎使用）

## 可用 agent

所有 agent 均使用 **Opus 模型**以获得最高质量。

### 实现 agent

| Agent | 类型 | 使用时机 |
|-------|------|-------------|
| `senior-software-engineer` | 自定义 | 所有实现任务 |

### 辅助 agent

| Agent | 类型 | 用途 |
|-------|------|---------|
| `Explore` | 内置 | 实现前的代码探索 |
| `code-reviewer` | 自定义 | 代码审查与质量验证 |
| `constitutional-validator` | 自定义 | 依据项目章程进行验证 |
| `documentation-analyst-writer` | 内置 | 文档生成 |

### agent 路由

所有实现任务均由 `senior-software-engineer` agent 处理。

---

## 阶段 0：加载上下文和规则

**前置条件**：已从用户输入解析出 feature slug

**流程**：

### 0.1 加载项目章程

1. 检查仓库中是否存在章程或原则类文档
2. 如果存在，提取：
   - 技术约束（类型安全、测试、组件隔离）
   - 业务原则（质量标准、工作流）
   - 架构边界
3. 保存这些约束，以便在实现过程中强制执行

### 0.2 加载领域相关指南

根据待修改的文件，加载相关的项目指南：
- 检查是否存在组件专属的 README 文件
- 检查是否存在编码风格指南
- 检查是否存在测试要求文档

### 0.3 分析实现范围

1. 读取 `rpi/{feature-slug}/plan/PLAN.md`
2. 识别所有待修改的文件
3. 将文件分配给实现 agent

**输出**：
- 章程上下文摘要
- 已加载的领域规则
- 文件与 agent 的映射
- 阶段执行计划

**验证**：
- [ ] 已加载章程（如存在）
- [ ] 已为受影响的文件加载领域规则
- [ ] 所有文件都已映射到 agent
- [ ] 已理解执行计划

---

## 分阶段实现工作流

### 阶段实现循环

对 PLAN.md 中的每个阶段：

```
┌─────────────────────────────────────────────────────────────────┐
│ Phase N: [Phase Name]                                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. Code Discovery (Explore Agent)                              │
│     └─→ Understand existing code before changing it             │
│                                                                  │
│  2. Implementation (senior-software-engineer)                   │
│     └─→ Implement phase deliverables                            │
│                                                                  │
│  3. Self-Validation                                             │
│     └─→ Engineer validates against phase checklist              │
│                                                                  │
│  4. Code Review (code-reviewer Agent)                           │
│     └─→ Security, correctness, maintainability                  │
│                                                                  │
│  5. User Validation Gate                                        │
│     └─→ STOP and request user approval                          │
│         ├─→ PASS: Proceed to next phase                         │
│         ├─→ CONDITIONAL PASS: Note issues, proceed              │
│         └─→ FAIL: Fix issues, re-validate                       │
│                                                                  │
│  6. Documentation Update                                        │
│     └─→ Update phase status in PLAN.md                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 第 1 步：代码探索（每个阶段）

**agent**：Explore（内置，通过 Task 工具调用）

**目的**：在动手修改之前，先让实现立足于真实的代码情况。

**流程**：
1. 通过 Task 工具以 `subagent_type="Explore"` 启动 Explore agent
2. 要求分析当前阶段会影响的文件
3. 理解现有的模式、集成点和约束

**Explore agent 提示词**：
```
Analyze the codebase to prepare for implementing Phase N of [feature-name].

Files to be modified in this phase:
[List files from PLAN.md]

Investigate and document:

1. **Current Implementation**
   - How do these files currently work?
   - What patterns are used?
   - What functions/classes will be affected?

2. **Integration Points**
   - What other files import or use these modules?
   - What APIs or interfaces will change?
   - What tests cover this code?

3. **Dependencies**
   - What libraries are used?
   - What internal utilities are available?
   - What constraints exist from current code?

4. **Patterns to Follow**
   - What coding style is used in these files?
   - What naming conventions are followed?
   - What error handling patterns exist?

5. **Risks and Considerations**
   - What could break if we change this?
   - What edge cases exist?
   - What backward compatibility concerns?

Provide a discovery summary to inform implementation.
```

**输出**：供实现 agent 使用的探索摘要

---

## 第 2 步：实现（每个阶段）

**agent**：senior-software-engineer

**流程**：
1. 使用 senior-software-engineer agent
2. 提供第 1 步得到的探索上下文
3. 实现该阶段的所有交付物
4. 遵守章程约束和项目规则

**实现 agent 提示词模板**：
```
Acting as the [agent-name] agent, implement Phase N deliverables for [feature-name].

## Context
- Constitutional Constraints: [from Phase 0]
- Domain Rules: [from Phase 0]
- Discovery Summary: [from Step 1]

## Phase N Deliverables
[List from PLAN.md]

## Files to Modify
[List files with specific changes from PLAN.md]

## Implementation Requirements
1. Follow existing code patterns identified in discovery
2. Honor constitutional constraints (type safety, testing, etc.)
3. Follow project-specific rules (if applicable)
4. Write tests for new functionality
5. Include appropriate logging
6. Handle errors gracefully

## Quality Checklist
- [ ] Code follows existing patterns
- [ ] Type annotations present where applicable
- [ ] Tests written and passing
- [ ] No breaking changes to existing functionality
- [ ] Logging added for observability
- [ ] Error handling comprehensive

Implement all deliverables and report what was done.
```

---

## 第 3 步：自验证

**agent**：senior-software-engineer（同第 2 步）

**流程**：
1. agent 对照阶段检查清单验证实现
2. 运行 lint 检查（使用项目配置的 linter）
3. 运行与改动相关的测试
4. 确认构建成功

**验证命令**（根据你的项目调整）：

```bash
# Run linter
[your-linter-command]

# Run tests
[your-test-command]

# Build/compile
[your-build-command]
```

**自验证检查清单**：
- [ ] 所有交付物已实现
- [ ] lint 检查通过
- [ ] 测试通过
- [ ] 构建成功
- [ ] 现有测试没有回归
- [ ] 已遵守章程约束
- [ ] 已遵循领域规则

---

## 第 4 步：代码审查

**agent**：code-reviewer（自定义，自动调用）

**流程**：
1. 调用 code-reviewer agent 审查改动
2. 关注正确性、安全性和可维护性
3. 在继续之前先解决阻塞问题

**代码审查 agent 提示词**：
```
Acting as the code-reviewer agent, review the Phase N implementation for [feature-name].

## Files Changed
[List modified files]

## Changes Made
[Summary of implementation]

## Review Focus
- Correctness & tests
- Security & dependency hygiene
- Architectural boundaries
- Clarity over cleverness

## Constitutional Constraints
[From Phase 0]

Provide review using standard output format.
```

**审查结论**：
- **APPROVED**：通过，进入用户验证
- **APPROVED WITH SUGGESTIONS**：记录建议后继续
- **NEEDS REVISION**：修复问题后重新审查

---

## 第 5 步：用户验证关卡

**关键**：此步骤必须有用户参与。不要自动继续。

**流程**：
1. 展示阶段交付物检查清单
2. 展示实现的内容（改动的文件、新增的功能）
3. 展示 PLAN.md 中的验证标准
4. 展示代码审查结果
5. **停下来，等待用户决定**

**验证请求格式**：
```
## Phase N Validation Request

### Deliverables Completed
- [x] [Deliverable 1] - [implementation summary]
- [x] [Deliverable 2] - [implementation summary]
- ...

### Files Changed
| File | Change Type | Lines |
|------|-------------|-------|
| [file] | [add/modify] | [±N] |

### Tests
- [x] Unit tests: PASS
- [x] Integration tests: PASS
- [x] Build: SUCCESS

### Code Review
- Verdict: [APPROVED / APPROVED WITH SUGGESTIONS]
- Issues: [None / List]

### Validation Criteria (from PLAN.md)
- [ ] [Criterion 1]
- [ ] [Criterion 2]
- ...

---

**Please validate Phase N:**
- **PASS**: Phase complete, proceed to Phase N+1
- **CONDITIONAL PASS**: Note issues below, proceed with caution
- **FAIL**: Specify issues to fix before proceeding
```

**用户决定**：
- **PASS**：进入下一阶段
- **CONDITIONAL PASS**：记录问题，进入下一阶段
- **FAIL**：修复问题，重新执行第 2-5 步

---

## 第 6 步：文档更新

**流程**：
1. 将阶段状态更新到 `rpi/{feature-slug}/plan/PLAN.md`
2. 将验证结果更新到 `rpi/{feature-slug}/implement/IMPLEMENT.md`
3. 把每个阶段的验证结果追加到 IMPLEMENT.md

### 阶段状态跟踪

更新 PLAN.md 中的复选框：
```markdown
- [ ] Phase N: Not Started
- [~] Phase N: In Progress
- [x] Phase N: Validated (PASS)
- [!] Phase N: Conditional Pass (with notes)
- [-] Phase N: Failed Validation (needs rework)
```

### IMPLEMENT.md 模板

```markdown
# Implementation Record

**Feature**: [feature-slug]
**Started**: [Date]
**Status**: [IN_PROGRESS / COMPLETED]

---

## Phase 1: [Phase Name]

**Date**: [Date]
**Verdict**: [PASS / CONDITIONAL PASS / FAIL]

### Deliverables
- [x] [Deliverable 1]
- [x] [Deliverable 2]

### Files Changed
[List with line counts]

### Test Results
[Test output summary]

### Code Review
[Review verdict and notes]

### Notes
[Any additional notes]

---

## Phase 2: [Phase Name]
[Same structure as Phase 1...]

---

## Summary

**Phases Completed**: [N] of [N]
**Final Status**: [COMPLETED / IN_PROGRESS]
```

---

## 错误处理

### 实现失败

**如果实现失败**：
1. 记录具体的失败情况
2. 分析根本原因
3. 尝试其他方案（最多 2 次）
4. 如果仍然失败，停下来请求用户指导
5. 不要带着残缺的实现进入下一阶段

**消息**："Implementation failed: [error]. Attempted [N] approaches. User guidance needed."

### 测试失败

**如果测试失败**：
1. 分析失败原因（是代码 bug 还是测试 bug）
2. 修复问题
3. 重新运行测试
4. 如果持续失败，记录并询问用户
5. 不要在测试失败的情况下把阶段标记为完成

**消息**："Tests failing: [failures]. Fix attempted but unsuccessful. User review needed."

### 构建失败

**如果构建失败**：
1. 检查类型错误
2. 检查缺失的导入
3. 检查语法错误
4. 修复并重新构建
5. 如果持续失败，上报给用户

**消息**："Build failing: [error]. Unable to resolve automatically."

### agent 失败

**如果 agent 失败或超时**：
1. 用相同的输入重试一次
2. 如果仍然失败，在没有该 agent 贡献的情况下继续
3. 在验证请求中记录这一缺失

**消息**："Agent [name] failed. Proceeding without contribution."

---

## 完成报告

所有阶段成功完成后：

```markdown
## Implementation Complete

### Feature Summary
- **Feature**: [feature-name]
- **Phases Completed**: [N] of [N]

### Phases Executed
| Phase | Status | Notes |
|-------|--------|-------|
| Phase 1 | PASS | [summary] |
| Phase 2 | PASS | [summary] |
| ... | ... | ... |

### Files Modified
| File | Change Type | Lines |
|------|-------------|-------|
| [file] | [type] | [±N] |

### Tests Added
- [test files]

### Code Review Summary
- Blockers Fixed: [N]
- Suggestions Addressed: [N]

### Constitutional Compliance
- [ ] Type safety maintained
- [ ] Tests written
- [ ] Component isolation respected
- [ ] No breaking changes

### Artifacts Created
- `rpi/{feature-slug}/plan/PLAN.md` (updated with phase status)
- `rpi/{feature-slug}/implement/IMPLEMENT.md` (all phase validations)

### Next Steps
1. Create PR with changes
2. Request final human review
3. Deploy to staging
4. Verify in staging environment
5. Deploy to production

### PR Notes

**Title**: [{feature-slug}] [Brief description]

**Summary**:
[What was implemented]

**Changes**:
- [List key changes]

**Testing**:
- [How tested]

**Rollout**:
- [Deployment steps]

**Rollback**:
- [Rollback procedure if issues]
```

---

## 质量关卡

### 每阶段质量关卡

在把任何阶段标记为完成之前：

- [ ] 所有交付物已实现
- [ ] lint 检查通过
- [ ] 测试通过
- [ ] 构建成功
- [ ] 代码审查通过
- [ ] 已获得用户验证
- [ ] 文档已更新

### 最终质量关卡

在把实现标记为完成之前：

- [ ] 所有阶段已验证
- [ ] 没有失败的测试
- [ ] 完整构建成功
- [ ] 已验证符合项目章程
- [ ] 已遵循领域规则
- [ ] 已生成 PR 说明

---

## 说明

### 何时使用此命令

- 在 `/rpi:plan` 生成 PLAN.md 之后
- 当需要带验证关卡的分阶段实现时
- 对于需要结构化实现的功能

### 何时不要使用此命令

- Bug 修复（流程太重，直接修复即可）
- 非常简单的改动（少于 30 分钟的工作量）
- 探索性原型
- 仅涉及文档的改动

### 最佳实践

1. **先审阅 PLAN.md**：理解你要实现的内容
2. **信任代码探索**：让 Explore agent 为实现提供依据
3. **遵循现有模式**：让代码探索的结论指导实现
4. **不要跳过验证**：关卡的存在就是为了尽早发现问题
5. **边做边记录**：每个阶段结束后更新状态
6. **卡住就问**：问一句总比错误地继续下去要好

### RPI 工作流的一部分

第 4 步，共 4 步（Describe → Research → Plan → **Implement**）

---

## 命令示例

### 执行所有阶段

```bash
/rpi:implement "my-feature"
```

### 执行指定阶段

```bash
/rpi:implement "my-feature" --phase 3
```

### 仅验证（不实现）

```bash
/rpi:implement "my-feature" --phase 2 --validate-only
```

---

## 完成后的动作

**重要**：完成实现（所有阶段或取得重大进展）后，务必提示用户压缩会话：

> **上下文管理**：这个实现工作流消耗了大量上下文。为了保留进度并腾出空间，请运行：
>
> ```
> /compact
> ```
>
> 它会总结会话并保留实现状态，同时降低后续工作的 token 消耗。

**何时提示压缩**：
- 所有阶段完成后
- 每个主要阶段完成后（如果是跨会话的实现）
- 实现过程中上下文即将耗尽时
