# Goal 实现示例

![最后更新](https://img.shields.io/badge/Last_Updated-May_13%2C_2026-white?style=flat&labelColor=555)

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

<a href="#goal-tips-from-the-community"><img src="../!/tags/implemented-hd.svg" alt="Implemented"></a>

`/goal` 让你的 agent 跨轮持续工作，直到某个条件得到满足——Claude Code、Codex 和 Hermes Agent 都支持它。社区正在收敛出几条与之搭配效果很好的高杠杆提示词技巧。

---

## 来自社区的 Goal 技巧

### 1. 让 agent 提出它自己的目标

<p align="center">
  <img src="assets/impl-goal-claude.png" alt="Alex Finn tweet — /goal is the most underrated AI feature of 2026" width="50%">
</p>

> 官宣了。Claude Code 刚刚发布了 /goal
>
> 2026 年最被低估的 AI 功能，没有之一
>
> 现在 Claude Code、Codex 和 Hermes agent 都已经有了
>
> 它能让你的 agent 完成长时间运行的任务，有时一跑就是好几天
>
> 每个人都应该立刻跑这条提示词：
>
> “根据你对我的了解——我的目标、抱负，以及我们已经一起构建出来的东西——我们现在就能运行、且能长时间运行并产出最佳效果的 3 个 /goal 是什么？”
>
> 选一个，然后让它为你写出一条提示词
>
> 你会得到几个超强大的 goal 提示词选项，让你选定的 agent 去完成长时间运行的任务，带来让你惊叹的结果。
>
> 今晚抽出 15 分钟来做这件事。之后再来谢我。

**来源：**[Alex Finn (@AlexFinn) 发在 X 上](https://x.com/AlexFinn/status/2053976411296452887)

---

### 2. 让 agent 为你起草 /goal 提示词

<p align="center">
  <img src="assets/impl-goal-codex.png" alt="Meta Alchemist tweet — /goal trick for Codex" width="50%">
</p>

> 想知道 Codex 上最好用的 /goal 技巧吗？
>
> 直接告诉你的 Codex：
>
> "读一下这个会话和这个仓库，深入分析我们在这里想达成的确切意图和目标，然后为我写出对应的 /goal 提示词。
>
> 一定要深挖我们已有的历史记录和文档，确保 100% 清楚"
>
> 还可以再加一句：
>
> “如果对某些部分拿不准，或者想问我几个问题来进一步澄清某些目标，尽管开口”
>
> 然后把 Codex 给你的内容直接复制粘贴，把开头部分改成 /goal
>
> 它就会完全按照你在那个会话 / 仓库里想做的那样去做，不间断地一直做到完成。

**来源：**[Meta Alchemist (@meta_alchemist) 发在 X 上](https://x.com/meta_alchemist/status/2054214497443995694)

---

## ![使用方法](../!/tags/how-to-use.svg)

```bash
$ claude
> /goal <condition>
> /goal clear
```

`/goal <condition>` 让 Claude 跨轮持续工作，直到一个由 Haiku 评估的条件成立。它与 `/loop`（按时间驱动）和自动模式（auto mode，按单个工具生效）互为补充。需要 Claude Code v2.1.139 及以上版本。

完整行为参见[官方文档](https://code.claude.com/docs/en/goal)。
