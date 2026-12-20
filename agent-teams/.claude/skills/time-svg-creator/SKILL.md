---
name: time-svg-creator
description: 创建显示迪拜当前时间的 SVG 时间卡片。将 SVG 写入 agent-teams/output/dubai-time.svg，并更新 agent-teams/output/output.md。
allowed-tools: Write, Read
---

# 时间 SVG 创建器技能

为阿联酋迪拜创建可视化的 SVG 时间卡片，并写入输出文件。

## 任务

你将从调用上下文中收到三个字段：`time`、`timezone` 和 `formatted`。创建一张 SVG 时间卡片，并写入 SVG 和一份 Markdown 摘要。

## 指令

1. **创建 SVG** —— 使用 [reference.md](reference.md) 中的 SVG 模板，将占位符替换为实际值
2. **写入 SVG 文件** —— 写入 `agent-teams/output/dubai-time.svg`
3. **写入摘要** —— 使用 [reference.md](reference.md) 中的 Markdown 模板写入 `agent-teams/output/output.md`

## 规则

- 使用所提供的精确时间值 —— 绝不重新获取或重新计算
- SVG 必须自包含且有效
- 两个输出文件都放在 `agent-teams/output/` 目录下

## 附加资源

- SVG 模板、输出模板和设计规格见 [reference.md](reference.md)
- 输入/输出示例对见 [examples.md](examples.md)
