# Claude Code 的 15 个隐藏且未被充分利用的功能——来自 Boris Cherny

本文汇总了 Claude Code 创造者 Boris Cherny（[@bcherny](https://x.com/bcherny)）于 2026 年 3 月 30 日分享的一批技巧。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

Boris 分享了他最喜欢的一批 Claude Code 隐藏功能与冷门功能，重点是他自己用得最多的那些。

<a href="https://x.com/bcherny/status/2038454336355999749"><img src="assets/boris-26-3-30/0.png" alt="Boris Cherny intro tweet" width="50%" /></a>

---

## 1/ Claude Code 有移动应用

你知道吗？Claude Code 有移动应用。Boris 很多代码都是在 iOS 应用里写的——不开笔记本也能随手改代码，非常方便。

- 下载 iOS/Android 版 Claude 应用
- 进入左侧的 **Code** 标签页
- 你可以直接在手机上审查改动、批准 PR、写代码

<a href="https://x.com/bcherny/status/2038454337811386436"><img src="assets/boris-26-3-30/1.png" alt="Claude Code mobile app" width="50%" /></a>

---

## 2/ 在移动端/网页端/桌面端与终端之间迁移会话

运行 `claude --teleport` 或 `/teleport`，可以在你自己的机器上继续云端会话。也可以运行 `/remote-control`，用手机/网页控制本地正在运行的会话。

- **Teleport**：把云端会话拉到本地终端
- **Remote Control**：让你从任意设备控制本地会话
- Boris 在 `/config` 里设置了 **"Enable Remote Control for all sessions"**

<a href="https://x.com/bcherny/status/2038454339933548804"><img src="assets/boris-26-3-30/2.png" alt="Teleport and Remote Control" width="50%" /></a>

---

## 3/ /loop 与 /schedule——两个最强大的功能

用这两个命令可以让 Claude 按设定间隔自动运行，一次最多排到一周。Boris 本地跑着一大堆 loop：

- `/loop 5m /babysit`——自动处理代码审查、自动 rebase，并把 PR 一路护送到生产环境
- `/loop 30m /slack-feedback`——每 30 分钟自动为 Slack 反馈提交 PR
- `/loop /post-merge-sweeper`——提交 PR 来处理他漏掉的代码审查意见
- `/loop 1h /pr-pruner`——清理过时且不再需要的 PR
- ……还有更多！

试试把工作流变成技能（skill）+ loop，非常强大。

<a href="https://x.com/bcherny/status/2038454341884154269"><img src="assets/boris-26-3-30/3.png" alt="/loop and /schedule" width="50%" /></a>

---

## 4/ 用钩子（hook）确定性地运行逻辑

用钩子把逻辑嵌进 agent 生命周期里运行。比如：

- 每次启动 Claude 时**动态加载**上下文（`SessionStart`）
- **记录模型运行的每一条 bash 命令**（`PreToolUse`）
- 把**权限确认提示**路由到 WhatsApp，由你批准/拒绝（`PermissionRequest`）
- 每当 Claude 停下来就**戳它一下**让它继续（`Stop`）

<a href="https://x.com/bcherny/status/2038454343519932844"><img src="assets/boris-26-3-30/4.png" alt="Use hooks" width="50%" /></a>

---

## 5/ Cowork Dispatch

Boris 每天都用 Dispatch 来刷 Slack 和邮件、管理文件，人不在电脑前也能在他的笔记本上办事。不写代码的时候，他就在 dispatch。

- Dispatch 是 Claude Desktop 应用的**安全遥控器**
- 经你许可，它可以使用你的 MCP、浏览器和电脑
- 可以把它当作随时随地给 Claude 委派非编码任务的方式

<a href="https://x.com/bcherny/status/2038454345419936040"><img src="assets/boris-26-3-30/5.png" alt="Cowork Dispatch" width="50%" /></a>

---

## 6/ 前端工作用 Chrome 扩展

使用 Claude Code 最重要的一条建议：**给 Claude 一个验证自己输出的途径。**做到这一点后，Claude 会不断迭代，直到结果足够好。

- 想象一下让某人建网站却不许他用浏览器——做出来的东西多半不好看
- 给 Claude 一个浏览器，它就会写代码并反复迭代，直到效果满意
- Boris 每次写 Web 代码都用 Chrome 扩展——它通常比其他同类 MCP 更可靠

<a href="https://x.com/bcherny/status/2038454347156398333"><img src="assets/boris-26-3-30/6.png" alt="Chrome extension for frontend" width="50%" /></a>

---

## 7/ 用 Claude Desktop 应用自动启动并测试 Web 服务器

顺着同一思路，Desktop 应用内置了让 Claude **自动运行你的 Web 服务器、甚至在内置浏览器里测试它的能力。**

- 在 CLI 或 VSCode 里你也可以用 Chrome 扩展搭出类似的东西
- 或者直接用 Desktop 应用获得一体化体验

<a href="https://x.com/bcherny/status/2038454348804714642"><img src="assets/boris-26-3-30/7.png" alt="Desktop app web server testing" width="50%" /></a>

---

## 8/ 分叉你的会话

经常有人问怎么分叉一个已有的会话。两种方式：

1. 在会话里运行 `/branch`
2. 在 CLI 里运行 `claude --resume <session-id> --fork-session`

`/branch` 会创建一条分支对话——你现在就在分支上。要恢复原会话，用 `claude -r <original-session-id>`。

<a href="https://x.com/bcherny/status/2038454350214041740"><img src="assets/boris-26-3-30/8.png" alt="Fork your session" width="50%" /></a>

---

## 9/ 用 /btw 提问题外话

Boris 总在 agent 干活时用它顺便问点小问题。`/btw` 让你在不打断 agent 当前任务的前提下提一个题外问题。

示例：
```
/btw how do I spell dachshund?
> dachshund — German for "badger dog" (dachs + badger, hund + dog).
↑/↓ to scroll · Space, Enter, or Escape to dismiss
```

<a href="https://x.com/bcherny/status/2038454351849787485"><img src="assets/boris-26-3-30/9.png" alt="/btw for side queries" width="50%" /></a>

---

## 10/ 使用 git worktree

Claude Code 对 git worktree 有深度支持。想在同一个仓库里并行做大量工作，worktree 是必备工具。Boris **随时都跑着几十个 Claude**，靠的就是这套方法。

- 用 `claude -w` 在 worktree 里开一个新会话
- 或者在 Claude Desktop 应用里勾选 **"worktree" 复选框**
- 非 git VCS 用户可以用 `WorktreeCreate` 钩子，加上自己的 worktree 创建逻辑

<a href="https://x.com/bcherny/status/2038454353787519164"><img src="assets/boris-26-3-30/10.png" alt="Git worktrees" width="50%" /></a>

---

## 11/ 用 /batch 扇出大规模变更集

`/batch` 会先访谈你，然后让 Claude 把工作扇出（fan out）给尽可能多的 **worktree agent**（几十、几百甚至上千个），直到把活干完。

- 适合大型代码迁移和其他可并行的任务
- 每个 worktree agent 都在自己那份代码库副本上独立工作

<a href="https://x.com/bcherny/status/2038454355469484142"><img src="assets/boris-26-3-30/11.png" alt="/batch for massive changesets" width="50%" /></a>

---

## 12/ 用 --bare 把 SDK 启动速度最高提到 10 倍

默认情况下，运行 `claude -p`（或 TypeScript、Python SDK）时，Claude 会搜索本地的 CLAUDE.md、设置和 MCP。但对非交互式用法来说，多数时候你更想用 `--system-prompt`、`--mcp-config`、`--settings` 等参数显式指定要加载的内容。

- 这是 SDK 最初设计时的一个疏忽
- 未来版本会把默认值翻转成 `--bare`
- 目前先手动加这个参数启用，启动最快能快 **10 倍**

```bash
claude -p "summarize this codebase" \
    --output-format=stream-json \
    --verbose \
    --bare
```

<a href="https://x.com/bcherny/status/2038454357088457168"><img src="assets/boris-26-3-30/12.png" alt="--bare flag for SDK startup" width="50%" /></a>

---

## 13/ 用 --add-dir 让 Claude 访问更多文件夹

跨多个仓库工作时，Boris 通常先在其中一个仓库启动 Claude，再用 `--add-dir`（或 `/add-dir`）让 Claude 看到另一个仓库。

- 这不仅让 Claude 知道有这个仓库，还**授予它权限**在里面工作
- 也可以把 `"additionalDirectories"` 加进团队的 `settings.json`，让 Claude Code 启动时总是加载额外的文件夹

<a href="https://x.com/bcherny/status/2038454359047156203"><img src="assets/boris-26-3-30/13.png" alt="--add-dir for multiple repos" width="50%" /></a>

---

## 14/ 用 --agent 给 Claude Code 自定义系统提示词和工具

自定义 agent 是一个常被忽视的强大原语。用法很简单：在 `.claude/agents/` 里定义一个新 agent，然后运行：

```bash
claude --agent=<your agent's name>
```

- agent 可以限制可用工具、写自定义描述、指定特定模型
- 它们很适合用来做只读 agent、专门的审查 agent 或领域专用工具

<a href="https://x.com/bcherny/status/2038454360418787764"><img src="assets/boris-26-3-30/14.png" alt="--agent for custom system prompts" width="50%" /></a>

---

## 15/ 用 /voice 开启语音输入

冷知识：Boris 写代码大部分是靠对 Claude 说话，而不是打字。

- 在 CLI 里运行 `/voice`，然后按住空格键说话
- 在 Desktop 上按语音按钮
- 或者在 iOS 设置里开启听写

<a href="https://x.com/bcherny/status/2038454362226467112"><img src="assets/boris-26-3-30/15.png" alt="/voice for voice input" width="50%" /></a>

---

## 来源

- [Boris Cherny（@bcherny）on X —— 2026 年 3 月 30 日](https://x.com/bcherny/status/2038454336355999749)
