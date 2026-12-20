# Claude Code：用量、用量限额与用量额度

了解 Claude Code 中的用量限额如何运作，以及触顶之后如何继续工作。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 概述

订阅方案（Pro、Max、Ultra、Team）下的 Claude Code 有用量限额：一个每周限额，外加大多数方案上的五小时会话限额。Max 20x 于 2026 年 10 月 30 日更名为 **Ultra**，Max 5x 现在就叫 **Max**。以下斜杠命令帮你监控和管理用量：

| 命令 | 说明 | 可用对象 |
|---------|-------------|--------------|
| `/usage` | 查看方案限额和用量限额状态 | 订阅方案 |
| `/usage-credits` | 在触及限额时配置用量额度（usage credits，按量付费的溢出部分）。v2.1.144 中由 `/extra-usage` 更名而来；旧名称仍然可用 | 订阅方案 |
| `/rate-limit-options` | 显示限额阻塞请求时的继续方式：等待后继续、添加用量额度或升级 | 订阅方案 |
| `/cost` | 显示当前会话的 token 用量和花费 | API key 用户 |

触及限额时，按顺序检查三件事：免费的**[限额重置](#limit-resets--free-refills)**、用于 API 工作的**[每月 API 额度](#monthly-api-credits-max-ultra-team)**，然后是**用量额度**。

🎬 两个技巧的 20 秒讲解视频：[weekly-limit-reset-tip.mp4](https://github.com/shanraisshan/claude-code-best-practice/blob/main/video-studio/2026-11-11-weekly-limit-reset-tip/weekly-limit-reset-tip.mp4)

---

## `/usage` — 查看你的限额

显示你当前方案的用量限额和用量限额状态。适合在触及限额之前检查还剩多少额度。在网页端，同样的视图位于 claude.ai 的 **Settings > Usage**。

---

## <a id="limit-resets--free-refills"></a>限额重置 — 免费补充

Anthropic 会不定期向符合条件的付费方案发放免费的**限额重置**。使用一次可立即恢复你的用量，无需等到正常重置日。

| 类型 | 恢复的内容 |
|------|------------------|
| 每周重置 | 你的整个每周限额，恢复到满额 |
| 五小时重置 | 你的五小时会话限额，恢复到满额 |
| Fable 限额重置 | 只恢复你在 Fable 模型上花掉的每周用量（如果方案带有五小时窗口，则外加一个完整的五小时窗口） |

### 如何使用

1. 在网页版 Claude、Claude Desktop 或移动应用中打开 **Settings > Usage**。“限额已用尽”提示上也会出现同样的按钮。
2. 在 **Limit resets** 下选择 **Reset for free** 并确认。

### 关键细节

| 细节 | 说明 |
|--------|-------|
| 在 Claude Code 中 | 终端或 IDE 里没有这个按钮，但限额在你账户内共享，因此在网页端完成的重置同样能解除 Claude Code 的阻塞 |
| 时机 | 不需要先触及限额。常规的每周重置日不会改变 |
| 撤销 | 使用后无法撤销 |
| 过期 | 在 Settings > Usage 中显示。未使用的重置会失效，取消订阅或降级会使其作废 |
| 方案资格 | 仅限“符合条件的方案”；Anthropic 未公布固定名单 |

### 迄今发放情况

限额重置是与产品发布或补偿挂钩的一次性发放，不是周期性福利：

| 日期 | 发放内容 | 获得者 | 过期时间 |
|------|-------|------------|---------|
| 2026 年 11 月 9 日 | Fable 5.2 发布：Fable 限额重置 | Max、Ultra 和高级席位：按在用时长 1–3 个（不足 6 个月：1 个，6–12 个月：2 个，超过 12 个月：3 个）。Pro 和标准 Team 席位：1 个，外加一周的 Fable 访问权限。须在 11 月 9 日上午 10:00（太平洋时间）之前已建立付费订阅 | 2027 年 3 月 8 日晚上 11:59（太平洋时间）（Max、Ultra、高级席位）；2026 年 11 月 16 日（Pro、标准 Team） |
| 2026 年 11 月 10 日 | 一次覆盖所有模型和限额的完整重置，事因“几个小问题消耗了超出预期的限额” | 所有 Pro、Max、Ultra 和 Team 订阅者 | 2026 年 12 月 10 日下午 2:00（太平洋时间） |

---

## <a id="monthly-api-credits-max-ultra-team"></a>每月 API 额度（Max、Ultra、Team）

Max、Ultra 和 Team 方案包含每月 **Claude Platform API** 额度，与你聊天和 Claude Code 的用量分开。

| 方案 | 每月 API 额度 |
|------|--------------------|
| Max | $100 |
| Ultra | $200 |
| Team | 标准席位每个 $20，高级席位每个 $100，汇总共享，上限 $500 |
| Free、Pro、Enterprise | 不符合资格 |

### 如何领取

1. 前往 **Settings > Billing**（Max、Ultra）或 **Organization settings > Billing**（Team Owner 或 Primary Owner）。
2. 在 **API credits** 中选择 **Link organization**，然后选择或创建一个 Claude Console 组织。

新订阅者需在符合条件的方案上满七天后才能领取。你只能关联一个 Console 组织，之后要更改必须联系支持团队。

### 额度覆盖范围

| 覆盖 | 不覆盖 |
|---------|-------------|
| Claude API（Messages 和 Message Batches） | 终端、IDE、桌面或网页中的交互式 Claude Code |
| Console Playground | 触及方案限额之后的用量额度消费 |
| Claude Managed Agents | Claude on Bedrock、Vertex AI 或 Foundry |
| Claude Agent SDK 和 `claude -p`（**仅限**使用关联组织的 API key 时） | 用你的方案登录的 `claude -p`（走方案限额） |

额度在每个账单周期刷新，且**不结转**：未用完的额度在周期结束时过期。它们会先于购买的额度被消耗。实际使用中，当 Claude Code 触及限额时，这些额度让你能继续通过 API 或 Agent SDK 构建，但不会解除 Claude Code 本身的限额。

---

## `/usage-credits` — 限额之后继续工作

`/usage-credits` 命令（此前为 `/extra-usage`）用于配置**按量付费的溢出计费**，让你在触及方案限额时 Claude Code 能继续工作，而不是把你拦下来。

### 工作原理

1. 你触及方案的限额（五小时会话窗口或每周限额；经过验证的 Ultra 账户没有五小时限额）
2. 如果用量额度已启用且有可用余额，Claude Code 不中断地继续运行
3. 溢出的 token 按**标准 API 费率**计费，与订阅费分开

### 设置方法

在 CLI 中运行 `/usage-credits`。它会打开浏览器中的用量额度计费设置；当无法打开浏览器时（例如通过 SSH），则打印出 URL（Claude Code v2.1.205 及更高版本）。没有计费权限的 Team 和 Enterprise 成员应改为向管理员提交用量额度申请。在网页端，同样的设置位于 claude.ai 的 **Settings > Usage**：

1. 打开用量额度
2. 添加支付方式
3. 设置**每月消费上限**（或选择不设上限）
4. 可选：添加**预付资金**，余额低于阈值时自动充值

### 关键细节

| 细节 | 说明 |
|--------|-------|
| 每日兑换上限 | 每天 $2,000 |
| 计费 | 与订阅分开，按标准 API 费率 |
| 限额窗口 | 所有方案均为每周，另外除经过验证的 Ultra 账户外还有五小时会话窗口 |
| 促销额度 | 先于购买的额度使用 |

---

## `/cost` — 会话花费（API 用户）

对于使用 API key（而非订阅方案）进行身份验证的用户，`/cost` 会显示：

- 当前会话的总花费
- API 耗时与实际经过时间
- Token 用量明细
- 所做的代码改动

此命令与订阅方案用户无关。

---

## Fast Mode 与用量额度

Fast Mode（`/fast`）在当前模型支持时提供更快的输出，否则切换到 Opus。它与用量额度有特殊的计费关系：

- Fast Mode 的用量**始终计入用量额度**，从第一个 token 开始
- 即使你的订阅方案还有剩余用量也是如此
- Fast Mode 不消耗方案自带的用量限额

这意味着要使用 `/fast`，你需要启用并存有余额的用量额度。

---

## CLI 启动参数

有两个启动参数与用量预算相关（仅限 API key 用户，打印模式）：

| 参数 | 说明 |
|------|-------------|
| `--max-budget-usd <AMOUNT>` | 停止之前允许的 API 调用最大金额 |
| `--max-turns <NUMBER>` | 限制 agentic 轮数 |

完整列表见 [CLI 启动参数参考](claude-cli-startup-flags.md)。

---

## 来源

- [什么是限额重置？ — Claude 帮助中心](https://support.claude.com/en/articles/17007452-what-is-a-limit-reset)
- [Claude Fable 5.2 发布优惠 — Claude 帮助中心](https://support.claude.com/en/articles/17506494-claude-fable-5-2-launch-offers)
- [Max、Ultra 和 Team 方案的每月 API 额度 — Claude 帮助中心](https://support.claude.com/en/articles/17154008-monthly-api-credits-for-max-ultra-and-team-plans)
- [什么是 Ultra 方案？ — Claude 帮助中心](https://support.claude.com/en/articles/17728952-what-is-the-ultra-plan)
- [Claude 免费用量重置：谁拿到了（引用 2026 年 11 月 10 日 @ClaudeDevs 的帖子） — CellCog](https://cellcog.ai/blog/claude-free-usage-reset/)
- [付费 Claude 方案的额外用量 — Claude 帮助中心](https://support.claude.com/en/articles/12429409-extra-usage-for-paid-claude-plans)
- [用你的 Pro 或 Max 方案使用 Claude Code — Claude 帮助中心](https://support.claude.com/en/articles/11145838-using-claude-code-with-your-pro-or-max-plan)
- [Claude Code CLI 参考](https://code.claude.com/docs/en/cli-reference)
