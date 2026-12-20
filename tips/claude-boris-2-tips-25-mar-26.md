# squash 合并与 PR 大小分布——来自 Boris Cherny 的技巧

本文汇总了 Claude Code 创造者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 3 月 25 日分享的见解。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 1/ 单日 266 次贡献——永远 squash

Boris 晒出了他的 GitHub 贡献图：**3 月 24 日当天 266 次贡献**，来自 **141 个 PR，全部 squash 合并**，单个 PR 的中位数是 **118 行**。

- squash 合并会把分支上的所有提交压成目标分支上的一个提交——让历史保持干净、线性
- 每个 PR 对应一个提交，回滚整个功能很容易，也让 `git bisect` 更简单
- 在高速的 AI 辅助工作流下（每天 141 个 PR），squash 是务实之选——分支内部那些“修 lint”、“试试这个”的单个提交都是噪音

<a href="https://x.com/bcherny/status/2038552880018538749"><img src="assets/boris-26-3-25/1.png" alt="Boris Cherny — 266 contributions, always squashed" width="50%" /></a>

---

## 2/ PR 大小分布——让 PR 保持小巧

Boris 还分享了这 141 个 PR 的大小分布，总计 **45,032 行改动**（新增 + 删除）：

| 指标 | 行数（新增+删除） | 含义 |
|--------|---------------:|---------|
| **p50** | **118** | PR 大小的中位数——一半的 PR 不超过 118 行 |
| p90 | 498 | 90% 的 PR 在 500 行以内 |
| **p99** | **2,978** | 只有约 1 个 PR 超过约 3K 行 |
| min | 2 | 最小的 PR——一个 2 行的快速修复 |
| max | 10,459 | 最大的单个 PR——多半是迁移或生成的代码 |

- **中位数 118 行**意味着大多数 PR 都聚焦且可审查，哪怕每天 141 个 PR
- 分布严重右偏——偶尔出现的大 PR 不可避免（批量重命名、迁移），但常态依然紧凑
- 小 PR 降低合并冲突风险、更容易审查，配合 squash 合并还能干净地回滚

<a href="https://x.com/bcherny/status/2038552880018538749"><img src="assets/boris-26-3-25/2.png" alt="Boris Cherny — PR size distribution table" width="50%" /></a>

---

## 来源

- [Boris Cherny（@bcherny）on X —— 2026 年 3 月 25 日](https://x.com/bcherny)
