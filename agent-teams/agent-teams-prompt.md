创建一个 agent 团队，构建一个时间编排工作流，把
迪拜当前时间展示为可视化的 SVG 卡片。该工作流遵循
命令 → agent → 技能的架构模式：

- 命令负责编排流程并处理用户交互
- agent 使用预加载的技能获取迪拜的实时当前时间
- 技能根据获取到的数据创建可视化的 SVG 时间卡片

**重要**：所有文件都必须创建在 `agent-teams/.claude/` 内 ——
而不是仓库根目录的 `.claude/` 目录。这样可以保证 agent 团队的
输出自包含，并可通过 `cd agent-teams && claude` 直接运行。
不要引用或复制现有的天气工作流 —— 一切都要从零开始构建。

分配以下队友：

1. **命令架构师** —— 设计并实现 `/time-orchestrator`
   命令，位于 `agent-teams/.claude/commands/time-orchestrator.md`。该命令应：
   - 通过 Agent 工具（而不是 bash）调用 time-agent，获取
     阿联酋迪拜的当前时间（Asia/Dubai 时区，UTC+4）
   - 通过 Skill 工具调用 time-svg-creator 技能，渲染
     基于所获取时间数据的 SVG 卡片
   - 在 frontmatter 中使用 model: haiku
   - 包含关键要求：顺序执行的流程、正确的工具用法
     （agent 用 Agent 工具，技能用 Skill 工具），以及输出摘要
   通过共享任务列表与其他队友协调，就组件之间传递的
   数据契约（{time, timezone, formatted}）达成一致。

2. **agent 工程师** —— 设计并实现 `time-agent`，位于
   `agent-teams/.claude/agents/time-agent.md`，以及其预加载的 `time-fetcher`
   技能，位于 `agent-teams/.claude/skills/time-fetcher/SKILL.md`。该 agent 应：
   - 使用 Bash 获取迪拜（Asia/Dubai，UTC+4）的当前时间，
     命令为 `TZ='Asia/Dubai' date '+%Y-%m-%d %H:%M:%S %Z'`
   - 将时间值、时区名称和格式化字符串返回给命令
   - frontmatter 使用：tools (Bash)、model: haiku、color: blue、maxTurns: 3
   - 通过 `skills:` 字段预加载 time-fetcher 技能
   time-fetcher 技能（`agent-teams/.claude/skills/time-fetcher/SKILL.md`）
   应包含获取迪拜时间的 bash 命令、预期输出格式，
   并设置 user-invocable: false，因为它是仅限 agent 使用的领域知识。
   将商定的数据契约发布到共享任务列表，以便命令架构师
   和技能设计师在接口上达成一致。

3. **技能设计师** —— 设计并实现 `time-svg-creator`
   技能，位于 `agent-teams/.claude/skills/time-svg-creator/SKILL.md`，并附带支持
   文件 `reference.md`（SVG 模板 + 输出模板）和 `examples.md`
   （输入/输出示例对）。该技能应：
   - 从调用上下文接收时间值、时区和格式化字符串
   - 为迪拜创建自包含的 SVG 时间卡片，展示当前时间
   - 将 SVG 写入 `agent-teams/output/dubai-time.svg`
   - 将 Markdown 摘要写入 `agent-teams/output/output.md`
   - 使用所提供的精确时间 —— 绝不重新获取
   - 模板放在 reference.md 中（带占位符的 SVG 标记、Markdown
     输出模板），示例对放在 examples.md 中
   同时创建 `agent-teams/output/` 目录用于存放输出文件。

三个队友都应在共享任务列表中创建任务，
以协调数据契约：agent 返回 {time, timezone, formatted}，
命令通过上下文传递它，技能消费它。
由于三个组件相互独立，可并行启动三者 ——
它们只需就数据接口达成一致，无需等待彼此的
实现完成。
