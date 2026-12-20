# 使用 Claude Code 的 10 个技巧——来自 Claude Code 团队

本文汇总了 Claude Code 创造者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 2 月 1 日分享的团队技巧。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

Boris 分享了直接来自 Claude Code 团队的 Claude Code 使用技巧。团队使用 Claude 的方式与 Boris 个人的用法并不相同。记住：使用 Claude Code 没有唯一正确的方式——每个人的配置都不一样。你应该多试验，看看什么最适合你！

<a href="https://x.com/bcherny/status/2017742741636321619"><img src="assets/boris-26-2-1/0.png" alt="Boris Cherny intro tweet" width="50%" /></a>

---

## 1/ 并行做更多事

一次开 3–5 个 git worktree，每个并行跑一个 Claude 会话。这是单项最大的生产力提升，也是团队里的头号技巧。Boris 个人用多个 git checkout，但 Claude Code 团队大多数人更喜欢 worktree——这正是 `@amorisscode` 在 Claude Desktop 应用里为 worktree 构建原生支持的原因！

有些人还会给 worktree 命名并设置 shell 别名（`2a`、`2b`、`2c`），一键就能在它们之间跳转。还有人专门留一个“分析”worktree，只用来读日志和跑 BigQuery。

参见：[Worktrees 文档](https://code.claude.com/docs/en/common...)

<a href="https://x.com/bcherny/status/2017742743125299476"><img src="assets/boris-26-2-1/1.png" alt="Do more in parallel" width="50%" /></a>

---

## 2/ 每个复杂任务都从计划模式开始

把精力倾注到计划上，好让 Claude 一次性把实现做对。

有人的做法是让一个 Claude 负责写计划，然后再开第二个 Claude，让它以资深工程师的视角来审查。

另一位说，一旦事情开始跑偏，就切回计划模式重新规划，不要硬撑着继续推。他们还会明确要求 Claude 在验证步骤也进入计划模式，而不只是在构建时。

<a href="https://x.com/bcherny/status/2017742745365057733"><img src="assets/boris-26-2-1/2.png" alt="Start every complex task in plan mode" width="50%" /></a>

---

## 3/ 用心经营你的 CLAUDE.md

每次纠正之后，都以这句话收尾：“更新你的 CLAUDE.md，别再犯这个错。”Claude 给自己写规则的本领出奇地好。

随着时间推移，毫不留情地删改你的 `CLAUDE.md`。持续迭代，直到 Claude 的犯错率出现可测量的下降。

一位工程师让 Claude 为每个任务/项目维护一个笔记目录，每个 PR 之后更新一次，然后让 `CLAUDE.md` 指向它。

<a href="https://x.com/bcherny/status/2017742747067945390"><img src="assets/boris-26-2-1/3.png" alt="Invest in your CLAUDE.md" width="50%" /></a>

---

## 4/ 创建自己的技能并提交到 git

在所有项目里复用。团队的建议：

- 如果一件事你一天要做不止一次，就把它变成一个技能或命令
- 做一个 `/techdebt` 斜杠命令，每次会话结束时跑一遍，找出并消灭重复代码
- 设置一个斜杠命令，把 7 天的 Slack、GDrive、Asana 和 GitHub 内容同步成一份上下文转储
- 构建数据分析工程师式的 agent，让它们编写 dbt 模型、审查代码并在开发环境测试改动

参见：[用技能扩展 Claude——Claude Code 文档](https://code.claude.com/docs/en/skills)

<a href="https://x.com/bcherny/status/2017742748984742078"><img src="assets/boris-26-2-1/4.png" alt="Create your own skills" width="50%" /></a>

---

## 5/ Claude 能自己修掉大多数 bug

团队的做法是这样的：

启用 Slack MCP，然后把 Slack 上的 bug 讨论串贴给 Claude，只说一句“修复”。完全不用切换上下文。

或者直接说“去把失败的 CI 测试修好”。不要事无巨细地干预它怎么修。

把 docker 日志丢给 Claude 去排查分布式系统——它在这方面的能力强得出人意料。

<a href="https://x.com/bcherny/status/2017742750473720121"><img src="assets/boris-26-2-1/5.png" alt="Claude fixes most bugs by itself" width="50%" /></a>

---

## 6/ 提升你的提示词水平

a. **挑战 Claude。**说“用这些问题狠狠拷问我，在我通过你的测试之前不要开 PR”。让 Claude 当你的审查者。或者说“向我证明这确实有效”，让 Claude 对比 main 分支和你的功能分支的行为差异。

b. **在一个平庸的修复之后，**说：“凭你现在所知的一切，把这个方案扔掉，实现那个优雅的解法。”

c. **写出详细的规格**，在交活之前先消除歧义。你写得越具体，输出就越好。

<a href="https://x.com/bcherny/status/2017742752566632544"><img src="assets/boris-26-2-1/6.png" alt="Level up your prompting" width="50%" /></a>

---

## 7/ 终端与环境设置

团队很喜欢 Ghostty！好几个人都青睐它的同步渲染、24 位色彩和完善的 unicode 支持。

为了更轻松地同时驾驭多个 Claude，用 `/statusline` 自定义状态栏，让它始终显示上下文用量和当前 git 分支。很多人还会给终端标签页用颜色区分并命名，有时配合 tmux——每个任务/worktree 一个标签页。

用语音听写。你说话比打字快 3 倍，提示词也会因此详细得多。（在 macOS 上连按两下 fn 键）

参见：[终端设置文档](https://code.claude.com/docs/en/termin...)

<a href="https://x.com/bcherny/status/2017742753971769626"><img src="assets/boris-26-2-1/7.png" alt="Terminal and environment setup" width="50%" /></a>

---

## 8/ 使用子代理

a. 在任何想让 Claude 为问题投入更多算力的请求后面，追加一句“使用子代理”。

b. 把单个任务委派给子代理，让主 agent 的上下文窗口保持干净、聚焦。

c. 用一个钩子把权限确认请求路由给 Opus 4.5——让它扫描攻击，并自动放行其中安全的请求。参见：[钩子文档](https://code.claude.com/docs/en/hooks#...)

<a href="https://x.com/bcherny/status/2017742755737555434"><img src="assets/boris-26-2-1/8.png" alt="Use subagents" width="50%" /></a>

---

## 9/ 用 Claude 做数据与分析

让 Claude Code 使用“bq”CLI 即时拉取并分析指标。团队把一个 BigQuery 技能提交进了代码库，所有人都在 Claude Code 里直接用它跑分析查询。Boris 本人已经 6 个多月没写过一行 SQL 了。

这对任何有 CLI、MCP 或 API 的数据库都适用。

<a href="https://x.com/bcherny/status/2017742757666902374"><img src="assets/boris-26-2-1/9.png" alt="Use Claude for data and analytics" width="50%" /></a>

---

## 10/ 用 Claude 学习

团队用 Claude Code 来学习的几条技巧：

a. 在 `/config` 里启用“讲解”（Explanatory）或“学习”（Learning）输出风格，让 Claude 解释它改动背后的“为什么”。

b. 让 Claude 生成一份可视化 HTML 演示来讲解陌生的代码。它做出来的幻灯片出奇地好！

c. 让 Claude 为新协议和代码库画 ASCII 图，帮你理解它们。

d. 做一个间隔重复（spaced repetition）学习技能：你讲出自己的理解，Claude 通过追问填补漏洞，并把结果存下来。

<a href="https://x.com/bcherny/status/2017742759218794768"><img src="assets/boris-26-2-1/10.png" alt="Learning with Claude" width="50%" /></a>

---

## 参考资料

- [Boris Cherny (@bcherny) 在 X 上——2026 年 2 月 1 日](https://x.com/bcherny/status/2017742741636321619)
