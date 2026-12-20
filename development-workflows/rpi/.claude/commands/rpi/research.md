---
description: 调研并分析功能的可行性——GO/NO-GO 决策关卡
argument-hint: "<feature-slug>"
---

## 用户输入

```text
$ARGUMENTS
```

你**必须**解析用户输入，提取 feature slug（即 `rpi/` 下的文件夹名）。

**预期输入格式**：`rpi/{feature-slug}/REQUEST.md`

## 用途

此命令在规划阶段开始**之前**，对功能需求进行全面调研和分析。它充当关键的 GO/NO-GO 关卡，决定一个功能构想是否应该进入详细规划。

**关键目标**：
- 评估产品市场契合度和用户价值
- 评估技术可行性和复杂度
- 识别风险和潜在阻塞点
- 确定正确的路线（自建、购买、合作还是放弃）
- 给出附带明确理由的 go/no-go 建议

**前置条件**：
- `rpi/{feature-slug}/` 下存在功能文件夹
- `rpi/{feature-slug}/REQUEST.md` 处存在功能需求文件

**输出位置**：`rpi/{feature-slug}/research/RESEARCH.md`

**这是 RPI 工作流的第 2 步**（在第 1 步完成功能初步描述之后）。

## 流程概览

1. **加载上下文**：读取 `rpi/{feature-slug}/` 中的功能描述和项目章程（如存在）
2. **解析功能需求**：使用 requirement-parser agent 提取结构化需求
3. **执行多阶段调研**：
   - 阶段 1：解析功能需求（requirement-parser agent）
   - 阶段 2：结合章程对齐的产品分析（product-manager agent）
   - 阶段 2.5：技术探索（Explore agent）——**关键：深入探索代码**
   - 阶段 3：技术可行性（senior-software-engineer agent）
   - 阶段 4：战略评估（technical-cto-advisor agent）
   - 阶段 5：生成调研报告（documentation-analyst-writer agent）
4. **综合建议**：把所有分析整合成清晰的 go/no-go 建议
5. **验证输出**：对照质量关卡检查
6. **报告完成**：提供建议、后续步骤和报告位置

## 阶段

### 阶段 0：加载上下文

**前置条件**：已提供 feature slug，且 `rpi/{feature-slug}/REQUEST.md` 存在

**流程**：
1. **阅读功能描述**：
   - 阅读 `rpi/{feature-slug}/REQUEST.md`（必需）
   - 从 REQUEST.md 提取功能需求和目标

2. **检查项目章程**（可选）：
   - 在仓库中查找章程或原则类文档
   - 常见位置：`constitution.md`、`PRINCIPLES.md`、`.project/constitution.md`
   - 如果找到，提取核心原则、约束和目标

3. **创建调研上下文**：
   - 综合成一份简洁的摘要供 agent 使用
   - 识别关键的对齐标准

**输出**：
- 功能描述摘要
- 章程原则（如找到）
- 用于评估的对齐标准

**验证**：
- [ ] `rpi/{feature-slug}/` 下存在功能文件夹
- [ ] 已提取功能描述
- [ ] 已检查并加载章程（如存在）

---

### 阶段 1：解析功能需求

**前置条件**：阶段 0 已完成

**agent**：requirement-parser（规划领域）

**流程**：
1. **启动 requirement-parser agent**，并提供功能描述
2. **agent 提取**：
   - 功能名称和类型
   - 目标组件
   - 目标与目的
   - 功能性需求和非功能性需求
   - 约束和假设
   - 复杂度估算
   - 澄清性问题（如有）

3. **审阅解析结果**：
   - 如果存在澄清性问题，**先停下来询问用户**再继续

**输出**：
- 结构化需求文档
- 功能元数据（名称、类型、组件、复杂度）
- 澄清性问题（如有）

---

### 阶段 2：结合章程对齐的产品分析

**前置条件**：阶段 1 已完成，需求已明确

**agent**：product-manager

**流程**：
1. **启动 product-manager agent**，并提供：
   - 阶段 1 解析出的需求
   - 阶段 0 得到的章程上下文

2. **agent 分析**：
   - **用户价值**：谁受益？影响有多大？
   - **市场契合度**：它是否符合市场需求？
   - **产品愿景**：它是否符合我们的产品战略？
   - **章程对齐**：它是否符合项目原则？
   - **约束检查**：它是否违反任何章程约束？

3. **agent 给出**：
   - 产品可行性评分（High/Medium/Low）
   - 用户价值评估
   - 战略对齐评估
   - 优先级建议
   - 产品层面的顾虑或危险信号

**输出**：
- 产品可行性评估
- 用户价值分析
- 战略对齐评分
- 章程对齐摘要（如适用）

---

### 阶段 2.5：技术探索（代码探索）

**前置条件**：阶段 1-2 已完成，产品可行性已确立

**agent**：Explore（通过 Task 工具，指定 subagent_type="Explore"）

**目的**：**关键阶段**——在做出技术可行性评估之前，深入分析现有代码库。

**流程**：
1. **启动 Explore agent**，并提供目标组件
2. **agent 调查**：
   - **现有实现**：类似功能已经有哪些代码？
   - **集成点**：这个功能会触及哪些系统/模块？
   - **当前架构**：当前系统是如何构造的？
   - **数据模型**：存在哪些数据库 schema 或数据结构？
   - **依赖**：已经集成了哪些库和服务？
   - **现有模式**：使用了哪些编码模式和约定？

3. **agent 给出**：
   - **现状摘要**：如今已有什么
   - **集成分析**：提议的功能适合放在哪里
   - **代码冲突**：什么会被破坏或产生冲突
   - **复用机会**：什么可以复用，什么需要重写
   - **技术约束**：来自现有代码的真实约束

**输出**：
- 现有实现摘要
- 集成点映射
- 已识别的代码冲突
- 已识别的可复用组件
- 来自代码的技术约束

**关键**：此阶段确保阶段 3 基于**真实的代码情况**，而不是假设。

---

### 阶段 3：技术可行性评估

**前置条件**：阶段 1-2.5 已完成，代码已探索

**agent**：senior-software-engineer

**流程**：
1. **启动 senior-software-engineer agent**，并提供：
   - 阶段 1 解析出的需求
   - 阶段 2 的产品上下文
   - **阶段 2.5 的技术探索结果**

2. **agent 分析**（以阶段 2.5 的探索发现为依据）：
   - **技术方案**：有哪些实现选项？
   - **复杂度**：构建它有多难？
   - **依赖**：需要哪些系统/服务？
   - **技术债**：它会增加还是减少技术债？
   - **风险**：有哪些技术风险？

3. **agent 给出**：
   - 技术可行性评分（High/Medium/Low）
   - 推荐方案（含备选方案）
   - 复杂度估算（Simple/Medium/Complex）
   - 技术风险与缓解措施

**输出**：
- 技术可行性评分
- 推荐的实现方案
- 复杂度与 effort 估算
- 技术风险与缓解措施

---

### 阶段 4：战略评估

**前置条件**：阶段 1-3 已完成

**agent**：technical-cto-advisor

**流程**：
1. **启动 technical-cto-advisor agent**，并提供之前所有阶段的输出

2. **agent 综合**：
   - **总体评估**：结合产品和技术两个视角
   - **战略对齐**：它是否符合工程原则和项目章程？
   - **风险与回报**：其价值是否值得这些投入和风险？
   - **备选选项**：自建、购买、合作、推迟还是放弃？

3. **agent 给出**：
   - **Go/No-Go 建议**：附置信度的明确决定
   - **理由**：详细的论证
   - **推荐方案**：如果"go"，最佳的前进路径是什么？
   - **条件**：继续推进有哪些前提？
   - **风险**：如果继续推进，有哪些关键风险

**输出**：
- Go/No-Go 建议
- 战略理由
- 推荐方案
- 风险摘要

---

### 阶段 5：生成调研报告

**前置条件**：阶段 1-4 已完成

**agent**：documentation-analyst-writer（通过 Task 工具）

**流程**：
1. **启动 documentation-analyst-writer agent**，并提供所有阶段的输出

2. **agent 生成报告**，包含以下章节：
   - **执行摘要**：一段话概述并附建议
   - **功能概览**：名称、类型、组件、目标
   - **需求摘要**：关键的功能性和非功能性需求
   - **产品分析**：用户价值、市场契合度、战略对齐
   - **技术探索**：现状、集成点、来自代码的约束
   - **技术分析**：可行性、方案、复杂度、风险
   - **战略建议**：go/no-go 及详细理由
   - **后续步骤**：根据建议该做什么

3. **agent 创建 markdown 文件**：`rpi/{feature-slug}/research/RESEARCH.md`

**输出**：
- 完整的调研报告保存到 `rpi/{feature-slug}/research/RESEARCH.md`

---

## 子代理委派

此命令编排 6 个专职 agent：

| 阶段 | Agent | 类型 | 位置 |
|-------|-------|------|----------|
| 阶段 1 | requirement-parser | 自定义 | .claude/agents/requirement-parser.md |
| 阶段 2 | product-manager | 自定义 | .claude/agents/product-manager.md |
| 阶段 2.5 | Explore | 内置 | Task 工具，subagent_type="Explore" |
| 阶段 3 | senior-software-engineer | 自定义 | .claude/agents/senior-software-engineer.md |
| 阶段 4 | technical-cto-advisor | 自定义 | .claude/agents/technical-cto-advisor.md |
| 阶段 5 | documentation-analyst-writer | 内置 | Task 工具，subagent_type="documentation-analyst-writer" |

---

## 完成报告

成功完成后报告以下内容：

### 调研建议

**决定**：[GO | NO-GO | CONDITIONAL GO | DEFER]

**置信度**：[High | Medium | Low]

**理由**（1-2 句话）：
[给出建议的关键原因]

---

### 调研摘要

**功能**：{feature-name}
**类型**：{feature-type}
**组件**：{target-component}
**复杂度**：{Simple | Medium | Complex}

**评分**：
- 产品可行性：[High/Medium/Low]
- 技术可行性：[High/Medium/Low]
- 总体评估：[High/Medium/Low]

**关键风险**：
1. {risk-1}
2. {risk-2}
3. {risk-3}

---

### 报告位置

**完整调研报告**：`rpi/{feature-slug}/research/RESEARCH.md`

---

### 后续步骤

根据 **[GO/NO-GO]** 建议：

**如果是 GO**：
1. 审阅调研报告：`rpi/{feature-slug}/research/RESEARCH.md`
2. 进入规划：`/rpi:plan "{feature-slug}"`

**如果是 CONDITIONAL GO**：
1. 审阅报告中的条件
2. 在继续之前先满足这些条件
3. 如有需要重新运行调研

**如果是 DEFER**：
1. 审阅报告中的时间线建议
2. 时机合适时再重新考虑

**如果是 NO-GO**：
1. 审阅报告中的理由
2. 考虑提到的替代方案
3. 归档以备将来参考

---

## 错误处理

**如果 REQUEST.md 不存在**：
- 动作：停止并告知用户
- 消息："Feature request file `rpi/{feature-slug}/REQUEST.md` not found. Create the feature folder and REQUEST.md first (Step 1: Describe in Plan Mode)."

**如果功能描述过于模糊**：
- 动作：requirement-parser 会提出澄清性问题
- 消息："Need more information. Please answer:"
- 后续：等待回答后再继续

**如果 agent 失败或超时**：
- 动作：重试一次
- 后续：如果重试失败，询问用户是否在不完整的调研结果下继续

---

## 说明

- **何时使用**：在第 1 步（Describe）创建功能文件夹之后
- **关键关卡**：避免在不可行的功能上浪费 effort
- **RPI 工作流的一部分**：第 2 步，共 4 步（Describe → Research → Plan → Implement）

---

## 完成后的动作

**重要**：完成调研工作流后，务必提示用户压缩会话：

> **上下文管理**：这个调研工作流消耗了大量上下文。为了给后续步骤腾出空间，请运行：
>
> ```
> /compact
> ```
>
> 它会总结会话并保留重要发现，同时降低后续命令的 token 消耗。
