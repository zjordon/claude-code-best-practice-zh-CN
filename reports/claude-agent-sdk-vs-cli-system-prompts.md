# Claude Agent SDK 与 Claude CLI：系统提示词与输出一致性

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

![SDK 与 CLI 系统提示词示意图](assets/sdk-vs-cli-diagram.svg)

---

## 摘要

通过 **Claude Agent SDK** 和 **Claude CLI（Claude Code）**发送同一条消息（比如“挪威的首都是哪里？”）时，随消息一起发送的系统提示词有着根本的不同。CLI 采用**模块化的系统提示词架构**（约 269 个基础 token，额外的上下文按功能条件加载），而 SDK 默认只使用极简的提示词。**两者不保证产生相同的输出**，即使配置完全一致——因为缺少 seed 参数，且 Claude 的架构本身存在非确定性。

---

## 1. 系统提示词对比

### Claude CLI（Claude Code）

Claude CLI 采用**模块化的系统提示词架构**，基础提示词约 269 个 token，额外的上下文按条件加载：

| 组件 | 描述 | 加载时机 |
|-----------|-------------|---------|
| **基础系统提示词** | 核心指令与行为 | 总是（约 269 个 token） |
| **工具说明** | 18+ 个内置工具（Write、Read、Edit、Bash、TodoWrite 等） | 总是 |
| **编码规范** | 代码风格、格式化规则、安全实践 | 总是 |
| **安全规则** | 拒答规则、注入防御、危害防范 | 总是 |
| **回复风格** | 语气、详略程度、解释深度、emoji 使用 | 总是 |
| **环境上下文** | 工作目录、git 状态、平台信息 | 总是 |
| **项目上下文** | CLAUDE.md 内容、设置、钩子配置 | 条件加载 |
| **子代理提示词** | 计划模式、Explore agent、Task agent | 条件加载 |
| **安全审查** | 扩展的安全指令（约 2,610 个 token） | 条件加载 |

**关键特征：**
- **模块化架构**，110+ 段系统提示词字符串按条件加载
- 基础提示词很小（约 269 个 token），总量随启用的功能而变化
- 包含大量安全与注入防御层
- 自动加载工作目录中的 CLAUDE.md 文件
- 交互模式下上下文跨轮持久

### Claude Agent SDK

Agent SDK 默认使用**极简的系统提示词**，只包含：

| 组件 | 描述 | token 开销 |
|-----------|-------------|--------------|
| **必要的工具说明** | 只有显式提供的工具 | 极小 |
| **基础安全** | 极简的安全指令 | 极小 |

**关键特征：**
- 默认没有编码规范或风格偏好
- 不显式配置就没有项目上下文
- 没有详尽的工具描述
- 需要显式配置才能对齐 CLI 的行为

---

## 2. 每种接口发送了什么

### 示例：“挪威的首都是哪里？”

#### 通过 Claude CLI

```
System Prompt: [modular, ~269+ base tokens]
├── Base system prompt (~269 tokens)
├── Tool instructions (Write, Read, Edit, Bash, Grep, Glob, etc.)
├── Git safety protocols
├── Code reference guidelines
├── Professional objectivity instructions
├── Security and injection defense rules
├── Environment context (OS, directory, date)
├── CLAUDE.md content (if present) [conditional]
├── MCP tool descriptions (if configured) [conditional]
├── Plan/Explore mode prompts [conditional]
└── Session/conversation context

User Message: "What is the capital of Norway?"
```

#### 通过 Claude Agent SDK（默认）

```
System Prompt: [minimal]
├── Essential tool instructions (if any tools provided)
└── Basic operational context

User Message: "What is the capital of Norway?"
```

#### 通过 Agent SDK（使用 `claude_code` 预设）

```typescript
const response = await query({
  prompt: "What is the capital of Norway?",
  options: {
    systemPrompt: {
      type: "preset",
      preset: "claude_code"
    }
  }
});
```

```
System Prompt: [modular, matches CLI]
├── Full Claude Code system prompt
├── Tool instructions
├── Coding guidelines
└── Safety rules

// NOTE: Still does NOT include CLAUDE.md unless settingSources is configured
```

---

## 3. 定制方法

### Claude CLI 的定制

| 方法 | 命令 | 效果 |
|--------|---------|--------|
| **追加到提示词** | `claude -p "..." --append-system-prompt "..."` | 在保留默认内容的同时追加指令 |
| **替换提示词** | `claude -p "..." --system-prompt "..."` | 完全替换系统提示词 |
| **项目上下文** | CLAUDE.md 文件 | 自动加载，持续生效 |
| **输出风格** | `/output-style [name]` | 应用预定义的回复风格 |

### Agent SDK 的定制

| 方法 | 配置 | 效果 |
|--------|---------------|--------|
| **自定义提示词** | `systemPrompt: "..."` | 完全替换默认值（会失去工具） |
| **预设 + 追加** | `systemPrompt: { type: "preset", preset: "claude_code", append: "..." }` | 保留 CLI 功能 + 自定义指令 |
| **加载 CLAUDE.md** | `settingSources: ["project"]` | 加载项目级指令 |
| **输出风格** | `settingSources: ["user"]` 或 `settingSources: ["project"]` | 加载已保存的输出风格 |

### 配置对比表

| 特性 | CLI 默认 | SDK 默认 | SDK 使用预设 |
|---------|-------------|-------------|-----------------|
| 工具说明 | ✅ 完整 | ❌ 极简 | ✅ 完整 |
| 编码规范 | ✅ 有 | ❌ 无 | ✅ 有 |
| 安全规则 | ✅ 有 | ❌ 仅基础 | ✅ 有 |
| CLAUDE.md 自动加载 | ✅ 有 | ❌ 无 | ❌ 无* |
| 项目上下文 | ✅ 自动 | ❌ 无 | ❌ 无* |

*需要显式配置 `settingSources: ["project"]`

---

## 4. 输出一致性保证

### 关键发现：不保证确定性

**Claude Messages API 不提供用于复现的 seed 参数。**这是架构层面的根本限制。

### 阻止输出完全相同的因素

| 因素 | 描述 | 可控吗？ |
|--------|-------------|---------------|
| **系统提示词不同** | CLI 与 SDK 的默认值不同 | ✅ 可以（通过配置） |
| **浮点运算** | 并行硬件的固有差异 | ❌ 不可控 |
| **MoE 路由** | 专家混合（Mixture-of-Experts）架构的变化 | ❌ 不可控 |
| **批处理 / 调度** | 云基础设施的差异 | ❌ 不可控 |
| **数值精度** | 推理引擎的差异 | ❌ 不可控 |
| **模型快照** | 版本更新 / 变更 | ❌ 不可控 |

### temperature 与采样

即使设置 `temperature=0.0`（贪心解码）：
- 也**不能保证**完全确定
- 基础设施因素仍可能造成细微差异
- 已知 bug：[Claude CLI 对相同输入产生非确定性输出](https://github.com/anthropics/claude-code/issues/3370)

---

## 5. 如何实现最大程度的一致性

要让 SDK 与 CLI 的输出**尽可能**一致：

### Agent SDK 配置

```typescript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// Option 1: Use claude_code preset
const response = await client.messages.create({
  model: "claude-sonnet-4-20250514",
  max_tokens: 1024,
  // Match CLI system prompt as closely as possible
  system: "Your exact system prompt matching CLI",
  messages: [
    { role: "user", content: "What is the capital of Norway?" }
  ],
  // Use greedy decoding for maximum consistency
  temperature: 0
});

// Option 2: With Agent SDK query function
import { query } from "@anthropic-ai/agent-sdk";

for await (const message of query({
  prompt: "What is the capital of Norway?",
  options: {
    systemPrompt: {
      type: "preset",
      preset: "claude_code"
    },
    temperature: 0,
    model: "claude-sonnet-4-20250514",
    // Load project context like CLI does
    settingSources: ["project"]
  }
})) {
  // Process response
}
```

### CLI 配置

```bash
# Match the SDK configuration as closely as possible
claude -p "What is the capital of Norway?" \
  --model claude-sonnet-4-20250514 \
  --temperature 0
```

### 仍然无法保证

即使配置完全匹配：
- 同一配置多次运行，输出可能不同
- SDK 与 CLI 之间输出可能不同
- 不存在能强制复现的 seed 参数

---

## 6. 实际影响

### 什么时候用哪种接口

| 使用场景 | 推荐接口 | 原因 |
|----------|----------------------|--------|
| 交互式开发 | Claude CLI | 完整工具集、项目上下文 |
| 编程式集成 | Agent SDK | 细粒度控制、便于嵌入 |
| 一致的 API 响应 | Agent SDK + 自定义提示词 | 对系统提示词控制更多 |
| 批处理 | Agent SDK | 更适合自动化流水线 |
| 一次性任务 | Claude CLI | 上手更快、立即有上下文 |

### 设计建议

1. **不要依赖逐位完全一致的复现**
   - 构建对细微输出差异健壮的应用
   - 使用结构化输出和验证

2. **对于需要一致性的生产流水线：**
   - 尽可能缓存结果
   - 使用带 JSON schema 验证的结构化输出
   - 与确定性逻辑和验证结合使用
   - 考虑多次生成并取共识

3. **在 SDK 中对齐 CLI 行为：**
   ```typescript
   systemPrompt: {
     type: "preset",
     preset: "claude_code",
     append: "Your additional instructions"
   },
   settingSources: ["project", "user"]
   ```

---

## 7. 系统提示词的 token 开销

| 配置 | 架构 | 说明 |
|---------------|-------------|-------|
| SDK（极简） | 极简默认 | 只有必要的工具说明 |
| SDK（claude_code 预设） | 模块化（约 269+ 基础） | 与 CLI 一致，随功能变化 |
| CLI（默认） | 模块化（约 269+ 基础） | 额外上下文按条件加载 |
| CLI（带 MCP 工具） | 模块化 + MCP | MCP 工具描述会显著增加 token |

**注意：**Claude Code 采用包含 110+ 段系统提示词字符串的模块化架构。基础提示词约 269 个 token，各个组件的大小视启用的功能而定，从 18 到 2,610 个 token 不等。

**这意味着：**SDK 的极简默认值给你的实际任务留出了更多上下文，但代价是失去 Claude Code 的完整能力。

---

## 8. 汇总表

| 维度 | Claude CLI | Agent SDK（默认） | Agent SDK（预设） |
|--------|------------|--------------------|--------------------|
| **系统提示词** | 模块化（约 269+ 基础） | 极简 | 模块化（与 CLI 一致） |
| **包含的工具** | 18+ 个内置 | 仅当显式提供 | 18+ 个内置 |
| **CLAUDE.md 自动加载** | 是 | 否 | 否（需要配置） |
| **编码规范** | 有 | 无 | 有 |
| **安全规则** | 完整 | 基础 | 完整 |
| **temperature 控制** | 有 | 有 | 有 |
| **确定性保证** | 无 | 无 | 无 |
| **输出能否完全相同？** | 不适用 | 不能（与 CLI 相比） | 更接近，但仍不能 |

---

## 9. 结论

**问：在 SDK 与 CLI 中，同一条消息伴随的系统提示词分别是什么？**

CLI 采用**模块化的系统提示词架构**，基础提示词约 269 个 token，外加 110+ 个按条件加载的组件（工具说明、编码规范、安全规则、项目上下文）。SDK 默认**极简**，只有必要的工具说明，不过可以通过 `claude_code` 预设配置成与 CLI 一致的行为。

**问：能保证输出完全相同吗？**

**不能。**即使系统提示词相同、输入相同、`temperature=0`，也不能保证输出完全相同，原因在于：
- Claude 的 API 没有 seed 参数
- 浮点运算的差异
- 基础设施层面的非确定性
- 模型架构（Mixture-of-Experts）的路由变化

**建议：**设计系统时对输出差异保持健壮，而不要依赖确定性行为。对一致性要求高的应用，使用结构化输出、缓存和验证层。

---

## 来源

- [修改系统提示词 - Agent SDK](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/sdk#modifying-system-prompts)
- [Claude Code CLI 参考](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/cli)
- [Claude Code 无头模式](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/headless)
- [Claude Code 最佳实践 - Anthropic Engineering](https://www.anthropic.com/engineering/claude-code-best-practices)
- [Claude Messages API 参考](https://docs.anthropic.com/en/api/messages)
- [GitHub Issue #3370：非确定性输出](https://github.com/anthropics/claude-code/issues/3370)
- [Claude Code 系统提示词仓库](https://github.com/Piebald-AI/claude-code-system-prompts)——对模块化提示词架构的分析
- [为什么 LLM 几乎不可能有完全确定的输出](https://unstract.com/blog/understanding-why-deterministic-output-from-llms-is-nearly-impossible/)

---

*本报告由 Claude Code 使用 Opus 4.5 模型于 2026 年 2 月 3 日生成。*
