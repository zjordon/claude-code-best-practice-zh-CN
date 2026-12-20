# 构建 Claude Code 的经验：我们如何使用技能（skill）——Thariq

这是 Thariq（[@trq212](https://x.com/trq212)）于 2026 年 3 月 17 日分享的完整指南，介绍 Anthropic 内部如何使用技能。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

---

## 背景

技能（skill）已经成为 Claude Code 里使用最多的扩展点之一。它们灵活、易做、好分发。但这份灵活性也让人难以判断怎样用效果最好。Thariq 分享了 Anthropic 大规模使用技能的经验——目前有数百个技能在活跃使用中。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/1.png" alt="Thariq intro tweet" width="50%" /></a>

---

## 技能是什么？

一个常见的误解是技能“不过是 markdown 文件”，但最有意思的地方在于它们其实是**文件夹**，里面可以放脚本、资源、数据等等——都是 agent 能发现、探索和操作的东西。技能还有丰富多样的配置选项，包括注册动态钩子。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/2.png" alt="What are Skills?" width="50%" /></a>

---

## 技能的类型

把自家所有技能编目之后，团队发现它们聚成 9 个反复出现的类别。最好的技能干净利落地落在一类里；让人困惑的技能则横跨好几类。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/3.png" alt="Types of Skills grid" width="50%" /></a>

---

### 1/ 库与 API 参考

讲清楚如何正确使用某个库、CLI 或 SDK 的技能。可以是内部库，也可以是 Claude Code 有时搞不定的常见库。它们通常包含一个参考代码片段文件夹，以及一份写脚本时要避开的注意事项（gotcha）清单。

**示例：** billing-lib、internal-platform-cli、frontend-design

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/4.png" alt="Library & API Reference" width="50%" /></a>

---

### 2/ 产品验证

描述如何测试或验证你的代码是否正常工作的技能。它们通常与 Playwright、tmux 之类的外部工具搭配使用。验证类技能对确保 Claude 的输出正确极其有用。值得让工程师花上一周，专门把你的验证技能打磨到位。

**示例：** signup-flow-driver、checkout-verifier、tmux-cli-driver

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/5.png" alt="Product Verification" width="50%" /></a>

---

### 3/ 数据获取与分析

连接你的数据和监控体系的技能。里面可能包括带凭据拉取数据的库、具体的 dashboard ID 等，还有关于常见工作流或取数方式的说明。

**示例：** funnel-query、cohort-compare、grafana

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/6.png" alt="Data Fetching & Analysis" width="50%" /></a>

---

### 4/ 业务流程与团队自动化

把重复性工作流自动化成一条命令的技能。它们通常只是一些相当简单的指令，但可能对其他技能或 MCP 有较复杂的依赖。把之前的结果存进日志文件，能帮模型保持一致，并复盘工作流此前的执行情况。

**示例：** standup-post、create-\<ticket-system\>-ticket、weekly-recap

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/7.png" alt="Business Process & Team Automation" width="50%" /></a>

---

### 5/ 代码脚手架与模板

为代码库中某个特定功能生成框架样板代码（boilerplate）的技能。你可以把这些技能与可组合的脚本搭配使用。当你的脚手架带有纯代码覆盖不了的自然语言要求时，它们尤其有用。

**示例：** new-\<framework\>-workflow、new-migration、create-app

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/8.png" alt="Code Scaffolding & Templates" width="50%" /></a>

---

### 6/ 代码质量与审查

在组织内部落实代码质量要求、协助审查代码的技能。为了最大的稳健性，里面可以放确定性的脚本或工具。你可能想让这些技能自动运行——作为钩子的一部分，或放进 GitHub Action。

**示例：** adversarial-review、code-style、testing-practices

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/9.png" alt="Code Quality & Review" width="50%" /></a>

---

### 7/ CI/CD 与部署

帮你在代码库里拉取、推送和部署代码的技能。这些技能可能会引用其他技能来收集数据。

**示例：** babysit-pr、deploy-\<service\>、cherry-pick-prod

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/10.png" alt="CI/CD & Deployment" width="50%" /></a>

---

### 8/ 运维手册（runbook）

接下一个症状（比如一条 Slack 讨论串、一次告警或一个错误签名），走完一套多工具排查流程，最后产出结构化报告的技能。

**示例：** \<service\>-debugging、oncall-runner、log-correlator

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/11.png" alt="Runbooks" width="50%" /></a>

---

### 9/ 基础设施运维

执行例行维护和运维流程的技能——其中一些涉及破坏性操作，有护栏把关会更好。它们让工程师在关键操作中更容易遵循最佳实践。

**示例：** \<resource\>-orphans、dependency-management、cost-investigation

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/12.png" alt="Infrastructure Operations" width="50%" /></a>

---

## 制作技能的技巧

编写高效技能的 9 条最佳实践，外加关于分发与度量的指导。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/13.png" alt="Tips for Making Skills grid" width="50%" /></a>

---

### 技巧 1：别说显而易见的事

Claude Code 对你的代码库了解很多，Claude 对写代码也懂很多，包括许多默认观点。如果你发布的技能主要提供知识，就尽量聚焦在能打破 Claude 惯常思路的信息上。frontend-design 技能就是个好例子——它通过与客户反复迭代来提升 Claude 的设计品味，避开 Inter 字体、紫色渐变这类经典套路。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/14.png" alt="Don't State the Obvious" width="50%" /></a>

---

### 技巧 2：建一个注意事项（gotcha）板块

任何技能里信息密度最高的内容都是注意事项（Gotchas）板块。这类板块应当从 Claude 使用你的技能时常踩的坑里逐步积累。理想情况下，你会随着时间推移不断更新技能，把这些坑记进去。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/15.png" alt="Build a Gotchas Section" width="50%" /></a>

---

### 技巧 3：用好文件系统与渐进式披露（progressive disclosure）

技能是一个文件夹，不只是单个 markdown 文件。你应该把整个文件系统当作一种上下文工程和渐进式披露的手段。告诉 Claude 你的技能里有哪些文件，它会在合适的时机去读。最简单的形式是指向其他 markdown 文件——比如把详细的函数签名和使用示例拆到 `references/api.md`。你可以建立 references、scripts、examples 等文件夹。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/16.png" alt="Progressive Disclosure" width="50%" /></a>

---

### 技巧 4：别把 Claude 框死在轨道上

Claude 一般会努力遵循你的指令，而技能的可复用性又很强，所以要小心别写得过于具体。给 Claude 需要的信息，但也给它适应具体情况的弹性。与其给规定动作式的分步指令，不如给目标和约束。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/17.png" alt="Avoid Railroading Claude" width="50%" /></a>

---

### 技巧 5：想清楚初始化设置

有些技能可能需要用户提供上下文来完成设置。一个好的模式是把设置信息存到技能目录下的 `config.json` 文件里。如果配置还没设置，agent 就可以来问用户要信息。你可以指示 Claude 使用 AskUserQuestion 工具来提结构化的选择题。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/18.png" alt="Think through the Setup" width="50%" /></a>

---

### 技巧 6：description 字段是写给模型看的

Claude Code 启动会话时，会构建一份所有可用技能及其 description 的清单。Claude 就是扫这份清单来决定“这个请求有没有对应的技能？”。这意味着 description 字段不是摘要——它描述的是**什么时候触发**这个技能。为模型而写。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/19.png" alt="Description = Trigger" width="50%" /></a>

---

### 技巧 7：记忆与数据存储

有些技能可以在内部存数据，从而具备某种记忆。存储介质可简可繁：简单到只追加（append-only）的文本日志文件或 JSON 文件，复杂到 SQLite 数据库都行。存在技能目录里的数据可能在升级技能时被删掉，所以要用 `${CLAUDE_PLUGIN_DATA}` 作为每个插件稳定的存储文件夹。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/20.png" alt="Memory & Storing Data" width="50%" /></a>

---

### 技巧 8：存放脚本并生成代码

你能给 Claude 的最强大工具之一就是代码。给 Claude 脚本和库，能让它把每一轮花在组合与决策上——决定下一步做什么，而不是重新拼样板代码。Claude 还能现场生成脚本，把这些功能组合起来做更高级的分析。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/21.png" alt="Store Scripts & Generate Code" width="50%" /></a>

---

### 技巧 9：按需启用的钩子

技能可以包含只在技能被调用时才激活、并持续整个会话的钩子。把那些你不想一直跑、但有时极其好用的“意见强烈”的钩子放进这里。

**示例：**
- `/careful`——通过 Bash 上的 PreToolUse 匹配器拦截 rm -rf、DROP TABLE、force-push、kubectl delete
- `/freeze`——拦截一切不在指定目录内的 Edit/Write

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/22.png" alt="On Demand Hooks" width="50%" /></a>

---

## 分发技能

与团队共享技能有两种方式：
- **提交进你的仓库**（放在 `.claude/skills` 下）——最适合在相对较少的几个仓库里协作的小团队
- **做成插件（plugin）**，建一个 Claude Code 插件市场（marketplace），用户可以在里面上传和安装插件

每个提交进仓库的技能都会给模型上下文增加一点负担。规模扩大后，内部插件市场让你分发技能，由团队自己决定装哪些。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/23.png" alt="Distributing Skills" width="50%" /></a>

---

## 管理插件市场

没有哪个中心化团队来决定哪些技能进入市场。相反，让最有用的技能自然浮现。先上传到 GitHub 上的沙箱文件夹，再在 Slack 或其他论坛里告诉大家。等一个技能攒起人气（由技能主人自行判断），他就可以提 PR 把它移入市场。发布前的把关很重要，以免出现重复的技能。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/24.png" alt="Managing a Marketplace" width="50%" /></a>

---

## 组合技能

你可能想要相互依赖的技能。比如一个负责上传文件的技能，和一个生成 CSV 并上传的技能。这种依赖管理还没有原生内建到市场或技能里，但你可以直接按名字引用其他技能，只要装了，模型就会调用它们。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/25.png" alt="Composing Skills" width="50%" /></a>

---

## 度量技能

想了解一个技能用得怎么样，可以用 PreToolUse 钩子记录公司内的技能使用情况。这样你就能发现哪些技能很受欢迎、哪些相对预期触发得偏少。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/26.png" alt="Measuring Skills" width="50%" /></a>

---

## 结语

技能是 agent 手中极其强大、灵活的工具，但一切尚早，我们都在摸索怎么用得最好。把这篇当成一包我们亲测有效的实用技巧，而不是权威指南。理解技能最好的方式，就是上手、实验、看什么对你有效。我们的技能大多始于几行字加一条注意事项（gotcha），之后随着 Claude 不断撞上新的边缘情况、有人持续往里补内容，才越来越好用。

<a href="https://x.com/trq212/status/2033949937936085378"><img src="assets/thariq-26-3-17/27.png" alt="Conclusion" width="50%" /></a>

---

## 来源

- [Thariq（@trq212）on X —— 2026 年 3 月 17 日](https://x.com/trq212/status/2033949937936085378)
- [Skilljar——Agent Skills 课程](https://code.claude.com/docs/en/skills)
- [Skill Creator](https://code.claude.com/docs/en/skills)
