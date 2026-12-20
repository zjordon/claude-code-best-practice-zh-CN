# 术语表

翻译时统一使用这里的译法。目标是自然、准确、一致、可执行：不逐字直译，也不为了口语化省略约束。产品名、命令、代码标识符、配置键、路径和工具名一律保留原样。

约定：

- 专用概念在一个文件里首次出现时写成“中文（English）”，之后只用中文。
- 开发者习惯直接说英文的术语保留英文。
- 中英文之间加一个空格，中文句子用全角标点，数字保持半角。
- Claude Code 的功能名在正文里保留英文；README 的概念表是全站的索引，在那里写成“中文（English）”。

## 统一译法

| 英文 | 中文 | 说明 |
| --- | --- | --- |
| agent | agent | 保留英文；“subagent” 译“子代理”，两者不要混用 |
| subagent / sub-agent | 子代理 | 首次出现可写“子代理（subagent）” |
| subagent spawning / dispatching | 派生 / 派发 | 两词在原文里并存，分别译出；“forked subagent” 译“派生子代理（forked subagent）” |
| Agent Teams | agent 团队（Agent Teams） | Claude Code 的功能名 |
| teammate | 队友 | 指 agent 团队里的成员，与子代理相对 |
| skill(s) | 技能（skill） | skill 名、`SKILL.md`、路径保持原样；"Agent Skills" 作为标准名保留 |
| command / slash command | 命令 / 斜杠命令 | 具体命令保持原样，如 `/compact` |
| hook(s) | 钩子（hook） | 事件名保持原样，如 `PreToolUse` |
| plugin / marketplace | 插件 / 插件市场（marketplace） | |
| MCP server | MCP 服务器 | |
| session | 会话 | |
| prompt | 提示词 | |
| prompt caching | 提示词缓存（prompt caching） | |
| system prompt | 系统提示词 | |
| memory | 记忆 | 指由 `CLAUDE.md` 等文件承载的功能 |
| instructions | 指令 | instruction files 译“指令文件” |
| rules | 规则 | `.claude/rules/` 路径保持原样 |
| CLAUDE.md / AGENTS.md | 不译 | 文件名 |
| settings | 设置 | |
| managed settings | 托管设置（managed settings） | |
| drop-in directory | Drop-in 目录 | systemd 的概念，保留英文 |
| MDM profiles | MDM 描述文件 | macOS 的配置描述文件 |
| frontmatter | frontmatter | 保留英文 |
| effort | effort | "effort level" 译“effort 级别”；取值 `low` / `high` 等保持原样 |
| thinking / extended thinking | 思考 / 扩展思考（extended thinking） | |
| test time compute | 测试时算力（test time compute） | |
| context window | 上下文窗口 | |
| context rot | 上下文退化（context rot） | |
| context engineering | 上下文工程 | |
| token | token | 保留英文，不加“词元”。认证语境的 token（OAuth token、access token）译“令牌” |
| compaction / compacting | 压缩 | `/compact` 命令保持原样 |
| checkpointing / checkpoint | 检查点 | |
| rewind | 回退 | |
| brief | 简报 | `/clear` 之后手写的交接说明 |
| harness | harness | 保留英文 |
| status line | 状态栏（status line） | |
| plan mode | 计划模式（plan mode） | |
| permission mode | 权限模式 | |
| permission prompts | 权限确认提示 | |
| permission rules | 权限规则 | |
| auto mode | 自动模式（auto mode） | |
| sandbox / sandboxing | 沙箱 / 沙箱隔离 | |
| air-gapped | 气隙隔离 | |
| headless mode | 无头模式（headless） | |
| worktree | worktree | "git worktree" 保持原样 |
| workflow | 工作流 | |
| orchestration / orchestrator | 编排 / 编排器 | "orchestration workflow" 译“编排工作流” |
| fan out | 扇出（fan out） | |
| babysit | 全程盯着（babysit） | README 里的 “do not babysit” 译“不要当保姆”，和 🚫👶 对应 |
| verification | 验证 | |
| validation gate / quality gate | 验证关卡 / 质量关卡 | |
| postmortem | 事后复盘（postmortem） | |
| code review / reviewer | 代码审查 / 审查者 | `/code-review` 命令保持原样 |
| tool call / tool use | 工具调用 | |
| watchdog | 看门狗（watchdog） | |
| supervisor | 监督进程（supervisor） | 后台会话的监管者 |
| alt-screen | 备用屏幕（alt-screen） | 终端术语 |
| keybindings | 键位绑定 | "keyboard shortcuts" 译“快捷键”；`keybindings.json`、`/keybindings` 保持原样 |
| routine(s) | 例程（routine） | claude.ai/code 上的功能名 |
| channel / channel tag | 频道（channel）/ 频道标签 | |
| deep link | 深链接（deep link） | |
| away summary | 离开摘要（away summary） | |
| recap | recap | 功能名保留 |
| Remote Control | Remote Control | 功能名保留；需要说明时写“远程控制（Remote Control）” |
| artifact(s) | artifact | 保留英文 |
| extension(s) | 扩展 | |
| CLI flag / startup flag | CLI 参数 / CLI 启动参数 | 具体参数保持原样，如 `--resume` |
| environment variable | 环境变量 | |
| transcript | 会话记录（transcript） | |
| spec | 规格（spec） | "PRD" 保留 |
| ticket | 任务（ticket） | 不译成“票” |
| project constitution | 项目章程（constitution） | RPI 工作流里的概念 |
| issue | issue | 保留英文 |
| pull request / PR | PR | |
| squash merge | squash 合并 | git 社区习惯说英文 |
| TDD | TDD（测试驱动开发） | |
| monorepo | monorepo | 保留英文 |
| progressive disclosure | 渐进式披露（progressive disclosure） | |
| deterministic | 确定性的 | |
| fails closed | 保守失败（fail-closed） | 安全领域的说法 |
| self-evolving | 自进化 | |
| subagent-driven development | 子代理驱动开发 | |
| background task / background agent | 后台任务 / 后台 agent | |
| delegation / delegate | 委派 | |
| output style | 输出风格（output style） | |
| Power-ups | Power-ups | 功能名保留 |
| Fast Mode | Fast Mode | 功能名保留；README 概念表里写“快速模式（Fast Mode）” |
| Code Mode | Code Mode | 功能名保留；README 概念表里写“代码模式（Code Mode）” |
| No Flicker Mode | No Flicker Mode | 功能名保留；正文可用“无闪烁模式” |
| Eval Builder | Eval Builder | 功能名保留；"eval" 保留英文 |
| Advisor | Advisor | 功能名保留；README 概念表里写“顾问（Advisor）” |
| Computer Use | Computer Use | 功能名保留；需要说明时写“电脑操作（Computer Use）” |
| Projects | Projects | 功能名保留；README 概念表里写“项目（Projects）” |
| Devcontainers | Devcontainers | README 概念表里写“开发容器（Devcontainers）” |
| push-to-talk | push-to-talk | 保留英文 |
| dogfooding | 亲自使用（dogfooding） | |
| runbook | 运维手册（runbook） | |
| inference profile | 推理配置文件 | AWS Bedrock 的概念 |
| best practice | 最佳实践 | |
| vibe coding | vibe coding | 保留英文 |
| agentic engineering | agentic engineering | 保留英文 |
| hallucination | 幻觉 | |
| boilerplate | 样板代码 | 指网页的模板化内容时译“样板内容” |
| lint / linter / linting | lint / linter / lint 检查 | 保留 lint |
| tracer bullets | 曳光弹（tracer bullets） | |
| end-to-end | 端到端 | |
| guardrail | 护栏 | |
| benchmark | 基准测试 | |
| model | 模型 | 模型名保持原样，如 Opus、Sonnet、Haiku |
| Claude Code / Claude | 不译 | 产品名；“Claude” 作主语时也保留 |
| Boris Cherny、Thariq 等人名 | 不译 | |

## 标点与语气

- 对读者用“你”，不用“您”。
- 中文句子用全角标点：，。：；？！（）“”。代码、命令、路径里的标点保持半角。
- 引号一律用弯引号 “ ”，不用直引号。引号里的示例提示词译成中文；原文是要原样输入的英文（如 `"summarize from here"`）时保留英文。
- 破折号用“——”，省略号用“……”。
- 不加译者注，不补充上游没有的内容。
