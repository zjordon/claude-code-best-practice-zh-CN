# 我如何使用 Claude Code——Boris Cherny 的 13 个技巧

本文汇总了 Claude Code 创造者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 1 月 3 日分享的环境搭建技巧。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

Boris 分享了他的个人 Claude Code 配置，并说它“出奇地朴素”——Claude Code 开箱即用就很好，所以他没怎么定制。使用它没有唯一正确的方式：团队有意把它设计成你可以按自己喜欢的方式去使用、定制和折腾。Claude Code 团队里每个人的用法都差别很大。

<a href="https://x.com/bcherny/status/2007179832300581177"><img src="assets/boris-26-1-3/0.png" alt="Boris Cherny intro tweet" width="50%" /></a>

---

## 1/ 并行跑 5 个 Claude

在终端里并行跑 5 个 Claude。把标签页编号为 1–5，用系统通知来知道某个 Claude 什么时候需要输入。

参见：[终端设置文档](https://code.claude.com/docs/en/terminal)

<a href="https://x.com/bcherny/status/2007179833990885678"><img src="assets/boris-26-1-3/1.png" alt="Run 5 Claudes in parallel" width="50%" /></a>

---

## 2/ 用 claude.ai/code 获得更多并行

在 claude.ai/code 上并行跑 5–10 个 Claude，与你本地的 Claude 同时工作。用 `claude.ai/code` 把本地会话交给网页会话，在 Chrome 里手动发起会话，然后来回“瞬移”。

<a href="https://x.com/bcherny/status/2007179836704600237"><img src="assets/boris-26-1-3/2.png" alt="claude.ai/code parallelism" width="50%" /></a>

---

## 3/ 干什么都用带思考的 Opus

干什么都用带思考（thinking）的 Opus 4.5。这是 Boris 用过最好的编码模型——虽然它比 Sonnet 更大、更慢，但你不需要怎么驾驭它，而且它更擅长工具调用，所以最终几乎总是比用更小的模型更快。

<a href="https://x.com/bcherny/status/2007179838864666847"><img src="assets/boris-26-1-3/3.png" alt="Opus with thinking" width="50%" /></a>

---

## 4/ 与团队共用一份 CLAUDE.md

整个仓库共用一份 `CLAUDE.md`。把它提交进 git，让全团队每周多次往里贡献。每当 Claude 做错了什么，就把它加进 `CLAUDE.md`，让 Claude 下次知道不该那么做。

<a href="https://x.com/bcherny/status/2007179840848597422"><img src="assets/boris-26-1-3/4.png" alt="Shared CLAUDE.md" width="50%" /></a>

---

## 5/ 在 PR 上 @claude 来更新 CLAUDE.md

在代码审查时，在同事的 PR 上 `@claude`，把要补充的内容作为 PR 的一部分写进 `CLAUDE.md`。这件事可以用 Claude Code 的 GitHub action（[install-@hub-action](https://github.com/apps/claude)）来做——这是 Boris 版的 Compounding Engineering。

<a href="https://x.com/bcherny/status/2007179842928947333"><img src="assets/boris-26-1-3/5.png" alt="Tag @claude on PRs" width="50%" /></a>

---

## 6/ 大多数会话从计划模式开始

大多数会话从计划模式开始（连按两次 shift+tab）。如果目标是产出一个 PR，就用计划模式，与 Claude 来回打磨直到你喜欢它的计划。然后切换到自动接受编辑（auto-accept edits）模式，Claude 通常就能一次做对。一份好计划真的非常重要。

<a href="https://x.com/bcherny/status/2007179845336527000"><img src="assets/boris-26-1-3/6.png" alt="Plan mode" width="50%" /></a>

---

## 7/ 用斜杠命令承载内环工作流

每天会做很多次的“内环”工作流，都用斜杠命令来跑。这省去了重复输入提示词，还让 Claude 也能使用这些工作流。命令提交进 git，放在 `.claude/commands/` 里。

示例：`/commit-push-pr`——提交、推送并开一个 PR。

<a href="https://x.com/bcherny/status/2007179847949500714"><img src="assets/boris-26-1-3/7.png" alt="Slash commands" width="50%" /></a>

---

## 8/ 用子代理自动化常用工作流

常规使用几个子代理：`code-simplifier` 在 Claude 干完活之后简化代码，`verify-app` 里有对 Claude Code 做端到端测试的详细指令，等等。把子代理想象成对最常用工作流的自动化——和斜杠命令类似。

子代理放在 `.claude/agents/` 里。

<a href="https://x.com/bcherny/status/2007179850139000872"><img src="assets/boris-26-1-3/8.png" alt="Subagents" width="50%" /></a>

---

## 9/ 用 PostToolUse 钩子自动格式化代码

用一个 `PostToolUse` 钩子来格式化 Claude 的代码。Claude 生成的代码通常开箱即有良好格式，钩子负责最后那 10%，避免之后在 CI 里出现格式错误。

```json
"PostToolUse": [
  {
    "matcher": "Write|Edit",
    "hooks": [
      {
        "type": "command",
        "command": "bun run format || true"
      }
    ]
  }
]
```

<a href="https://x.com/bcherny/status/2007179852047335529"><img src="assets/boris-26-1-3/9.png" alt="PostToolUse hook for formatting" width="50%" /></a>

---

## 10/ 预先放行权限，而不是用 --dangerously-skip-permissions

不要用 `--dangerously-skip-permissions`。改用 `/permissions` 预先放行那些在你环境里确定安全的常用 bash 命令，避免不必要的权限确认提示。其中大部分提交进了 `.claude/settings.json` 并与团队共享。

<a href="https://x.com/bcherny/status/2007179854077407667"><img src="assets/boris-26-1-3/10.png" alt="Pre-allow permissions" width="50%" /></a>

---

## 11/ 通过 MCP 让 Claude 用上你的所有工具

Claude Code 会用上你的所有工具。它经常搜索并发帖到 Slack（通过 MCP 服务器），跑 BigQuery 查询来回答分析问题（用 `bq` CLI），从 Sentry 抓取错误日志等等。Slack MCP 的配置提交进了 `.mcp.json` 并与团队共享。

<a href="https://x.com/bcherny/status/2007179856266789204"><img src="assets/boris-26-1-3/11.png" alt="MCP tools" width="50%" /></a>

---

## 12/ 用后台 agent 验证长时任务

对运行很久的任务，要么 (a) 用提示词让 Claude 在做完后用一个后台 agent 验证自己的工作，要么 (b) 用 agent 的 Stop 钩子以更确定性的方式做到这一点，要么 (c) 使用 ralph-wiggum 插件（最初由 @GeoffreyHuntley 构想）。

<a href="https://x.com/bcherny/status/2007179858435281082"><img src="assets/boris-26-1-3/12.png" alt="Long-running tasks verification" width="50%" /></a>

---

## 13/ 给 Claude 一个验证自己工作的途径

要从 Claude Code 拿到出色的结果，最重要的事情大概就是——给 Claude 一个验证自己工作的途径。有了这个反馈循环，最终结果的质量会提高 2–3 倍。

Boris 合入的每一个改动，Claude 都会测试。

<a href="https://x.com/bcherny/status/2007179861115511237"><img src="assets/boris-26-1-3/13.png" alt="Give Claude a way to verify" width="50%" /></a>

---

## 参考资料

- [Boris Cherny (@bcherny) 在 X 上——2026 年 1 月 3 日](https://x.com/bcherny/status/2007179832300581177)
