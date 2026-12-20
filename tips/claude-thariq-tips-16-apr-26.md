# 使用 Claude Code：会话管理与 1M 上下文——Thariq

这是 Thariq（[@trq212](https://x.com/trq212)）于 2026 年 4 月 16 日分享的指南，讲如何在 Claude Code 里管理会话、上下文窗口与压缩（compaction）。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

有了 1M token 的上下文窗口，Claude Code 能更可靠地处理更长的任务——但如果你不刻意管理会话，也打开了上下文污染的大门。会话管理比以往任何时候都重要：什么时候开新会话，什么时候压缩，什么时候回退（rewind），什么时候委派给子代理（subagent）。

<img src="assets/thariq-26-4-16/1.png" alt="Thariq intro tweet" width="50%" />

<img src="assets/thariq-26-4-16/2.png" alt="Session management intro" width="50%" />

---

## 上下文、压缩与上下文退化（context rot）速览

上下文窗口是模型在生成下一条回复时能一次“看到”的全部内容，包括你的系统提示词、迄今为止的对话、每一次工具调用及其输出，以及读过的每一个文件。Claude Code 的上下文窗口有 **100 万 token**。

不巧的是，使用上下文有一点代价——**上下文退化（context rot）**。随着上下文增长，模型性能会下降，因为注意力被摊到更多 token 上，较早的、无关内容开始干扰当前任务。对 1M 上下文模型来说，大约在 **30 万到 40 万 token** 附近就会出现一定程度的上下文退化，但它高度依赖具体任务——并非铁律。

上下文窗口是一个硬截止。快到头时，你需要把任务总结一下，在新的上下文窗口里继续——这就是**压缩（compaction）**。你也可以自己触发压缩。

<img src="assets/thariq-26-4-16/3.png" alt="Context window diagram" width="50%" />

<img src="assets/thariq-26-4-16/4.png" alt="Context rot explanation" width="50%" />

---

## 每一轮都是一个分叉点

Claude 跑完一轮之后，你接下来的选择多得惊人：

- **继续**——在同一个会话里再发一条消息
- **/rewind（esc esc）**——跳回之前某条消息，从那里重试
- **/clear**——开一个新会话，通常带着你从刚才的经历中提炼出的简报
- **压缩（Compact）**——总结目前为止的会话，然后在总结之上继续
- **子代理（Subagents）**——把下一块工作委派给一个拥有干净上下文的 agent，只把它的结果拉回来

最自然的做法是直接继续，但另外四个选项都是为了帮你管理上下文而存在的。

<img src="assets/thariq-26-4-16/5.png" alt="Compaction and branching diagram" width="50%" />

<img src="assets/thariq-26-4-16/6.png" alt="Five options after a turn" width="50%" />

每个选项向前携带的既有上下文各不相同：

| 全新会话 | 压缩 | 子代理 | 回退 | 继续 |
|:---:|:---:|:---:|:---:|:---:|
| 只有你的简报 | 有损总结 | 全部 + 结果 | 保留前缀、截掉尾部 | 一切保留 |
| *一无所有* | | | | *全部保留* |

<img src="assets/thariq-26-4-16/7.png" alt="Context carry-forward spectrum" width="50%" />

---

## 什么时候开新会话

新的 1M 上下文窗口意味着你现在可以更可靠地完成更长的任务——比如从零开始构建一个全栈应用。但模型还没用完上下文，不代表你就不该开新会话。

**经验法则：开始一个新任务时，也应该开一个新会话。**

灰色地带是那种相关任务：一部分上下文仍然必要，但不是全部。比如给你刚实现的功能写文档。你可以开新会话，但 Claude 得重读那些文件，更慢也更贵。既然写文档多半算不上对智能高度敏感的任务，多带些上下文换效率可能是值得的。

<img src="assets/thariq-26-4-16/8.png" alt="When to start a new session" width="50%" />

---

## 用回退代替纠正

如果让 Thariq 只挑一个能体现良好上下文管理的习惯，那就是**回退（rewind）**。

在 Claude Code 里，连按两次 Esc（或运行 `/rewind`）可以跳回任意一条之前的消息，从那里重新提示。那之后的消息会从上下文中被丢弃。

**纠正**（失败的尝试 A 之后说“不，试试 B”）会把失败的尝试留在上下文里：
> 上下文 = 读文件 + 2 次失败尝试 + 2 次纠正 + 修复

**回退**（回到失败尝试之前，带着你学到的东西重新提示）更干净：
> 上下文 = 读文件 + 一次有备而来的提示 + 修复

回退往往是更好的做法。比如 Claude 读了五个文件，试了一种方法，结果不行。你的直觉可能是输入“这样不行，改用 X 试试”。但更好的做法是回退到刚读完文件的位置，带着你学到的东西重新提示：“别用方法 A，foo 模块没有暴露那个接口——直接上 B。”

你还可以用 **"summarize from here"（从这里总结）**，让 Claude 总结学到的内容、生成一条交接消息，有点像“来自未来的自己”给上一轮 Claude 留的便条：它试过某个方案，没走通。

<img src="assets/thariq-26-4-16/9.png" alt="Correcting vs rewinding diagram" width="50%" />

<img src="assets/thariq-26-4-16/10.png" alt="Rewind with summarize from here" width="50%" />

---

## 压缩还是开新会话

会话一旦变长，你有两种减重方式：`/compact` 或 `/clear`（然后从头开始）。它们感觉相似，行为却大不相同。

**压缩（Compact）**会让模型总结到目前为止的对话，然后用这份总结替换历史。它是有损的——你把“什么重要”的判断托付给 Claude，但自己一个字都不用写。Claude 有时会更周全地保留重要的经验教训和文件。你还可以传指令来引导它（`/compact focus on the auth refactor, drop the test debugging`）。

- **任务进行中**——保持势头，细节可以模糊
- 便宜，能继续往下走

**新会话 + 简报**（`/clear`）意味着由*你*写下什么重要（“我们在重构 auth 中间件，约束是 X，关键文件是 A 和 B，方案 Y 已排除”），然后干净地重新开始。这更费事，但最终得到的上下文里都是你自己认定相关的内容。

- **高风险**的下一步——在 100K 的探索里只淘到一条关键事实
- 更费事，但更精确

<img src="assets/thariq-26-4-16/11.png" alt="Compacting vs fresh sessions" width="50%" />

<img src="assets/thariq-26-4-16/12.png" alt="Compact vs fresh diagram" width="50%" />

---

## 什么会导致一次糟糕的压缩？

如果你经常跑长会话，可能遇到过压缩效果特别差的时刻。当模型无法预测你工作的方向时，就会出现糟糕的压缩。

比如，自动压缩在一次漫长的调试会话后触发，把排查过程总结了一遍。你的下一条消息是“现在修一下我们在 bar.ts 里看到的另一个警告”。但因为会话一直聚焦在调试上，另一个警告可能已经从总结里被丢掉了。

这一点尤其棘手，因为受上下文退化影响，压缩时恰是模型最不聪明的时刻。有了 100 万上下文，你有更多时间主动 `/compact`，并附上一段你想做什么的描述。

<img src="assets/thariq-26-4-16/13.png" alt="Bad compact diagram" width="50%" />

<img src="assets/thariq-26-4-16/14.png" alt="Bad compact explanation" width="50%" />

---

## 子代理与全新上下文窗口

子代理是一种上下文管理手段，适用于你事先就知道某块工作会产生大量不会再用的中间输出的情况。

当 Claude 通过 Agent 工具派生一个子代理时，这个子代理会拿到自己全新的上下文窗口。它想干多少活都行，最后把结果综合起来，只有最终报告会回到父级。

心里的测试题：**这个工具输出我之后还会用到吗，还是只要结论？**

子代理退出时，探索噪音会被垃圾回收——20 次读文件、12 次 grep、3 条死胡同——只有最终报告回到父级上下文。

虽然 Claude Code 会自动调用子代理，但你也可以明确让它这么做。比如：

- “起一个子代理，根据下面这份规格（spec）文件验证这项工作的结果”
- “派一个子代理通读另一个代码库，总结它如何实现 auth 流程，然后照同样的方式自己实现一遍”
- “派一个子代理根据我的 git 改动给这个功能写文档”

<img src="assets/thariq-26-4-16/15.png" alt="Subagent context diagram" width="50%" />

<img src="assets/thariq-26-4-16/16.png" alt="Subagent explanation" width="50%" />

<img src="assets/thariq-26-4-16/17.png" alt="When to use subagents" width="50%" />

---

## 总结

当 Claude 结束一轮、你正要发新消息时，你就站在一个决策点上。假以时日 Claude 会自己处理这件事，但眼下这正是你引导 Claude 输出的方式之一。

| 情形 | 选什么 | 为什么 |
|-----------|-----------|-----|
| 同一任务，上下文仍然相关 | **继续** | 窗口里的内容都还在承重——别花钱重建它 |
| Claude 走错了路 | **回退**（双击 Esc） | 保留有用的文件读取，丢掉失败的尝试，带着学到的东西重新提示 |
| 任务进行中，但会话被过时的调试/探索内容撑得臃肿 | **/compact \<hint\>** | 省力；由 Claude 决定什么重要。需要时用提示引导它 |
| 开启一个真正的新任务 | **/clear** | 零退化；带什么向前走完全由你控制 |
| 下一步会产生大量输出，而你只需要结论 | **子代理** | 中间的工具噪音留在子级上下文里；只有结果回来 |

<img src="assets/thariq-26-4-16/18.png" alt="Summary" width="50%" />

<img src="assets/thariq-26-4-16/19.png" alt="Decision table" width="50%" />

---

## 来源

- [Thariq（@trq212）on X —— 2026 年 4 月 16 日](https://x.com/trq212)
