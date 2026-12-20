# 代码审查与测试时算力——来自 Boris Cherny 的技巧

本文汇总了 Claude Code 创造者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 3 月 10 日分享的见解。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 1/ 代码审查（Code Review）登场

Claude Code 新功能：**Code Review**。一个 agent 团队会对每个 PR 做深度审查。

- 最先是为 Anthropic 自己的团队打造的——今年每位工程师的代码产出提升了 **200%**，而审查正是当时的瓶颈
- Boris 已经用了几周，发现它能抓到很多他原本注意不到的真实 bug
- PR 一打开，Claude 就会派出一队 agent 去找 bug

<a href="https://x.com/bcherny/status/2031089411820228645"><img src="assets/boris-26-3-10/0.png" alt="Boris Cherny announcing Code Review" width="50%" /></a>

---

## 2/ 测试时算力（test time compute）与多个上下文窗口

粗略地说，往一个编码问题上砸的 token 越多，结果就越好。Boris 把这叫 **test time compute**（测试时算力）。

- 使用**相互独立的上下文窗口**效果更好——这正是子代理（subagent）能起作用的原因，也解释了为什么一个 agent 引入的 bug，另一个 agent（用的是完全相同的模型）反而能找到
- 就像工程团队一样：如果 bug 是 Boris 写出来的，来审查代码的同事往往比他自己更容易发现
- 极限情况下，agent 也许能写出完美无 bug 的代码——在那之前，**多个互不相关的上下文窗口**通常是个好办法

<a href="https://x.com/bcherny/status/2031151689219321886"><img src="assets/boris-26-3-10/1.png" alt="Boris Cherny on test time compute" width="50%" /></a>

---

## 来源

- [Boris Cherny（@bcherny）on X —— 2026 年 3 月 10 日](https://x.com/bcherny)
