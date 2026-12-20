# Claude Code 最佳实践（简体中文版）
从 vibe coding 到 agentic engineering —— 练得越多，Claude 越完美

![已使用 Claude Code 更新](https://img.shields.io/badge/updated_with_Claude_Code-Dec%2019%2C%202026%209%3A36%20AM%20PKT-white?style=flat&labelColor=555) <a href="https://github.com/shanraisshan/claude-code-best-practice/stargazers"><img src="https://img.shields.io/github/stars/shanraisshan/claude-code-best-practice?style=flat&label=%E2%98%85&labelColor=555&color=white" alt="GitHub 星标"></a><br>

[![最佳实践](!/tags/best-practice.svg)](best-practice/) [![已实现](!/tags/implemented.svg)](implementation/) [![编排工作流](!/tags/orchestration-workflow.svg)](orchestration-workflow/orchestration-workflow.md) [![Claude](!/tags/claude.svg)](https://code.claude.com/docs) [![Boris](!/tags/boris-cherny.svg)](#-tips-and-tricks-84) [![社区](!/tags/community.svg)](#-subscribe) ![点击下方徽章查看实际来源](!/tags/click-badges.svg)<br>
<img src="!/tags/a.svg" height="14"> = agent · <img src="!/tags/c.svg" height="14"> = 命令 · <img src="!/tags/s.svg" height="14"> = 技能

<p align="center">
  <img src="!/claude-jumping.svg" alt="Claude Code mascot jumping" width="120" height="100"><br>
  <a href="https://github.com/trending"><img src="!/root/github-trending-day.svg" alt="GitHub Trending #1 Repository Of The Day"></a>
</p>

> **非官方中文译本**：本仓库是 [shanraisshan/claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice)（作者 Shayan Rais，MIT 许可）的简体中文翻译，与原作者和 Anthropic 均无关联。<br>
> 内容同步自上游 commit [33d3e28](https://github.com/shanraisshan/claude-code-best-practice/commit/33d3e286d8f5805b23b58bbe917aed1b1c60fbad)（2026-12-19）。上方“updated with Claude Code”徽章显示的是上游的更新时间。<br>
> 这里只收录核心手册，赞助位与部分第三方内容没有带入，详见 [TRANSLATION.md](TRANSLATION.md)；同步记录见 [SYNC.md](SYNC.md)。

<p align="center">
  <img src="!/root/boris-slider.gif" alt="Boris Cherny on Claude Code" width="600"><br>
  Boris Cherny 在 X 上的发言（<a href="https://x.com/bcherny/status/2007179832300581177">推文 1</a> · <a href="https://x.com/bcherny/status/2017742741636321619">推文 2</a> · <a href="https://x.com/bcherny/status/2021699851499798911">推文 3</a>）
</p>

> [!TIP]
> 访问[**使用方法**](#how-to-use)一节，充分利用本仓库。

## 🧠 概念

| 功能 | 位置 | 说明 |
|---------|----------|-------------|
| <img src="!/tags/a.svg" height="14"> [**子代理（subagent）**](https://code.claude.com/docs/en/sub-agents) | `.claude/agents/<name>.md` | [![最佳实践](!/tags/best-practice.svg)](best-practice/claude-subagents.md) [![已实现](!/tags/implemented.svg)](implementation/claude-subagents-implementation.md) |
| <img src="!/tags/c.svg" height="14"> [**命令**](https://code.claude.com/docs/en/commands) | `.claude/commands/<name>.md` | [![最佳实践](!/tags/best-practice.svg)](best-practice/claude-commands.md) [![已实现](!/tags/implemented.svg)](implementation/claude-commands-implementation.md) |
| <img src="!/tags/s.svg" height="14"> [**技能（skill）**](https://code.claude.com/docs/en/skills) | `.claude/skills/<name>/SKILL.md` | [![最佳实践](!/tags/best-practice.svg)](best-practice/claude-skills.md) [![已实现](!/tags/implemented.svg)](implementation/claude-skills-implementation.md) [官方技能](https://github.com/anthropics/skills/tree/main/skills) · [适用于 monorepo 的技能](reports/claude-skills-for-larger-mono-repos.md) |
| [**工作流**](https://code.claude.com/docs/en/common-workflows) | [`.claude/commands/weather-orchestrator.md`](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.claude/commands/weather-orchestrator.md) | [![编排工作流](!/tags/orchestration-workflow.svg)](orchestration-workflow/orchestration-workflow.md) |
| [**钩子（hook）**](https://code.claude.com/docs/en/hooks) | `.claude/hooks/` | [![最佳实践](!/tags/best-practice.svg)](https://github.com/shanraisshan/claude-code-hooks) [![已实现](!/tags/implemented.svg)](https://github.com/shanraisshan/claude-code-hooks) [指南](https://code.claude.com/docs/en/hooks-guide) |
| [**MCP 服务器**](https://code.claude.com/docs/en/mcp) | `.claude/settings.json`, `.mcp.json` | [![最佳实践](!/tags/best-practice.svg)](best-practice/claude-mcp.md) [![已实现](!/tags/implemented.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.mcp.json) |
| [**插件**](https://code.claude.com/docs/en/plugins/overview) | 可分发的包 | [插件市场](https://code.claude.com/docs/en/plugins/anthropic-marketplaces) · [创建插件市场](https://code.claude.com/docs/en/plugins/create-marketplace) · [Mods](https://code.claude.com/docs/en/plugins/mods/overview) |
| [**设置**](https://code.claude.com/docs/en/settings) | `.claude/settings.json` | [![最佳实践](!/tags/best-practice.svg)](best-practice/claude-settings.md) [![已实现](!/tags/implemented.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.claude/settings.json) [权限](https://code.claude.com/docs/en/permissions) · [模型配置](https://code.claude.com/docs/en/model-config) · [输出风格](https://code.claude.com/docs/en/output-styles) · [沙箱隔离](https://code.claude.com/docs/en/sandboxing) · [键位绑定](https://code.claude.com/docs/en/keybindings) · [自动模式配置](https://code.claude.com/docs/en/auto-mode-config) |
| [**状态栏（status line）**](https://code.claude.com/docs/en/statusline) | `.claude/settings.json` | [![最佳实践](!/tags/best-practice.svg)](https://github.com/shanraisshan/claude-code-status-line) [![已实现](!/tags/implemented.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/.claude/settings.json) |
| [**记忆**](https://code.claude.com/docs/en/memory) | `CLAUDE.md`, `AGENTS.md`, `.claude/rules/`, `~/.claude/rules/`, `~/.claude/projects/<project>/memory/` | [![最佳实践](!/tags/best-practice.svg)](best-practice/claude-memory.md) [![已实现](!/tags/implemented.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/CLAUDE.md) [自动记忆](https://code.claude.com/docs/en/memory) · [自动记忆深入解析](reports/claude-agent-memory.md) · [规则](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/) |
| [**检查点**](https://code.claude.com/docs/en/checkpointing) | 自动（文件编辑跟踪） |  |
| [**会话**](https://code.claude.com/docs/en/sessions) | `--resume`, `--continue`, `/resume`, `/branch` |  |
| [**上下文窗口**](https://code.claude.com/docs/en/context-window) | `/compact`, `/clear`, `/context` |  |
| [**CLI 启动参数**](https://code.claude.com/docs/en/cli-reference) | `claude [flags]` | [![最佳实践](!/tags/best-practice.svg)](best-practice/claude-cli-startup-flags.md) [交互模式](https://code.claude.com/docs/en/interactive-mode) · [环境变量](https://code.claude.com/docs/en/env-vars) |
| **AI 术语** | | [![最佳实践](!/tags/best-practice.svg)](https://github.com/shanraisshan/claude-code-codex-cursor-gemini/blob/main/reports/ai-terms.md) |
| [**最佳实践**](https://code.claude.com/docs/en/best-practices) | | [提示词工程](https://github.com/anthropics/prompt-eng-interactive-tutorial) · [扩展 Claude Code](https://code.claude.com/docs/en/features-overview) |
| [**提示词库**](https://code.claude.com/docs/en/prompt-library) | |  |

### <a id="-hot"></a>🔥 热门

| 功能 | 位置 | 说明 |
|---------|----------|-------------|
| [**Ultrareview**](https://code.claude.com/docs/en/ultrareview) ![beta](!/tags/beta.svg) | `/code-review ultra`, `claude ultrareview [target]` | [任务跟踪](https://code.claude.com/docs/en/ultrareview#track-a-running-review) |
| [**Eval Builder**](https://code.claude.com/docs/en/eval-builder) ![beta](!/tags/beta.svg) | `/eval-builder` |  |
| [**开发容器（Devcontainers）**](https://code.claude.com/docs/en/devcontainer) | `.devcontainer/` |  |
| [**频道（channel）**](https://code.claude.com/docs/en/channels) ![beta](!/tags/beta.svg) | `--channels`, 基于插件 | [参考](https://code.claude.com/docs/en/channels-reference) |
| [**无闪烁模式（No Flicker Mode）**](https://code.claude.com/docs/en/fullscreen) ![beta](!/tags/beta.svg) | `/tui fullscreen`, `CLAUDE_CODE_NO_FLICKER=1` | [![最佳实践](!/tags/best-practice.svg)](https://x.com/bcherny/status/2039421575422980329) |
| [**自动模式（auto mode）**](https://code.claude.com/docs/en/permission-modes#eliminate-permission-prompts-with-auto-mode) | `--permission-mode auto`, `Shift+Tab` | [![最佳实践](!/tags/best-practice.svg)](https://x.com/claudeai/status/2036503582166393240) [博客](https://claude.com/blog/auto-mode) |
| [**Power-ups**](best-practice/claude-power-ups.md) | `/powerup` | [![最佳实践](!/tags/best-practice.svg)](best-practice/claude-power-ups.md) |
| [**快速模式（Fast Mode）**](https://code.claude.com/docs/en/fast-mode) ![beta](!/tags/beta.svg) | `/fast`, `"fastMode": true` |  |
| [**顾问（Advisor）**](https://code.claude.com/docs/en/advisor) ![beta](!/tags/beta.svg) | `/advisor`, `advisorModel`, `--advisor` | [博客](https://claude.com/blog/the-advisor-strategy) |
| [**代码模式（Code Mode）**](https://code.claude.com/docs/en/code-mode) ![beta](!/tags/beta.svg) | `CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` |  |
| [**电脑操作（Computer Use）**](https://code.claude.com/docs/en/computer-use) ![beta](!/tags/beta.svg) | `computer-use` MCP 服务器 | [桌面端](https://code.claude.com/docs/en/desktop#let-claude-use-your-computer) |
| [**Agent SDK**](https://code.claude.com/docs/en/agent-sdk/overview) | `npm` / `pip` 包 | [快速开始](https://code.claude.com/docs/en/agent-sdk/quickstart) · [示例](https://github.com/anthropics/claude-agent-sdk-demos) |
| [**Ralph Wiggum Loop**](https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum) | 插件 | [![最佳实践](!/tags/best-practice.svg)](https://github.com/ghuntley/how-to-ralph-wiggum) [![已实现](!/tags/implemented.svg)](https://github.com/shanraisshan/ralph-wiggum-self-evolving-loop) |
| [**Chrome**](https://code.claude.com/docs/en/chrome) | `--chrome`, 扩展 | [![最佳实践](!/tags/best-practice.svg)](reports/claude-in-chrome-v-chrome-devtools-mcp.md) |
| [**Claude Code Web**](https://code.claude.com/docs/en/claude-code-on-the-web) ![beta](!/tags/beta.svg) | `claude.ai/code` | [例程（routine）](https://code.claude.com/docs/en/routines) |
| [**项目（Projects）**](https://code.claude.com/docs/en/claude-projects) ![beta](!/tags/beta.svg) | `claude.ai/code`, 桌面应用 |  |
| [**会话共享**](https://code.claude.com/docs/en/share-sessions) | 云端 / Remote Control 会话 |  |
| [**Artifacts**](https://code.claude.com/docs/en/artifacts) | `/share`, `Artifact` 工具 |  |
| [**Slack**](https://code.claude.com/docs/en/slack) | Slack 中的 `@Claude` | [Claude Tag](https://code.claude.com/docs/en/claude-tag) |
| [**代码审查**](https://code.claude.com/docs/en/code-review) | GitHub App（托管） | [![最佳实践](!/tags/best-practice.svg)](https://x.com/claudeai/status/2031088171262554195) [博客](https://claude.com/blog/code-review) [本地 /code-review](https://code.claude.com/docs/en/code-review-local) · [Claude Ship](https://code.claude.com/docs/en/claude-ship) · [PR Steward](https://code.claude.com/docs/en/pr-steward) · [Approvals](https://code.claude.com/docs/en/approvals) · [/ship](https://code.claude.com/docs/en/ship-command) |
| [**GitHub Actions**](https://code.claude.com/docs/en/github-actions) | `.github/workflows/` | [GitLab CI/CD](https://code.claude.com/docs/en/gitlab-ci-cd) |
| [**远程控制（Remote Control）**](https://code.claude.com/docs/en/remote-control) | `/remote-control`, `/rc` | [![最佳实践](!/tags/best-practice.svg)](https://x.com/noahzweben/status/2032533699116355819) [无头模式（headless）](https://code.claude.com/docs/en/headless) |
| [**深度链接（deep links）**](https://code.claude.com/docs/en/deep-links) | `claude-cli://open?repo=…&q=…` |  |
| [**动态工作流**](https://code.claude.com/docs/en/workflows) | `/workflows`, `ultracode` 关键词, `/effort ultracode`, `.claude/workflows/` | [深度研究](https://code.claude.com/docs/en/workflows#run-a-bundled-workflow) |
| [**agent 团队（Agent Teams）**](https://code.claude.com/docs/en/agent-teams) ![beta](!/tags/beta.svg) | 内置（环境变量） | [![最佳实践](!/tags/best-practice.svg)](https://x.com/bcherny/status/2019472394696683904) [![已实现](!/tags/implemented.svg)](implementation/claude-agent-teams-implementation.md) |
| [**Agent View**](https://code.claude.com/docs/en/agent-view) ![beta](!/tags/beta.svg) | `claude agents`, `--bg`, `/bg` |  |
| [**跨会话消息**](https://code.claude.com/docs/en/cross-session-messaging) | `SendMessage`, `ListAgents`, `/list-agents` |  |
| [**定时任务**](https://code.claude.com/docs/en/scheduled-tasks) | `/loop`, `/schedule`, cron 工具 | [![最佳实践](!/tags/best-practice.svg)](https://x.com/bcherny/status/2030193932404150413) [![已实现](!/tags/implemented.svg)](implementation/claude-scheduled-tasks-implementation.md) [桌面端定时任务](https://code.claude.com/docs/en/desktop-scheduled-tasks) · [公告](https://x.com/noahzweben/status/2036129220959805859) |
| [**例程（routine）**](https://code.claude.com/docs/en/routines) ![beta](!/tags/beta.svg) | `claude.ai/code/routines`, `/schedule` | [桌面端任务](https://code.claude.com/docs/en/desktop-scheduled-tasks) |
| [**任务**](reports/claude-global-vs-project-settings.md#tasks-system) | `/tasks`, `~/.claude/tasks/` | [![最佳实践](!/tags/best-practice.svg)](reports/claude-global-vs-project-settings.md) [Ultrareview 跟踪](https://code.claude.com/docs/en/ultrareview#track-a-running-review) |
| [**目标**](https://code.claude.com/docs/en/goal) | `/goal <condition>`, `/goal clear` | [![已实现](!/tags/implemented.svg)](implementation/claude-goal-implementation.md) |
| [**语音听写**](https://code.claude.com/docs/en/voice-dictation) | `/voice` | [![最佳实践](!/tags/best-practice.svg)](https://x.com/trq212/status/2028628570692890800) |
| [**内置技能**](https://code.claude.com/docs/en/skills#bundled-skills) | `/code-review`, `/batch` | [![最佳实践](!/tags/best-practice.svg)](https://x.com/bcherny/status/2027534984534544489) |
| [**Git Worktrees**](https://code.claude.com/docs/en/worktrees) | `--worktree`/`-w`, `.worktreeinclude`, `EnterWorktree`/`ExitWorktree`, `isolation: "worktree"`, `WorktreeCreate`/`WorktreeRemove` hooks | [![最佳实践](!/tags/best-practice.svg)](https://x.com/bcherny/status/2025007393290272904) |

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

<a id="orchestration-workflow"></a>

## <a href="orchestration-workflow/orchestration-workflow.md"><img src="!/tags/orchestration-workflow-hd.svg" alt="Orchestration Workflow"></a>

实现细节见 [orchestration-workflow](orchestration-workflow/orchestration-workflow.md)：它展示 <img src="!/tags/c.svg" height="14"> **命令** → <img src="!/tags/a.svg" height="14"> **agent** → <img src="!/tags/s.svg" height="14"> **技能（skill）** 这一模式。


<p align="center">
  <img src="orchestration-workflow/orchestration-workflow.svg" alt="Command Skill Agent Architecture Flow" width="100%">
</p>

<p align="center">
  <img src="orchestration-workflow/orchestration-workflow.gif" alt="Orchestration Workflow Demo" width="600">
</p>

![使用方法](!/tags/how-to-use.svg)

```bash
claude
/weather-orchestrator
```

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## ⚙️ 开发工作流

所有主流工作流都收敛到同一个架构模式：**调研 → 规划 → 执行 → 审查 → 交付**

| 名称 | ★ | 工作流 | <img src="!/tags/a.svg" height="14"> | <img src="!/tags/c.svg" height="14"> | <img src="!/tags/s.svg" height="14"> |
|------|---|----------|---|---|---|
| [Matt Pocock Skills](https://github.com/mattpocock/skills) | 352k | <img src="https://img.shields.io/badge/grill--me-ddf4ff" alt="grill-me" align="middle"> → <img src="https://img.shields.io/badge/grill--with--docs-ddf4ff" alt="grill-with-docs" align="middle"> → <img src="https://img.shields.io/badge/to--spec-ddf4ff" alt="to-spec" align="middle"> → <img src="https://img.shields.io/badge/to--tickets-ddf4ff" alt="to-tickets" align="middle"> → <img src="https://img.shields.io/badge/tdd-fff3b0" alt="tdd" align="middle"> → <img src="https://img.shields.io/badge/implement-fff3b0" alt="implement" align="middle"> → <img src="https://img.shields.io/badge/code--review-fff3b0" alt="code-review" align="middle"> → <img src="https://img.shields.io/badge/pr-ddf4ff" alt="pr" align="middle"> → <img src="https://img.shields.io/badge/improve--codebase--architecture-ddf4ff" alt="improve-codebase-architecture" align="middle"> | 0 | 0 | 40 |
| [Superpowers](https://github.com/obra/superpowers) | 341k | <img src="https://img.shields.io/badge/brainstorming-ddf4ff" alt="brainstorming" align="middle"> → <img src="https://img.shields.io/badge/writing--plans-ddf4ff" alt="writing-plans" align="middle"> → <img src="https://img.shields.io/badge/using--git--worktrees-ddf4ff" alt="using-git-worktrees" align="middle"> → <img src="https://img.shields.io/badge/subagent--driven--development-ddf4ff" alt="subagent-driven-development" align="middle"> → <img src="https://img.shields.io/badge/test--driven--development-fff3b0" alt="test-driven-development" align="middle"> → <img src="https://img.shields.io/badge/requesting--code--review-fff3b0" alt="requesting-code-review" align="middle"> → <img src="https://img.shields.io/badge/receiving--code--review-fff3b0" alt="receiving-code-review" align="middle"> → <img src="https://img.shields.io/badge/finishing--a--development--branch-ddf4ff" alt="finishing-a-development-branch" align="middle"> | 0 | 0 | 15 |
| [Everything Claude Code](https://github.com/affaan-m/everything-claude-code) | 325k | <img src="https://img.shields.io/badge/plan-ddf4ff" alt="plan" align="middle"> → <img src="https://img.shields.io/badge/test-fff3b0" alt="test" align="middle"> → <img src="https://img.shields.io/badge/implement-fff3b0" alt="implement" align="middle"> → <img src="https://img.shields.io/badge/review-fff3b0" alt="review" align="middle"> → <img src="https://img.shields.io/badge/verify-fff3b0" alt="verify" align="middle"> → <img src="https://img.shields.io/badge/remember-fff3b0" alt="remember" align="middle"> → <img src="https://img.shields.io/badge/improve-ddf4ff" alt="improve" align="middle"> | 75 | 99 | 328 |
| [Spec Kit](https://github.com/github/spec-kit) | 156k | <img src="https://img.shields.io/badge/%2Fspeckit.constitution-ddf4ff" alt="/speckit.constitution" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.specify-ddf4ff" alt="/speckit.specify" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.plan-ddf4ff" alt="/speckit.plan" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.tasks-ddf4ff" alt="/speckit.tasks" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.implement-fff3b0" alt="/speckit.implement" align="middle"> → <img src="https://img.shields.io/badge/%2Fspeckit.converge-fff3b0" alt="/speckit.converge" align="middle"> | 0 | 9 | 0 |
| [gstack](https://github.com/garrytan/gstack) | 145k | <img src="https://img.shields.io/badge/%2Foffice--hours-ddf4ff" alt="/office-hours" align="middle"> → <img src="https://img.shields.io/badge/%2Fautoplan-ddf4ff" alt="/autoplan" align="middle"> → <img src="https://img.shields.io/badge/%2Freview-ddf4ff" alt="/review" align="middle"> → <img src="https://img.shields.io/badge/%2Fqa-ddf4ff" alt="/qa" align="middle"> → <img src="https://img.shields.io/badge/%2Fgstack--ship-ddf4ff" alt="/gstack-ship" align="middle"> → <img src="https://img.shields.io/badge/%2Fland--and--deploy-ddf4ff" alt="/land-and-deploy" align="middle"> → <img src="https://img.shields.io/badge/%2Fretro-ddf4ff" alt="/retro" align="middle"> | 0 | 0 | 67 |
| [agent-skills](https://github.com/addyosmani/agent-skills) | 99.7k | <img src="https://img.shields.io/badge/%2Fspec-ddf4ff" alt="/spec" align="middle"> → <img src="https://img.shields.io/badge/%2Fplan-ddf4ff" alt="/plan" align="middle"> → <img src="https://img.shields.io/badge/%2Fbuild-ddf4ff" alt="/build" align="middle"> → <img src="https://img.shields.io/badge/%2Ftest-ddf4ff" alt="/test" align="middle"> → <img src="https://img.shields.io/badge/%2Freview-ddf4ff" alt="/review" align="middle"> → <img src="https://img.shields.io/badge/%2Fship-ddf4ff" alt="/ship" align="middle"> | 3 | 7 | 21 |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | 77k | <img src="https://img.shields.io/badge/openspec--explore-ddf4ff" alt="openspec-explore" align="middle"> → <img src="https://img.shields.io/badge/openspec--propose-ddf4ff" alt="openspec-propose" align="middle"> → <img src="https://img.shields.io/badge/openspec--apply--change-ddf4ff" alt="openspec-apply-change" align="middle"> → <img src="https://img.shields.io/badge/openspec--verify--change-fff3b0" alt="openspec-verify-change" align="middle"> → <img src="https://img.shields.io/badge/openspec--archive--change-ddf4ff" alt="openspec-archive-change" align="middle"> | 0 | 0 | 17 |
| [Get Shit Done](https://github.com/gsd-build/get-shit-done) | 64.1k | <img src="https://img.shields.io/badge/%2Fgsd--new--project-ddf4ff" alt="/gsd-new-project" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--new--milestone-ddf4ff" alt="/gsd-new-milestone" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--spec--phase-ddf4ff" alt="/gsd-spec-phase" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--plan--phase-ddf4ff" alt="/gsd-plan-phase" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--execute--phase-fff3b0" alt="/gsd-execute-phase" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--verify--work-fff3b0" alt="/gsd-verify-work" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--complete--milestone-ddf4ff" alt="/gsd-complete-milestone" align="middle"> → <img src="https://img.shields.io/badge/%2Fgsd--ship-ddf4ff" alt="/gsd-ship" align="middle"> | 33 | 85 | 0 |
| [BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | 57.0k | <img src="https://img.shields.io/badge/bmad--brainstorming-ddf4ff" alt="bmad-brainstorming" align="middle"> → <img src="https://img.shields.io/badge/bmad--facilitate-ddf4ff" alt="bmad-facilitate" align="middle"> → <img src="https://img.shields.io/badge/bmad--build-ddf4ff" alt="bmad-build" align="middle"> → <img src="https://img.shields.io/badge/bmad--code--review-fff3b0" alt="bmad-code-review" align="middle"> → <img src="https://img.shields.io/badge/bmad--qa--generate--e2e--tests-fff3b0" alt="bmad-qa-generate-e2e-tests" align="middle"> → <img src="https://img.shields.io/badge/bmad--retrospective-ddf4ff" alt="bmad-retrospective" align="middle"> | 11 | 0 | 32 |
| [oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode) | 41.4k | <img src="https://img.shields.io/badge/omc--setup-ddf4ff" alt="omc-setup" align="middle"> → <img src="https://img.shields.io/badge/ralplan-ddf4ff" alt="ralplan" align="middle"> → <img src="https://img.shields.io/badge/team--exec-ddf4ff" alt="team-exec" align="middle"> → <img src="https://img.shields.io/badge/executor-fff3b0" alt="executor" align="middle"> → <img src="https://img.shields.io/badge/critic-fff3b0" alt="critic" align="middle"> → <img src="https://img.shields.io/badge/code--reviewer-fff3b0" alt="code-reviewer" align="middle"> → <img src="https://img.shields.io/badge/team--verify-ddf4ff" alt="team-verify" align="middle"> → <img src="https://img.shields.io/badge/team--fix-fff3b0" alt="team-fix" align="middle"> → <img src="https://img.shields.io/badge/autopilot-ddf4ff" alt="autopilot" align="middle"> | 19 | 21 | 85 |
| [Compound Engineering](https://github.com/EveryInc/compound-engineering-plugin) | 26.5k | <img src="https://img.shields.io/badge/%2Fce--brainstorm-ddf4ff" alt="/ce-brainstorm" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--plan-ddf4ff" alt="/ce-plan" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--work-ddf4ff" alt="/ce-work" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--simplify--code-fff3b0" alt="/ce-simplify-code" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--code--review-fff3b0" alt="/ce-code-review" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--commit-fff3b0" alt="/ce-commit" align="middle"> → <img src="https://img.shields.io/badge/%2Fce--compound-ddf4ff" alt="/ce-compound" align="middle"> | 0 | 1 | 40 |
| [HumanLayer](https://github.com/humanlayer/humanlayer) | 13.1k | <img src="https://img.shields.io/badge/grind--research-ddf4ff" alt="grind-research" align="middle"> → <img src="https://img.shields.io/badge/grind--design--discussion-ddf4ff" alt="grind-design-discussion" align="middle"> → <img src="https://img.shields.io/badge/codebase--design-ddf4ff" alt="codebase-design" align="middle"> → <img src="https://img.shields.io/badge/subagent--orchestrator-fff3b0" alt="subagent-orchestrator" align="middle"> → <img src="https://img.shields.io/badge/test--it--locally-fff3b0" alt="test-it-locally" align="middle"> → <img src="https://img.shields.io/badge/bump--version-ddf4ff" alt="bump-version" align="middle"> | 0 | 0 | 29 |

> *注：黄色标签是子循环——在父步骤里重复执行的步骤（例如按任务、按用户故事，或直到某个验证条件通过）。*

### 其他
- [RPI](development-workflows/rpi/rpi-workflow.md) [![已实现](!/tags/implemented.svg)](development-workflows/rpi/rpi-workflow.md)
- [Ralph Wiggum Loop](https://www.youtube.com/watch?v=eAtvoGlpeRU) [![已实现](!/tags/implemented.svg)](https://github.com/shanraisshan/ralph-wiggum-self-evolving-loop)
- [Andrej Karpathy（OpenAI 创始成员）工作流](https://x.com/karpathy/status/2015883857489522876)
- [Peter Steinberger（OpenClaw 创造者）工作流](https://youtu.be/8lF7HmQ_RgY?t=2582)
- Boris Cherny（Claude Code 创造者）工作流——[13 条技巧](tips/claude-boris-13-tips-03-jan-26.md) · [10 条技巧](tips/claude-boris-10-tips-01-feb-26.md) · [12 条技巧](tips/claude-boris-12-tips-12-feb-26.md) · [2 条技巧](tips/claude-boris-2-tips-25-mar-26.md) · [15 条技巧](tips/claude-boris-15-tips-30-mar-26.md) · [6 条技巧](tips/claude-boris-6-tips-16-apr-26.md) [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny)
- Thariq（Anthropic）工作流——[技能](tips/claude-thariq-tips-17-mar-26.md) · [会话管理](tips/claude-thariq-tips-16-apr-26.md) [![Thariq](!/tags/thariq.svg)](https://x.com/trq212)

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## 🔀 跨模型工作流

通过三种机制把 Claude Code 与其他模型搭配使用——Codex、Gemini、GPT、Kimi、DeepSeek、本地模型：

- **插件**——在 Claude Code 里运行其他模型的 CLI（形如 `/codex:review` 的斜杠命令）
- **MCP**——Claude Code 通过 Model Context Protocol 把其他模型当作工具来调用
- **路由**——把 Claude Code 的 API 端点切换到另一个提供商

方法论：[跨模型（Claude Code + Codex）工作流](development-workflows/cross-model-workflow/cross-model-workflow.md) [![已实现](!/tags/implemented.svg)](development-workflows/cross-model-workflow/cross-model-workflow.md)——手动双终端流程：规划在 Claude 里做，QA 审查在 Codex 里做。

| 名称 | ★ | 类型 | 桥接到 | 用途 |
|------|---|------|------------|--------------|
| [musistudio/claude-code-router](https://github.com/musistudio/claude-code-router) | 34k | 路由 | OpenRouter、DeepSeek、Ollama、Gemini、Kimi、Qwen、Groq 等 | 把 Claude Code 的 API 路由到任何兼容的提供商，可按任务选择模型 |
| [router-for-me/CLIProxyAPI](https://github.com/router-for-me/CLIProxyAPI) | 32k | 路由 | Gemini CLI、Codex、Claude Code、Antigravity | 把各个 CLI 封装成兼容 OpenAI/Gemini/Claude/Codex 的 API 服务 |
| [openai/codex-plugin-cc](https://github.com/openai/codex-plugin-cc) | 18k | 插件 | Codex / GPT-5 | OpenAI 官方插件：在 Claude Code 里使用 `/codex:review`、`/codex:adversarial-review`、`/codex:rescue` |
| [BeehiveInnovations/pal-mcp-server](https://github.com/BeehiveInnovations/pal-mcp-server) | 12k | MCP | Gemini、OpenAI、Azure、Grok、Ollama、OpenRouter（50+ 个模型） | 多模型 MCP 服务器（前身为 `zen-mcp-server`）——把其他模型当作 Claude 的工具来调用 |

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## 🧰 技能合集

主要以精选的 `SKILL.md` 文件库而闻名（不同于上面的完整工作流方法论）的仓库。按星标数降序排列。

| 名称 | ★ | <img src="!/tags/s.svg" height="14"> |
|------|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) | 352k | 30 |
| [anthropics/skills](https://github.com/anthropics/skills) | 210k | 19 |
| [Egonex-AI/Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) | 67k | 8 |
| [scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills) | 61k | 177 |
| [wshobson/agents](https://github.com/wshobson/agents) | 44k | 186 |
| [awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) | 38k | 1,497+（精选列表） |
| [impeccable](https://github.com/pbakaus/impeccable) | 27k | 1（附 7 个设计领域参考） |
| [agent-skills](https://github.com/addyosmani/agent-skills) | 27k | 21 |
| [claude-skills](https://github.com/alirezarezvani/claude-skills) | 15k | 246（横跨 9 个领域） |
| [shanraisshan/draw-json-architecture-skill](https://github.com/shanraisshan/draw-json-architecture-skill) | 3 | 1 |

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## 🤖 agent 合集

主要以子代理定义（`.claude/agents/*.md`）精选库而闻名的仓库。按星标数降序排列。

| 名称 | ★ | <img src="!/tags/a.svg" height="14"> |
|------|---|---|
| [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) | 174k | 283 |
| [VoltAgent/awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents) | 27k | 170（精选列表） |

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## <a id="-tips-and-tricks-84"></a>💡 技巧与窍门（84）

🚫👶 = 不要当保姆

[提示词](#tips-prompting) · [规划](#tips-planning) · [上下文](#tips-context) · [会话](#tips-session) · [CLAUDE.md + .claude/rules](#tips-claudemd) · [agent](#tips-agents) · [命令](#tips-commands) · [技能](#tips-skills) · [钩子](#tips-hooks) · [工作流](#tips-workflows) · [进阶](#tips-workflows-advanced) · [Git / PR](#tips-git-pr) · [调试](#tips-debugging) · [实用工具](#tips-utilities) · [日常](#tips-daily) · [用量 / 限制](#tips-usage)

![社区](!/tags/community.svg)

<a id="tips-prompting"></a>■ **提示词（3）**

| 技巧 | 来源 |
|-----|--------|
| 考验 Claude——“把这些改动狠狠拷问我一遍，没通过你的测试就别建 PR。”或者“向我证明这能行”，并让 Claude 对比 main 分支和你的分支 🚫👶 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742752566632544) |
| 修复结果平庸时——“凭你现在知道的一切，把这版扔掉，去实现那个优雅的方案” 🚫👶 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742752566632544) |
| 大多数 bug Claude 能自己修——把 bug 贴进去，说一声“修复”，别微观管理它怎么修 🚫👶 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742750473720121) |

<a id="tips-planning"></a>■ **规划 / 规格（7）**

| 技巧 | 来源 |
|-----|--------|
| 一律从[计划模式](https://code.claude.com/docs/en/common-workflows)开始 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179845336527000) |
| 先准备一份最小化的规格（spec）或提示词，让 Claude 用 [AskUserQuestion](https://code.claude.com/docs/en/cli-reference) 工具对你进行访谈，然后再开一个新会话来执行这份规格 | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2005315275026260309) |
| 总是制定分阶段、带门禁的计划，每个阶段都安排多个测试（单元、自动化、集成） | [![Dex](!/tags/community-dex.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/videos/claude-dex-mlops-community-24-mar-26.md) [![Video](!/tags/video.svg)](https://youtu.be/YwZR6tc7qYg?t=1032) |
| 把 PRD 拆成能横跨所有层（DB + 服务 + UI）的垂直切片（曳光弹，tracer bullets）——AI 默认按水平分阶段（先 DB 阶段、再 API 阶段、再前端阶段），这会把端到端反馈拖到最后一个阶段。出自 The Pragmatic Programmer 🚫👶 | [![Matt](!/tags/community-matt.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/videos/claude-matt-pocock-24-apr-26.md) [![Video](!/tags/video.svg)](https://youtu.be/-QFHIoCo-Ko) |
| 再开一个 Claude，让它以 staff engineer 的视角审查你的计划，或者用[跨模型](development-workflows/cross-model-workflow/cross-model-workflow.md)来审查 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742745365057733) |
| 在交出工作之前把规格写细、消除歧义——你写得越具体，输出就越好 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742752566632544) |
| 原型 > PRD——直接做 20-30 个版本而不是写规格，构建成本很低，所以要多试 | [![Boris](!/tags/boris-cherny.svg)](https://youtu.be/julbw1JuAz0?t=3630) [![Video](!/tags/video.svg)](https://youtu.be/julbw1JuAz0?t=3630) |

<a id="tips-context"></a>■ **上下文（5）**

| 技巧 | 来源 |
|-----|--------|
| 在 1M 上下文模型上，上下文退化（context rot）大约在 ~300-400k token 时开始——对智力敏感的工作，别让会话漂过这条线 | [![Thariq](!/tags/thariq.svg)](tips/claude-thariq-tips-16-apr-26.md) |
| “变笨区”大约在上下文用到 ~40% 时出现——“你会碰到结果开始变差的那个点”。新手：“争取保持在 40% 以下，到了 60% 就该考虑收尾”。老手：“坚决压在 30% 以下”——只有简单任务才推到 60%。切换任务时用 [/compact](https://code.claude.com/docs/en/interactive-mode) 或 [/clear](https://code.claude.com/docs/en/cli-reference) 手动重置 | [![Dex](!/tags/community-dex.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/videos/claude-dex-mlops-community-24-mar-26.md) [![Video](!/tags/video.svg)](https://youtu.be/YwZR6tc7qYg?t=1541) |
| 回退优于修补——双击 Esc 或用 [/rewind](https://code.claude.com/docs/en/checkpointing) 回到失败尝试之前，带着学到的东西重新提示，别让失败的尝试和补丁污染上下文 🚫👶 | [![Thariq](!/tags/thariq.svg)](tips/claude-thariq-tips-16-apr-26.md) |
| [/compact](https://code.claude.com/docs/en/interactive-mode) 带上一句提示（/compact 专注 auth 重构，丢弃测试调试的内容）胜过等自动压缩触发——由于上下文退化，自动压缩那一刻正是模型最不聪明的时刻 | [![Thariq](!/tags/thariq.svg)](tips/claude-thariq-tips-16-apr-26.md) |
| 用子代理做上下文管理——问问自己“这个工具输出之后还会用到吗，还是只需要结论？”——20 次文件读取 + 12 次 grep + 3 条死路都留在子上下文里，只有最终报告返回 🚫👶 | [![Thariq](!/tags/thariq.svg)](tips/claude-thariq-tips-16-apr-26.md) |

<a id="tips-session"></a>■ **会话管理（6）**

| 技巧 | 来源 |
|-----|--------|
| 每一轮都是一个分支点——Claude 结束一轮后，按需要保留多少已有上下文，在 Continue、/rewind、/clear、/compact 或子代理之间做选择 | [![Thariq](!/tags/thariq.svg)](tips/claude-thariq-tips-16-apr-26.md) |
| 新任务 = 新会话——相关任务（比如为刚做完的东西写文档）可以复用上下文图省事，但真正的新任务值得开一个全新会话 | [![Thariq](!/tags/thariq.svg)](tips/claude-thariq-tips-16-apr-26.md) |
| 回退前先用“从这里开始总结”，让 Claude 写一份交接说明——就像未来的 Claude 留给上一轮自己的便条 | [![Thariq](!/tags/thariq.svg)](tips/claude-thariq-tips-16-apr-26.md) |
| /compact 与 /clear 的取舍——compact 有损但对保持势头友好（任务中途，细节模糊点没关系）；/clear 加简报更费事，但你能精确控制要带走什么（下一步风险高时用） | [![Thariq](!/tags/thariq.svg)](tips/claude-thariq-tips-16-apr-26.md) |
| 长时间会话用 recaps——对 Claude 做了什么、接下来做什么的简短摘要，隔几分钟或几小时回来时很有用。在 /config 里用 recaps 开关关掉 | [![Boris](!/tags/boris-cherny.svg)](tips/claude-boris-6-tips-16-apr-26.md) |
| 给重要的会话 [/rename](https://code.claude.com/docs/en/cli-reference)（例如 [TODO - 重构任务]），之后用 [/resume](https://code.claude.com/docs/en/cli-reference) 继续跑——同时开多个 Claude 时给每个实例都贴上标签 | [![Cat](!/tags/cat-wu.svg)](https://every.to/podcast/how-to-use-claude-code-like-the-people-who-built-it) |

<a id="tips-claudemd"></a>■ **CLAUDE.md + .claude/rules（8）**

| 技巧 | 来源 |
|-----|--------|
| [CLAUDE.md](https://code.claude.com/docs/en/memory) 每个文件的目标应控制在 [200 行](https://code.claude.com/docs/en/memory#write-effective-instructions)以内。[humanlayer 只有 60 行](https://www.humanlayer.dev/blog/writing-a-good-claude-md)（[仍不是 100% 有保证](https://www.reddit.com/r/ClaudeCode/comments/1qn9pb9/claudemd_says_must_use_agent_claude_ignores_it_80/)） | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179840848597422) [![Dex](!/tags/community-dex.svg)](https://www.humanlayer.dev/blog/writing-a-good-claude-md) |
| .claude/rules/*.md 会像 CLAUDE.md 一样自动加载进每个会话——加上 paths: YAML frontmatter 可以变成懒加载，只在 Claude 碰到匹配 glob 的文件时才载入 | [![Claude](!/tags/claude.svg)](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/) |
| 把领域专属的 CLAUDE.md 规则包进 [\<important if="..."\> 标签](https://www.hlyr.dev/blog/stop-claude-from-ignoring-your-claude-md) 里，免得文件变长后 Claude 开始忽略它们 | [![Dex](!/tags/community-dex.svg)](https://www.hlyr.dev/blog/stop-claude-from-ignoring-your-claude-md) |
| 在 monorepo 里使用[多个 CLAUDE.md](best-practice/claude-memory.md)——祖先和后代目录都会加载 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2016339448863355206) |
| 用 [.claude/rules/](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/) 拆分过长的指令 | [![Claude](!/tags/claude.svg)](https://code.claude.com/docs/en/memory#organize-rules-with-claude/rules/) |
| 任何开发者都应该能启动 Claude、说一句“跑一下测试”就一次成功——如果做不到，说明你的 CLAUDE.md 缺少关键的安装/构建/测试命令 | [![Dex](!/tags/community-dex.svg)](https://x.com/dexhorthy/status/2034713765401551053) |
| 保持代码库干净、把迁移做完——迁移到一半的框架会让模型困惑，可能选错模式 | [![Boris](!/tags/boris-cherny.svg)](https://youtu.be/julbw1JuAz0?t=1112) [![Video](!/tags/video.svg)](https://youtu.be/julbw1JuAz0?t=1112) |
| 用 [settings.json](best-practice/claude-settings.md) 承载由 harness 强制的行为（署名、权限、模型）——attribution.commit: "" 是确定性的，就别把"NEVER add Co-Authored-By"写进 CLAUDE.md 了 | [![davila7](!/tags/community-davila7.svg)](https://x.com/dani_avila7/status/2036182734310195550) |

<a id="tips-agents"></a><img src="!/tags/a.svg" height="14"> **agent（4）**

| 技巧 | 来源 |
|-----|--------|
| 为具体功能配置专门的[子代理（subagent）](https://code.claude.com/docs/en/sub-agents)（额外上下文），搭配[技能（skill）](https://code.claude.com/docs/en/skills)（渐进式披露），而不是泛泛的 qa、backend engineer | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179850139000872) |
| 说一句“用子代理”，就等于给问题投入更多算力——把任务卸载出去，让主上下文保持干净专注 🚫👶 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742755737555434) |
| 用 [tmux 上的 agent 团队](https://code.claude.com/docs/en/agent-teams)和 [git worktrees](https://x.com/bcherny/status/2025007393290272904)并行开发 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2025007393290272904) |
| 善用[测试时算力（test time compute）](https://code.claude.com/docs/en/sub-agents)——相互独立的上下文窗口能让结果更好；一个 agent 可以引入 bug，另一个（同一个模型）把它们找出来 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2031151689219321886) |

<a id="tips-commands"></a><img src="!/tags/c.svg" height="14"> **命令（3）**

| 技巧 | 来源 |
|-----|--------|
| 在你的工作流里用[命令](https://code.claude.com/docs/en/skills)，而不是[子代理](https://code.claude.com/docs/en/sub-agents) | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179847949500714) |
| 每天要做很多次的“内循环”工作流，都用[斜杠命令](https://code.claude.com/docs/en/skills)——省掉重复打提示词；命令放在 .claude/commands/ 里并提交进 git | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179847949500714) |
| 一天要做不止一次的事，就做成[技能](https://code.claude.com/docs/en/skills)或[命令](https://code.claude.com/docs/en/skills)——比如 /techdebt、context-dump、analytics 这类命令 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742748984742078) |

<a id="tips-skills"></a><img src="!/tags/s.svg" height="14"> **技能（9）**

| 技巧 | 来源 |
|-----|--------|
| 用 [context: fork](https://code.claude.com/docs/en/skills) 在隔离的子代理里运行技能——主上下文只看到最终结果，看不到中间的工具调用。agent 字段可以指定子代理类型 | [![Lydia](!/tags/lydia.svg)](https://x.com/lydiahallie/status/2033603164398883042) |
| 在 monorepo 里使用[子文件夹中的技能](reports/claude-skills-for-larger-mono-repos.md) | [![Claude](!/tags/claude.svg)](https://code.claude.com/docs/en/skills) |
| 技能是文件夹而不是单个文件——用 references/、scripts/、examples/ 子目录实现[渐进式披露（progressive disclosure）](https://code.claude.com/docs/en/skills) | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 在每个技能里建一个 Gotchas（坑点）小节——这是信号密度最高的内容，随时间不断补上 Claude 的失败点 | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 技能的 description 字段是触发器，不是摘要——要写给模型看（“我什么时候该被触发？”） | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 不要在技能里写显而易见的废话——专注写那些能把 Claude 推离默认行为的内容 🚫👶 | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 不要在技能里替 Claude 铺死每一步——给目标和约束，而不是规定死的分步指令 🚫👶 | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 把脚本和库放进技能里，让 Claude 做组合拼装，而不是重造样板代码 | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 在 SKILL.md 里嵌入 !command，把动态 shell 输出注入提示词——Claude 在技能被调用时执行它，模型只看到结果 | [![Lydia](!/tags/lydia.svg)](https://x.com/lydiahallie/status/2034337963820327017) |

<a id="tips-hooks"></a>■ **钩子（5）**

| 技巧 | 来源 |
|-----|--------|
| 在技能里用[按需钩子（on-demand hooks）](https://code.claude.com/docs/en/skills)——/careful 拦截破坏性命令，/freeze 拦截目录之外的编辑 | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 用 PreToolUse 钩子[统计技能使用情况](https://code.claude.com/docs/en/skills)，找出最受欢迎或很少被触发的技能 | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 用 [PostToolUse 钩子](https://code.claude.com/docs/en/hooks)自动格式化代码——Claude 生成的代码格式已经不错，钩子负责最后那 10%，避免 CI 挂掉 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179852047335529) |
| 通过钩子把[权限确认提示](https://code.claude.com/docs/en/hooks)交给 Opus 处理——让它扫描攻击并自动放行安全的请求 🚫👶 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742755737555434) |
| 用 [Stop 钩子](https://code.claude.com/docs/en/hooks)在一轮结束时推动 Claude 继续干下去，或者验证自己的工作 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2021701059253874861) |

<a id="tips-workflows"></a>■ **工作流（5）**

| 技巧 | 来源 |
|-----|--------|
| 用 [/model](https://code.claude.com/docs/en/model-config) 选模型和推理档位，[/context](https://code.claude.com/docs/en/interactive-mode) 看上下文占用，[/usage](https://code.claude.com/docs/en/costs) 查套餐限额，[/extra-usage](https://code.claude.com/docs/en/interactive-mode) 配置超额计费，[/config](https://code.claude.com/docs/en/settings) 改设置——计划模式用 Opus、写代码用 Sonnet，两头的好处都拿到 | [![Cat](!/tags/cat-wu.svg)](https://x.com/_catwu/status/1955694117264261609) |
| 在 [/config](https://code.claude.com/docs/en/settings) 里始终把[思考模式](https://code.claude.com/docs/en/model-config)设为 true（能看到推理过程）、[输出风格](https://code.claude.com/docs/en/output-styles)设为 Explanatory（能看到带 ★ Insight 框的详细输出），更好理解 Claude 的决策 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179838864666847) |
| 在提示词里用 ultrathink 关键词来换取[高 effort 的推理](https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking#tips-and-best-practices) | [![Claude](!/tags/claude.svg)](https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking#tips-and-best-practices) |
| /focus 模式隐藏全部中间过程，只显示最终结果——放心让模型自己跑对的命令，你只看结果（用 /focus 切换） | [![Boris](!/tags/boris-cherny.svg)](tips/claude-boris-6-tips-16-apr-26.md) |
| 用 Opus 4.7 的自适应思考来调 effort 级别——low 换速度和更少 token，max 换最强智力（滑块：low · medium · high · xhigh · max） | [![Boris](!/tags/boris-cherny.svg)](tips/claude-boris-6-tips-16-apr-26.md) |

<a id="tips-workflows-advanced"></a>■ **工作流进阶（9）**

| 技巧 | 来源 |
|-----|--------|
| 多用 ASCII 图来理解你的架构 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742759218794768) |
| 用 [/loop](https://code.claude.com/docs/en/scheduled-tasks) 做本地周期性监控（最长 30 天） · 用 [/schedule](https://code.claude.com/docs/en/routines) 做云端周期性任务，你的机器关机也在跑 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2038454341884154269) |
| 用 [Ralph Wiggum 插件](https://github.com/shanraisshan/ralph-wiggum-self-evolving-loop)跑长时间的自主任务 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179858435281082) |
| 用带通配符语法的 [/permissions](https://code.claude.com/docs/en/permissions)（Bash(npm run *), Edit(/docs/**)）来代替 dangerously-skip-permissions | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2007179854077407667) |
| 用 [/sandbox](https://code.claude.com/docs/en/sandboxing) 借助文件和网络隔离减少权限确认提示——内部实测减少了 84% | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2021700506465579443) [![Cat](!/tags/cat-wu.svg)](https://creatoreconomy.so/p/inside-claude-code-how-an-ai-native-actually-works-cat-wu) |
| 投入打磨[产品验证](https://code.claude.com/docs/en/skills)类技能（signup-flow-driver、checkout-verifier）——值得花一周时间做到完善 | [![Thariq](!/tags/thariq.svg)](https://x.com/trq212/status/2033949937936085378) |
| 用[自动模式（auto mode）](https://code.claude.com/docs/en/permission-modes#eliminate-permission-prompts-with-auto-mode)代替 dangerously-skip-permissions——由基于模型的分类器判断每条命令是否安全，安全就自动批准，有风险就暂停询问。Shift+Tab 在 Ask → Plan → Auto 模式间循环切换 🚫👶 | [![Boris](!/tags/boris-cherny.svg)](tips/claude-boris-6-tips-16-apr-26.md) |
| 用 /less-permission-prompts 技能扫描会话历史，找出反复触发确认的安全 bash/MCP 命令，拿到一份推荐的允许列表粘贴进[设置](best-practice/claude-settings.md) | [![Boris](!/tags/boris-cherny.svg)](tips/claude-boris-6-tips-16-apr-26.md) |
| 做一个 /go 技能：（1）通过 bash/浏览器/computer use 做端到端测试（2）跑 /simplify（3）提交 PR——这样你回来时就知道代码能跑 🚫👶 | [![Boris](!/tags/boris-cherny.svg)](tips/claude-boris-6-tips-16-apr-26.md) |

<a id="tips-git-pr"></a>■ **Git / PR（5）**

| 技巧 | 来源 |
|-----|--------|
| 让 PR 小而聚焦——[p50 为 118 行](tips/claude-boris-2-tips-25-mar-26.md)（一天 141 个 PR、改动 45K 行），每个 PR 只做一个功能，审查和回退都更容易 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2038552880018538749) |
| PR 一律用 [squash merge](tips/claude-boris-2-tips-25-mar-26.md)——历史干净线性，每个功能一个 commit，git revert 和 git bisect 都方便 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2038552880018538749) |
| 勤提交——尽量每小时至少提交一次，任务一完成就提交 | ![Shayan](!/tags/community-shayan.svg) |
| 在同事的 PR 上 [@claude](https://github.com/apps/claude)，为反复出现的审查意见自动生成 lint 规则——把自己从代码审查里自动化掉 🚫👶 | [![Boris](!/tags/boris-cherny.svg)](https://youtu.be/julbw1JuAz0?t=2715) [![Video](!/tags/video.svg)](https://youtu.be/julbw1JuAz0?t=2715) |
| 用 [/code-review](https://code.claude.com/docs/en/code-review) 做多 agent 的 PR 分析——合并前抓住 bug、安全漏洞和回归 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2031089411820228645) |

<a id="tips-debugging"></a>■ **调试（6）**

| 技巧 | 来源 |
|-----|--------|
| 养成习惯：一遇到卡住的问题就截图发给 Claude | ![Shayan](!/tags/community-shayan.svg) |
| 用 MCP（[Claude in Chrome](https://code.claude.com/docs/en/chrome)、[Playwright](https://github.com/microsoft/playwright-mcp)、[Chrome DevTools](https://developer.chrome.com/blog/chrome-devtools-mcp)）让 claude 自己看到 chrome 控制台日志 | [![Claude](!/tags/claude.svg)](https://code.claude.com/docs/en/chrome) |
| 总是让 claude 把你想看日志的终端作为后台任务来跑，调试更方便 | ![Shayan](!/tags/community-shayan.svg) |
| 用 [/doctor](https://code.claude.com/docs/en/cli-reference) 诊断安装、认证和配置问题 | ![Shayan](!/tags/community-shayan.svg) |
| 用[跨模型](development-workflows/cross-model-workflow/cross-model-workflow.md)做 QA——比如用 [Codex](https://github.com/shanraisshan/codex-cli-best-practice) 审查计划和实现 | ![Shayan](!/tags/community-shayan.svg) |
| agentic 搜索（glob + grep）胜过 RAG——Claude Code 试过又放弃了向量数据库，因为代码会漂移失同步、权限又复杂 | [![Boris](!/tags/boris-cherny.svg)](https://youtu.be/julbw1JuAz0?t=3095) [![Video](!/tags/video.svg)](https://youtu.be/julbw1JuAz0?t=3095) |

<a id="tips-utilities"></a>■ **实用工具（5）**

| 技巧 | 来源 |
|-----|--------|
| 用 [iTerm](https://iterm2.com/)/[Ghostty](https://ghostty.org/)/[tmux](https://github.com/tmux/tmux) 终端而不是 IDE（[VS Code](https://code.visualstudio.com/)/[Cursor](https://www.cursor.com/)） | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2017742753971769626) |
| 用 [/voice](https://code.claude.com/docs/en/voice-dictation) 或 [Wispr Flow](https://wisprflow.ai) 语音输入提示词（效率 10 倍） | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2038454362226467112) |
| [claude-code-hooks](https://github.com/shanraisshan/claude-code-hooks) 用于查看 claude 的反馈 | ![Shayan](!/tags/community-shayan.svg) |
| [状态栏（status line）](https://github.com/shanraisshan/claude-code-status-line)用于感知上下文、快速压缩 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2021700784019452195) ![Shayan](!/tags/community-shayan.svg) |
| 探索 [settings.json](best-practice/claude-settings.md) 里的各种特性，比如 [计划与记忆目录](best-practice/claude-settings.md#plans--memory-directories)、[Spinner 动词](best-practice/claude-settings.md#display--ux)，打造个性化体验 | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny/status/2021701145023197516) |

<a id="tips-daily"></a>■ **日常（2）**

| 技巧 | 来源 |
|-----|--------|
| 每天[更新](https://code.claude.com/docs/en/setup) Claude Code | ![Shayan](!/tags/community-shayan.svg) |
| 以阅读 [changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md) 开启一天 | ![Shayan](!/tags/community-shayan.svg) |

<a id="tips-usage"></a>■ **用量 / 限制（2）**

| 技巧 | 来源 |
|-----|--------|
| 撞到限额了？付款前先看看 Settings → Usage → "Reset for free"——Anthropic 偶尔会免费给[限额重置](reports/claude-usage-and-rate-limits.md#limit-resets--free-refills)（新功能上线、补偿性重置），而且在网页上重置也能解锁 Claude Code | ![Shayan](!/tags/community-shayan.svg) [![Video](!/tags/video.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/video-studio/2026-11-11-weekly-limit-reset-tip/weekly-limit-reset-tip.mp4) |
| Max 或 Ultra 用户可在 Settings → Billing 关联 Console 组织，领取[每月 API 额度](reports/claude-usage-and-rate-limits.md#monthly-api-credits-max-ultra-team)（$100 / $200）——它覆盖 API 和 Agent SDK，不覆盖 Claude Code 用量，也不能滚存到下月 | ![Shayan](!/tags/community-shayan.svg) [![Video](!/tags/video.svg)](https://github.com/shanraisshan/claude-code-best-practice/blob/main/video-studio/2026-11-11-weekly-limit-reset-tip/weekly-limit-reset-tip.mp4) |

![Boris Cherny + Team](!/tags/claude.svg)

| 文章 / 推文 | 来源 |
|-----------------|--------|
| [用好 Opus 4.7 的 6 条技巧（Boris） \| 16/Apr/26](tips/claude-boris-6-tips-16-apr-26.md) | [推文](https://x.com/bcherny) |
| [会话管理与 1M 上下文（Thariq） \| 16/Apr/26](tips/claude-thariq-tips-16-apr-26.md) | [推文](https://x.com/trq212) |
| [Claude Code 的 15 个隐藏且未被充分利用的功能（Boris） \| 30/Mar/26](tips/claude-boris-15-tips-30-mar-26.md) | [推文](https://x.com/bcherny/status/2038454336355999749) |
| [Squash 合并与 PR 规模分布（Boris） \| 25/Mar/26](tips/claude-boris-2-tips-25-mar-26.md) | [推文](https://x.com/bcherny/status/2038552880018538749) |
| [构建 Claude Code 的经验：我们如何使用技能（Thariq） \| 17/Mar/26](tips/claude-thariq-tips-17-mar-26.md) | [文章](https://x.com/trq212/status/2033949937936085378) |
| [代码审查与测试时算力（Boris） \| 10/Mar/26](tips/claude-boris-2-tips-10-mar-26.md) | [推文](https://x.com/bcherny/status/2031089411820228645) |
| /loop——给最长 3 天的周期性任务排期（Boris） \| 07 Mar 2026 | [推文](https://x.com/bcherny/status/2030193932404150413) |
| AskUserQuestion + ASCII Markdowns（Thariq） \| 28 Feb 2026 | [推文](https://x.com/trq212/status/2027543858289250472) |
| 像 agent 一样观察——构建 Claude Code 的心得（Thariq） \| 28 Feb 2026 | [文章](https://x.com/trq212/status/2027463795355095314) |
| Git Worktrees——boris 使用它的 5 种方式 \| 21 Feb 2026 | [推文](https://x.com/bcherny/status/2025007393290272904) |
| 构建 Claude Code 的经验：提示词缓存（prompt caching）就是一切（Thariq） \| 20 Feb 2026 | [文章](https://x.com/trq212/status/2024574133011673516) |
| [大家定制自己 claude 的 12 种方式（Boris） \| 12/Feb/26](tips/claude-boris-12-tips-12-feb-26.md) | [推文](https://x.com/bcherny/status/2021699851499798911) |
| [团队使用 Claude Code 的 10 条技巧（Boris） \| 01/Feb/26](tips/claude-boris-10-tips-01-feb-26.md) | [推文](https://x.com/bcherny/status/2017742741636321619) |
| [我怎么用 Claude Code——来自我出奇朴素配置的 13 条技巧（Boris） \| 03/Jan/26](tips/claude-boris-13-tips-03-jan-26.md) | [推文](https://x.com/bcherny/status/2007179832300581177) |
| 让 Claude 用 AskUserQuestion 工具对你做访谈（Thariq） \| 28/Dec/25 | [推文](https://x.com/trq212/status/2005315275026260309) |
| 始终使用计划模式，给 Claude 验证手段，用 /code-review（Boris） \| 27/Dec/25 | [推文](https://x.com/bcherny/status/2004711722926616680) |

#### 来自 Claude Code CLI 二进制的技巧

[Spinner Verbs 与技巧（提取自 CLI 二进制 v2.1.121）](https://github.com/shanraisshan/claude-code-best-practice/blob/main/reports/claude-spinner-verbs-and-tips.md)

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## 🎬 视频 / 播客

| 视频 / 播客 | 来源 | YouTube |
|-----------------|--------|--------|
| 从 vibe coding 到 agentic engineering（Andrej） \| 02 May 2026 \| AI Engineer | [![Karpathy](!/tags/community-karpathy.svg)](https://x.com/karpathy) | [YouTube](https://www.youtube.com/watch?v=96jN2OCOfLs) |
| 全流程演示：AI 编码工作流（Matt） \| 24 Apr 2026 \| Matt Pocock | [![Matt](!/tags/community-matt.svg)](https://x.com/mattpocockuk) | [YouTube](https://youtu.be/-QFHIoCo-Ko) |
| 我们对“调研-规划-实现”全都理解错了（Dex） \| 24 Mar 2026 \| MLOps Community | [![Dex](!/tags/community-dex.svg)](https://x.com/daborhyde) | [YouTube](https://youtu.be/YwZR6tc7qYg) |
| 与 Boris Cherny 一起构建 Claude Code（Boris） \| 04 Mar 2026 \| The Pragmatic Engineer | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/julbw1JuAz0) |
| Claude Code 负责人：编程被解决之后会怎样（Boris） \| 19 Feb 2026 \| Lenny's Podcast | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/We7BZVKbCVw) |
| 与创造者 Boris Cherny 走进 Claude Code（Boris） \| 17 Feb 2026 \| Y Combinator | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/PQU9o_5rHC4) |
| Boris Cherny（Claude Code 创造者）谈成就他职业生涯的东西（Boris） \| 15 Dec 2025 \| Ryan Peterman | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/AmdLVWMdjOk) |
| Claude Code 的秘密：来自打造它的工程师（Cat） \| 29 Oct 2025 \| Every | [![Boris](!/tags/boris-cherny.svg)](https://x.com/bcherny) | [YouTube](https://youtu.be/IDSAMqip6ms) |

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## <a id="-subscribe"></a>🔔 订阅

| 来源 | 名称 | 徽章 |
|--------|------|-------|
| ![Reddit](https://img.shields.io/badge/-FF4500?style=flat&logo=reddit&logoColor=white) | [r/ClaudeAI](https://www.reddit.com/r/ClaudeAI/), [r/ClaudeCode](https://www.reddit.com/r/ClaudeCode/), [r/Anthropic](https://www.reddit.com/r/Anthropic/) | ![Boris + Team](!/tags/claude.svg) |
| ![X](https://img.shields.io/badge/-000?style=flat&logo=x&logoColor=white) | [Claude](https://x.com/claudeai), [Claude Devs](https://x.com/ClaudeDevs), [Anthropic](https://x.com/AnthropicAI), [Boris](https://x.com/bcherny), [Thariq](https://x.com/trq212), [Cat](https://x.com/_catwu), [Lydia](https://x.com/lydiahallie), [Noah](https://x.com/noahzweben), [Anthony](https://x.com/amorriscode), [Alex](https://x.com/alexalbert__), [Kenneth](https://x.com/neilhtennek) | ![Boris + Team](!/tags/claude.svg) |
| ![X](https://img.shields.io/badge/-000?style=flat&logo=x&logoColor=white) | [Jesse Kriss](https://x.com/obra) ([Superpowers](https://github.com/obra/superpowers)), [Affaan Mustafa](https://x.com/affaanmustafa) ([ECC](https://github.com/affaan-m/everything-claude-code)), [Garry Tan](https://x.com/garrytan) ([gstack](https://github.com/garrytan/gstack)), [Dex Horthy](https://x.com/dexhorthy) ([HumanLayer](https://github.com/humanlayer/humanlayer)), [Kieran Klaassen](https://x.com/kieranklaassen) ([Compound Eng](https://github.com/EveryInc/compound-engineering-plugin)), [Tabish Gilani](https://x.com/0xTab) ([OpenSpec](https://github.com/Fission-AI/OpenSpec)), [Brian McAdams](https://x.com/BMadCode) ([BMAD](https://github.com/bmad-code-org/BMAD-METHOD)), [Lex Christopherson](https://x.com/official_taches) ([GSD](https://github.com/gsd-build/get-shit-done)), [Matt Pocock](https://x.com/mattpocockuk) ([Skills](https://github.com/mattpocock/skills)), [Dani Avila](https://x.com/dani_avila7) ([CC Templates](https://github.com/davila7/claude-code-templates)), [Dan Shipper](https://x.com/danshipper) ([Every](https://every.to/)), [Andrej Karpathy](https://x.com/karpathy) ([AutoResearch](https://x.com/karpathy/status/2015883857489522876)), [Peter Steinberger](https://x.com/steipete) ([OpenClaw](https://x.com/openclaw)), [Sigrid Jin](https://x.com/realsigridjin) ([claw-code](https://github.com/ultraworkers/claw-code)), [Yeachan Heo](https://x.com/bellman_ych) ([oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode)) | ![Community](!/tags/community.svg) |
| ![YouTube](https://img.shields.io/badge/-F00?style=flat&logo=youtube&logoColor=white) | [Anthropic](https://www.youtube.com/@anthropic-ai) | ![Boris + Team](!/tags/claude.svg) |
| ![YouTube](https://img.shields.io/badge/-F00?style=flat&logo=youtube&logoColor=white) | [Lenny's Podcast](https://www.youtube.com/@LennysPodcast), [Y Combinator](https://www.youtube.com/@ycombinator), [The Pragmatic Engineer](https://www.youtube.com/@pragmaticengineer), [Ryan Peterman](https://www.youtube.com/@ryanlpeterman), [Every](https://www.youtube.com/@every_media), [MLOps Community](https://www.youtube.com/@MLOps) | ![Community](!/tags/community.svg) |

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## ☠️ 创业公司 / 商业产品

| Claude | 取代了 |
|-|-|
|[**代码审查**](https://code.claude.com/docs/en/code-review)|[Greptile](https://greptile.com), [CodeRabbit](https://coderabbit.ai), [Devin Review](https://devin.ai), [OpenDiff](https://opendiff.com), [Cursor BugBot](https://bugbot.dev)|
|[**语音听写**](https://code.claude.com/docs/en/voice-dictation)|[Wispr Flow](https://wisprflow.ai), [SuperWhisper](https://superwhisper.com/)|
|[**远程控制**](https://code.claude.com/docs/en/remote-control)|[OpenClaw](https://openclaw.ai/)
|[**Claude in Chrome**](https://code.claude.com/docs/en/chrome)|[Playwright MCP](https://github.com/microsoft/playwright-mcp), [Chrome DevTools MCP](https://developer.chrome.com/blog/chrome-devtools-mcp)|
|[**电脑操作**](https://docs.anthropic.com/en/docs/agents-and-tools/computer-use)|[OpenAI CUA](https://openai.com/index/computer-using-agent/)|
|[**Cowork**](https://claude.com/blog/cowork-research-preview)|[ChatGPT Agent](https://openai.com/chatgpt/agent/), [Perplexity Computer](https://www.perplexity.ai/computer/), [Manus](https://manus.im)|
|[**任务**](https://x.com/trq212/status/2014480496013803643)|[Beads](https://github.com/steveyegge/beads)
|[**计划模式**](https://code.claude.com/docs/en/common-workflows)|[Agent OS](https://github.com/buildermethods/agent-os)|
|[**设计**](https://claude.com/design)|[Figma](https://figma.com), [Framer](https://framer.com), [Sketch](https://sketch.com), [v0](https://v0.dev)|
|[**Agent SDK**](https://code.claude.com/docs/en/agent-sdk/overview)|[LangChain](https://langchain.com), [LangGraph](https://www.langchain.com/langgraph), [CrewAI](https://www.crewai.com), [AutoGen](https://github.com/microsoft/autogen), [OpenAI Assistants API](https://platform.openai.com/docs/assistants/overview)|
|[**技能 / 插件**](https://code.claude.com/docs/en/plugins)|YC 的 AI 套壳创业公司（[reddit](https://reddit.com/r/ClaudeAI/comments/1r6bh4d/claude_code_skills_are_basically_yc_ai_startup/)）|

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

<a id="billion-dollar-questions"></a>
![十亿美元级的问题](!/tags/billion-dollar-questions.svg)

*如果你有答案，欢迎到[上游仓库](https://github.com/shanraisshan/claude-code-best-practice/issues)告诉作者。*

**记忆与指令（4）**

1. CLAUDE.md 里到底该放什么——又该不放什么？
2. 如果已经有 CLAUDE.md 了，还需要单独的 constitution.md 或 rules.md 吗？
3. CLAUDE.md 应该多久更新一次？怎么判断它已经过时？
4. 为什么 Claude 仍然无视 CLAUDE.md 的指令——即使全大写写着 MUST？([reddit](https://reddit.com/r/ClaudeCode/comments/1qn9pb9/claudemd_says_must_use_agent_claude_ignores_it_80/))

**agent、技能与工作流（6）**

1. 什么时候该用命令、什么时候该用 agent、什么时候该用技能——什么时候原生 Claude Code 反而更好？
2. 随着模型进步，你的 agent、命令和工作流应该多久更新一次？
3. 该配一个通用的子代理，还是按功能/角色专设的 agent？给子代理写详细人设能提升质量吗？面向研究/视觉的“完美人设提示词”长什么样？
4. 该依赖 Claude Code 内置的计划模式——还是自建一个能强制执行团队工作流的规划命令/agent？
5. 如果你有一个个人技能（比如带着你编码风格的 /implement），如何在不冲突的前提下融入社区技能（比如 /simplify）——它们打架时听谁的？
6. 我们到了吗？能不能把现有代码库转成规格（spec），删掉代码，让 AI 仅凭这些规格重新生成一模一样的代码？

**规格与文档（3）**

1. 仓库里的每个功能都应该有一份 markdown 规格文件吗？
2. 规格要多久更新一次，才不会在实现新功能时变得过时？
3. 实现新功能时，如何处理它对其他功能规格的连锁影响？

### 🤔 [代码还重要吗？](https://github.com/shanraisshan/agentic-engineering)

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

## 报告

<p align="center">
  <a href="reports/claude-agent-sdk-vs-cli-system-prompts.md"><img src="https://img.shields.io/badge/Agent_SDK_vs_CLI-555?style=for-the-badge" alt="Agent SDK vs CLI"></a>
  <a href="reports/claude-in-chrome-v-chrome-devtools-mcp.md"><img src="https://img.shields.io/badge/Browser_Automation_MCP-555?style=for-the-badge" alt="Browser Automation MCP"></a>
  <a href="reports/claude-global-vs-project-settings.md"><img src="https://img.shields.io/badge/Global_vs_Project_Settings-555?style=for-the-badge" alt="Global vs Project Settings"></a>
  <a href="reports/claude-skills-for-larger-mono-repos.md"><img src="https://img.shields.io/badge/Skills_in_Monorepos-555?style=for-the-badge" alt="Skills in Monorepos"></a>
  <br>
  <a href="reports/claude-agent-memory.md"><img src="https://img.shields.io/badge/Agent_Memory-555?style=for-the-badge" alt="Agent Memory"></a>
  <a href="reports/claude-advanced-tool-use.md"><img src="https://img.shields.io/badge/Advanced_Tool_Use-555?style=for-the-badge" alt="Advanced Tool Use"></a>
  <a href="reports/claude-usage-and-rate-limits.md"><img src="https://img.shields.io/badge/Usage_&_Rate_Limits-555?style=for-the-badge" alt="Usage & Rate Limits"></a>
  <a href="reports/claude-agent-command-skill.md"><img src="https://img.shields.io/badge/Agents_vs_Commands_vs_Skills-555?style=for-the-badge" alt="Agents vs Commands vs Skills"></a>
  <br>
  <a href="reports/llm-day-to-day-degradation.md"><img src="https://img.shields.io/badge/LLM_Degradation-555?style=for-the-badge" alt="LLM Degradation"></a>
  <a href="reports/why-harness-is-important.md"><img src="https://img.shields.io/badge/Why_Harness_is_Important-555?style=for-the-badge" alt="Why Harness is Important"></a>
  <a href="https://github.com/shanraisshan/claude-code-best-practice/blob/main/reports/claude-spinner-verbs-and-tips.md"><img src="https://img.shields.io/badge/Spinner_Verbs_&_Tips-555?style=for-the-badge" alt="Spinner Verbs & Tips"></a>
</p>

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

<a id="how-to-use"></a>

## <img src="!/tags/how-to-use-hd.svg" alt="How to Use">

跟着下面这些步骤，把本仓库的价值榨到最大：

1. **把本仓库当成一门课程来读，而不是当成一个工作流或技能。** 它首先是参考资料；后面你才会真正运行起来。
2. **别把 Claude 当聊天机器人。** 学会这些原语——agent、命令、技能、钩子——再把它们组装成你自己的工作流。
3. **运行 [`/weather-orchestrator`](orchestration-workflow/orchestration-workflow.md)**，看一个完整的命令 → agent → 技能流程。任何开发工作流都可以拿它当模板，从规划到交付。
4. **工作时留意自定义钩子音效。** 它们的实现在专门的 [Claude Code Hooks 仓库](https://github.com/shanraisshan/claude-code-hooks)里；[Agent Teams](implementation/claude-agent-teams-implementation.md) 等其他模式则随本仓库的 `implementation/` 目录一起提供。
5. 从 [🔥 热门](#-hot)子表**学习进阶主题及其实现**——比如 [Ralph Wiggum 自进化循环](https://github.com/shanraisshan/ralph-wiggum-self-evolving-loop)就是一个完整可运行的仓库，克隆下来就能端到端看到其中一种模式。
6. **在你自己的项目里让 Claude 去读[技巧与窍门](#-tips-and-tricks-84)一节**，请它提出修改建议——尤其是如何重构你的 `CLAUDE.md`。每条技巧都来自 Claude 团队或社区。
7. **订阅[订阅一节](#-subscribe)里的 Reddit 和 YouTube 频道**，跟上社区动态。

**🎬 视频**

<a href="https://www.youtube.com/watch?v=AkAhkalkRY4"><img src="!/thumbnail/video-1.png" alt="Watch on YouTube" width="240"></a>
<a href="https://youtu.be/lPjhM6BBK0Q"><img src="!/thumbnail/video-2.png" alt="Watch on YouTube" width="240"></a>

**📊 演示文稿**

<a href="https://github.com/shanraisshan/claude-code-best-practice/tree/main/presentation/2026-04-25-gdg-kolachi-cli-claude-code-gemini"><img src="!/thumbnail/presentation-1.png" alt="Claude Code & Gemini CLI — GDG Kolachi" width="240"></a>

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

<p align="center">
  <a href="https://github.com/trending?since=monthly"><img src="!/root/github-trending.png" alt="GitHub Trending" width="1200"></a><br>
  ✨2026 年 3 月登上 GitHub Trending✨
</p>

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=shanraisshan/claude-code-best-practice&type=Date&v=2)](https://star-history.com/#shanraisshan/claude-code-best-practice&Date)

<a href="https://github.com/shanraisshan/claude-code-best-practice/stargazers"><img src="https://img.shields.io/github/stars/shanraisshan/claude-code-best-practice?style=flat&label=%E2%98%85&labelColor=555&color=white" alt="GitHub Stars" align="center"></a> 星标数还在增长

## 其他仓库

<table>
<tr>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/claude-code-hooks"><img src="!/claude-speaking.svg" alt="Claude Code Hooks" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/claude-code-hooks"><strong>Claude Code<br>Hooks</strong></a>
</td>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/codex-cli-best-practice"><img src="!/codex-jumping.svg" alt="Codex CLI Best Practice" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/codex-cli-best-practice"><strong>Codex CLI<br>Best Practice</strong></a>
</td>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/codex-cli-hooks"><img src="!/codex-speaking.svg" alt="Codex CLI Hooks" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/codex-cli-hooks"><strong>Codex CLI<br>Hooks</strong></a>
</td>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/gemini-cli-best-practice"><img src="!/gemini-jumping.svg" alt="Gemini CLI Best Practice" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/gemini-cli-best-practice"><strong>Gemini CLI<br>Best Practice</strong></a>
</td>
<td align="center" width="140">
  <a href="https://github.com/shanraisshan/gemini-cli-hooks"><img src="!/gemini-speaking.svg" alt="Gemini CLI Hooks" width="64" height="64"></a><br>
  <a href="https://github.com/shanraisshan/gemini-cli-hooks"><strong>Gemini CLI<br>Hooks</strong></a>
</td>
</tr>
</table>

## 开发者

![开发者](!/tags/developed-by.svg)

> | # | 工作流 | 说明 |
> |---|----------|-------------|
> | 1 | /workflows:development-workflows | 并行调研全部 10 个工作流仓库，更新 DEVELOPMENT WORKFLOWS 表和跨工作流分析报告 |
> | 2 | /workflows:skill-collections | 并行调研全部 5 个技能合集仓库，更新 SKILL COLLECTIONS 表 |
> | 3 | /workflows:agent-collections | 并行调研全部 agent 合集仓库，更新 AGENT COLLECTIONS 表 |
> | 4 | /workflows:best-practice:workflow-concepts | 用最新的 Claude Code 功能和概念更新 README 的概念一节 |
> | 5 | /workflows:best-practice:workflow-claude-settings | 跟踪 Claude Code 设置报告的变更，找出需要更新的内容 |
> | 6 | /workflows:best-practice:workflow-claude-subagents | 跟踪 Claude Code 子代理报告的变更，找出需要更新的内容 |
> | 7 | /workflows:best-practice:workflow-claude-commands | 跟踪 Claude Code 命令报告的变更，找出需要更新的内容 |
> | 8 | /workflows:best-practice:workflow-claude-skills | 跟踪 Claude Code 技能报告的变更，找出需要更新的内容 |

<!-- zh-CN: 已移除（作者的个人资质徽章与社群邀请），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（作者的个人资质徽章与社群邀请），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（作者的个人资质徽章与社群邀请），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（作者的个人资质徽章与社群邀请），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（作者的个人资质徽章与社群邀请），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（作者的个人资质徽章与社群邀请），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（作者的个人资质徽章与社群邀请），详见 TRANSLATION.md -->

<p align="center">
  <img src="!/claude-jumping.svg" alt="section divider" width="60" height="50">
</p>

<!-- zh-CN: 已移除（赞助入口与付费广告位），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（赞助入口与付费广告位），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（赞助入口与付费广告位），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（赞助入口与付费广告位），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（赞助入口与付费广告位），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（赞助入口与付费广告位），详见 TRANSLATION.md -->
<!-- zh-CN: 已移除（赞助入口与付费广告位），详见 TRANSLATION.md -->
