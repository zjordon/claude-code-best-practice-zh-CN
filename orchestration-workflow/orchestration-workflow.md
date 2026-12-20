# 编排工作流

本文描述 **Command → Agent（带技能）→ Skill** 编排工作流，通过一个天气数据获取与 SVG 渲染系统来演示。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 系统概览

天气系统在同一个编排工作流中展示了两种不同的技能模式：
- **Agent Skills**（预加载）：`weather-fetcher` 在启动时作为领域知识注入 `weather-agent`
- **Skills**（独立）：`weather-svg-creator` 由命令通过 Skill 工具直接调用

这展示了 **Command → Agent → Skill** 架构模式，其中：
- 命令负责编排工作流并处理用户交互
- agent 用预加载的技能获取数据
- 技能独立创建可视化输出

## 组件概览

| 组件 | 角色 | 示例 |
|-----------|------|---------|
| **Command** | 入口点，负责与用户交互 | [`/weather-orchestrator`](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.claude/commands/weather-orchestrator.md) |
| **Agent** | 用预加载的技能（agent 技能）获取数据 | [`weather-agent`](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.claude/agents/weather-agent.md) 配合 [`weather-fetcher`](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.claude/skills/weather-fetcher/SKILL.md) |
| **Skill** | 独立创建输出（技能） | [`weather-svg-creator`](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.claude/skills/weather-svg-creator/SKILL.md) |

## 流程图

```
╔══════════════════════════════════════════════════════════════════╗
║              ORCHESTRATION WORKFLOW                              ║
║           Command  →  Agent  →  Skill                            ║
╚══════════════════════════════════════════════════════════════════╝

                         ┌───────────────────┐
                         │  User Interaction │
                         └─────────┬─────────┘
                                   │
                                   ▼
         ┌─────────────────────────────────────────────────────┐
         │  /weather-orchestrator — Command (Entry Point)      │
         └─────────────────────────┬───────────────────────────┘
                                   │
                              Step 1
                                   │
                                   ▼
                      ┌────────────────────────┐
                      │  AskUser — C° or F°?   │
                      └────────────┬───────────┘
                                   │
                         Step 2 — Agent tool
                                   │
                                   ▼
         ┌─────────────────────────────────────────────────────┐
         │  weather-agent — Agent ● skill: weather-fetcher     │
         └─────────────────────────┬───────────────────────────┘
                                   │
                          Returns: temp + unit
                                   │
                         Step 3 — Skill tool
                                   │
                                   ▼
         ┌─────────────────────────────────────────────────────┐
         │  weather-svg-creator — Skill ● SVG card + output    │
         └─────────────────────────┬───────────────────────────┘
                                   │
                          ┌────────┴────────┐
                          │                 │
                          ▼                 ▼
                   ┌────────────┐    ┌────────────┐
                   │weather.svg │    │ output.md  │
                   └────────────┘    └────────────┘
```

## 组件细节

### 1. Command

#### `/weather-orchestrator`（Command）
- **位置**：`.claude/commands/weather-orchestrator.md`
- **用途**：入口点——编排工作流并处理用户交互
- **动作**：
  1. 询问用户偏好的温度单位（摄氏 / 华氏）
  2. 通过 Agent 工具调用 weather-agent
  3. 通过 Skill 工具调用 weather-svg-creator
- **模型**：haiku

### 2. 预加载技能的 Agent（Agent Skill）

#### `weather-agent`（Agent）
- **位置**：`.claude/agents/weather-agent.md`
- **用途**：用预加载的技能获取天气数据
- **技能**：`weather-fetcher`（作为领域知识预加载）
- **可用工具**：Read、Skill
- **模型**：sonnet
- **颜色**：green
- **记忆**：project

该 agent 在启动时就把 `weather-fetcher` 预加载进上下文。它按照技能的指令获取温度，并把值返回给命令。

### 3. Skill

#### `weather-svg-creator`（Skill）
- **位置**：`.claude/skills/weather-svg-creator/SKILL.md`
- **用途**：创建可视化的 SVG 天气卡片并写入输出文件
- **调用方式**：由命令通过 Skill 工具调用（不预加载进任何 agent）
- **输出**：
  - `orchestration-workflow/weather.svg`——SVG 天气卡片
  - `orchestration-workflow/output.md`——天气摘要

### 4. 预加载的技能

#### `weather-fetcher`（Skill）
- **位置**：`.claude/skills/weather-fetcher/SKILL.md`
- **用途**：获取实时温度数据的指令
- **数据源**：Open-Meteo API（阿联酋迪拜）
- **输出**：温度值和单位（摄氏或华氏）
- **注意**：这是一个 agent 技能——预加载进 `weather-agent`，不会被直接调用

## 执行流程

1. **用户调用**：用户运行 `/weather-orchestrator` 命令
2. **用户提问**：命令询问用户偏好的温度单位（摄氏 / 华氏）
3. **Agent 调用**：命令通过 Agent 工具调用 `weather-agent`
4. **技能执行**（在 agent 上下文内）：
   - agent 按照 `weather-fetcher` 技能的指令从 Open-Meteo 获取温度
   - agent 把温度值和单位返回给命令
5. **SVG 创建**：命令通过 Skill 工具调用 `weather-svg-creator`
   - 技能在 `orchestration-workflow/weather.svg` 创建 SVG 天气卡片
   - 技能把摘要写入 `orchestration-workflow/output.md`
6. **结果展示**：向用户展示摘要，包括：
   - 用户请求的温度单位
   - 获取到的温度
   - SVG 卡片位置
   - 输出文件位置

## 执行示例

```
Input: /weather-orchestrator
├─ Step 1: Asks: Celsius or Fahrenheit?
│  └─ User: Celsius
├─ Step 2: Agent tool → weather-agent
│  ├─ Preloaded Skill:
│  │  └─ weather-fetcher (domain knowledge)
│  ├─ Fetches from Open-Meteo → 26°C
│  └─ Returns: temperature=26, unit=Celsius
├─ Step 3: Skill tool → /weather-svg-creator
│  ├─ Creates: orchestration-workflow/weather.svg
│  └─ Writes: orchestration-workflow/output.md
└─ Output:
   ├─ Unit: Celsius
   ├─ Temperature: 26°C
   ├─ SVG: orchestration-workflow/weather.svg
   └─ Summary: orchestration-workflow/output.md
```

## 关键设计原则

1. **两种技能模式**：同时展示 agent 技能（预加载）和技能（直接调用）
2. **命令作为编排器**：命令负责与用户交互并协调工作流
3. **用 agent 获取数据**：agent 用预加载的技能获取数据，然后返回
4. **用技能产出输出**：SVG 创建者独立运行，从命令上下文接收数据
5. **清晰的分离**：获取（agent）→ 渲染（技能）——每个组件只有单一职责

## 架构模式

### Agent Skill（预加载）

```yaml
# In agent definition (.claude/agents/weather-agent.md)
---
name: weather-agent
skills:
  - weather-fetcher    # Preloaded into agent context at startup
---
```

- **技能是预加载的**：完整的技能内容在启动时注入 agent 的上下文
- **agent 使用技能知识**：agent 按照预加载技能的指令行事
- **没有动态调用**：技能是参考资料，不会被单独调用

### Skill（直接调用）

```yaml
# In skill definition (.claude/skills/weather-svg-creator/SKILL.md)
---
name: weather-svg-creator
description: Creates an SVG weather card...
---
```

- **通过 Skill 工具调用**：命令调用 `Skill(skill: "weather-svg-creator")`
- **独立执行**：在命令的上下文中运行，不在 agent 内部
- **从上下文接收数据**：使用会话中已有的温度数据
