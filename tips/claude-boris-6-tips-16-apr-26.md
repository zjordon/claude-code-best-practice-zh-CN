# 充分发挥 Opus 4.7 的 6 条技巧——来自 Boris Cherny

本文汇总了 Claude Code 创造者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 4 月 16 日分享的一条推文串——在那之前，他已经亲自使用（dogfooding）Opus 4.7 几周了。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

在 dogfooding Opus 4.7 几周后，Boris 感觉“效率高得惊人”，于是分享了六条榨取新模型能力的方法——从权限自动化到 effort 调节，再到验证模式。

<a href="https://x.com/bcherny"><img src="assets/boris-26-4-16/0.png" alt="Boris Cherny intro tweet — dogfooding Opus 4.7" width="50%" /></a>

---

## 1/ 自动模式（auto mode）——告别权限确认提示

Opus 4.7 特别爱做复杂、长时间运行的任务：深度研究、重构代码、构建复杂功能、不断迭代直到达成性能基准。过去，模型跑这类长任务时，你要么全程盯着（babysit），要么用 `--dangerously-skip-permissions`。

Anthropic 最近推出了**自动模式（auto mode）**作为更安全的替代。在这个模式下，权限确认提示会被交给一个基于模型的分类器，由它判断命令是否可以安全运行：

- 安全就自动批准
- 有风险就暂停并询问

这意味着模型运行时你再也不用盯着了。不止如此，你还可以并行跑更多 Claude——只要安全，就能把注意力切到下一个 Claude。

自动模式现已在 Opus 4.7 上面向 Max、Teams 和 Enterprise 用户开放。在 CLI 里按 **Shift+Tab**，可在 `Ask permissions` → `Plan mode` → `Auto mode` 之间循环切换，也可以在 Desktop 或 VS Code 的下拉菜单里选择。

<a href="https://x.com/bcherny"><img src="assets/boris-26-4-16/1.png" alt="Boris Cherny on auto mode" width="50%" /></a>

---

## 2/ 新的 /fewer-permission-prompts 技能

Anthropic 发布了新的 `/fewer-permission-prompts` 技能。它会扫描你的会话历史，找出安全却反复触发权限确认的常见 bash 和 MCP 命令，然后推荐一份可加入权限白名单（allowlist）的命令清单。

用它来调优你的权限、避免不必要的权限确认提示，尤其是在你不用自动模式的情况下。

<a href="https://x.com/bcherny"><img src="assets/boris-26-4-16/2.png" alt="Boris Cherny on /fewer-permission-prompts skill" width="50%" /></a>

---

## 3/ Recap（要点回顾）

Anthropic 本周早些时候上线了 **recap** 功能，为 Opus 4.7 铺路。recap 是对 agent 做了什么、接下来做什么的简短总结。

几分钟后或几小时后回到一个长会话时特别有用：

```
* Cogitated for 6m 27s

* recap: Fixing the post-submit transcript shift bug. The styling-flash
  part is shipped as PR #29869 (auto-merge on, posted to stamps). Next:
  I need a screen recording of the remaining horizontal rewrap on `cc -c`
  to target that separate cause. (disable recaps in /config)
```

不想要 recap 的话，在 `/config` 里关掉即可。

<a href="https://x.com/bcherny"><img src="assets/boris-26-4-16/3.png" alt="Boris Cherny on recaps" width="50%" /></a>

---

## 4/ 专注模式（Focus Mode）

Boris 非常喜欢 CLI 里新增的**专注模式（focus mode）**，它把所有中间过程都藏起来，只聚焦最终结果。模型已经到了他通常可以放心让它跑对命令、改对代码的程度。他只看最终结果。

用 `/focus` 开关。

<a href="https://x.com/bcherny"><img src="assets/boris-26-4-16/4.png" alt="Boris Cherny on focus mode" width="50%" /></a>

---

## 5/ 配置你的 effort 级别

Opus 4.7 用**自适应思考（adaptive thinking）**取代了思考预算。想让模型多想或少想，调 effort 就行。

- **更低的 effort**——响应更快，token 用量更少
- **更高的 effort**——智能与能力拉满

滑块提供五个级别：`low` · `medium` · `high` · `xhigh` · `max`——左边是速度，右边是智能。

<a href="https://x.com/bcherny"><img src="assets/boris-26-4-16/5.png" alt="Boris Cherny on effort levels" width="50%" /></a>

---

## 6/ 给 Claude 一个验证自己工作的途径

最后，确保 Claude 有办法验证自己的工作。这一条一直很重要——如今 4.7 能把 Claude 的产出放大 2-3 倍，所以比以往任何时候都重要。

验证方式因任务而异：

- **后端工作**——让 Claude 跑起你的服务器/服务做端到端测试
- **前端工作**——用 [Claude Chromium 扩展](https://code.claude.com/docs/en/chrome)给 Claude 一个控制你浏览器的方式
- **桌面应用**——用 Computer Use

Boris 现在的提示词长这样：`Claude do blah blah /go`，其中 `/go` 是一个技能，它会：

1. 用 bash、浏览器或 computer use 做端到端自测
2. 运行 `/simplify`
3. 提交一个 PR

对长时间运行的工作来说，验证更重要——等你回到任务时，你已经知道代码是能跑的。

<a href="https://x.com/bcherny"><img src="assets/boris-26-4-16/6.png" alt="Boris Cherny on verification" width="50%" /></a>

---

## 来源

- [Boris Cherny（@bcherny）on X —— 2026 年 4 月 16 日](https://x.com/bcherny)
