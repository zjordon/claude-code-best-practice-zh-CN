# 给 agent 的工作说明

本仓库是 [shanraisshan/claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice) 的非官方简体中文翻译。范围、与上游的差异和翻译原则见 [TRANSLATION.md](TRANSLATION.md)，术语见 [GLOSSARY.md](GLOSSARY.md)。动笔前先读这两份。

## 必须守住的规则

1. **逐行对齐**。每个译文文件和上游同一个 commit 的同名文件行数相同，第 N 行对应第 N 行。不合并、不拆分、不增删行，空行对空行。
2. **原样保留**：围栏代码块里的每一行、行内代码、链接和图片的目标地址、HTML 标签及其属性、锚点 id、文件路径、命令、配置键和取值。frontmatter 里只有 `description` 和 `argument-hint` 的值可以翻译。
   - 行内代码只要求集合一致，为了中文语序可以调换先后。
   - 跨行写法的行内代码（上一行以没闭合的反引号结尾）逐行对应，不能把两行的内容互相挪动。
   - 夹在文字中间的 HTML 标签，`alt` 里的说明可译；整行只有标签、图片或符号的行必须与上游一致（链接由脚本改写）。
   - 列表项里的代码块（`- ```bash`）和引用块里的代码块同样是代码块。
3. **不带入**上游作者的赞助位、个人邮箱、资质徽章和社群链接。`config/overrides.json` 负责替换或移除，发现新的就往里加一条。
4. **不收录** `config/scope.json` 里 `never` 列出的内容：播客逐字稿、维护日志、幻灯片、spinner 报告等。它们有版权或范围上的问题，正文里指向它们的链接会被改指上游。
5. 译文里不加译者注，不补充上游没有的内容。
6. 中文语境里用弯引号 “ ”，不用直引号。

## 改动后必做

```bash
node scripts/postprocess.mjs
node scripts/check-translation.mjs
```

`postprocess.mjs` 是幂等的机械加工，按顺序做四件事：应用覆写（赞助位和个人信息）、把范围外的链接改指上游、改正上游写错的锚点并给被引用的标题补锚点、拷入引用到的图片。链接地址不用手工改，直接照上游写，后处理会统一处理。

`check-translation.mjs` 逐行对照上游原文，必须以“问题 0 个”结束。输出里三种标记的含义：

- `×` 问题：结构被改坏了，必须修。
- `!` 疑似未翻译：一行里还留着 6 个以上原样照搬的连续英文单词。是漏译就补上；是产品名、人名、要原样输出的消息就保留。
- `注` 提示：上游自身的坏链接，或上游已经挪走了被覆写的内容。“覆写未生效”说明上游挪动了赞助位的位置，要更新 `config/overrides.json`。新出现“上游本身就失效的锚点链接”时，确认它该指向哪个标题，往 `config/anchor-fixes.json` 里加一条。

## 配置文件

| 文件 | 用途 |
| --- | --- |
| `sync.json` | 上游仓库地址和当前对应的 commit |
| `config/scope.json` | 翻译范围：`include` 是要翻译的路径，`exclude` 是不译的，`never` 是约定不收录的 |
| `config/overrides.json` | 覆写规则：按内容定位上游的某些行，整行替换或移除 |
| `config/anchor-fixes.json` | 上游写错的锚点的修正表 |

## 同步上游

按 [sync-upstream skill](.agents/skills/sync-upstream/SKILL.md) 的步骤做。要点：`node scripts/sync.mjs --apply` 会把 star 数、徽章时间戳这类机械变化直接套到译文上，并列出真正需要翻译的改动；处理完后用 `node scripts/sync.mjs --finish` 收尾。不要用 git merge 或 cherry-pick 去合并上游。

skill 的正本在 `.agents/skills/sync-upstream/SKILL.md`。`.claude/skills/sync-upstream/SKILL.md` 是给 Claude Code 发现用的入口，只指向正本；改流程时改正本。

## 脚本

| 脚本 | 用途 |
| --- | --- |
| `check-translation.mjs` | 校验。不带参数校验整个仓库；带片段 ID 时校验 `.work/out/` 里的片段 |
| `postprocess.mjs` | 后处理，见上 |
| `sync.mjs` | 同步上游：检测、机械套用、生成待办、收尾 |
| `chunk.mjs` | 把大文件切成按行对齐的片段，分批翻译后再拼装。`--assemble` 会用 `.work/out/` 里的片段整体覆盖对应的文件，只用于翻译新增的大文件，不要对已有的译文重跑 |

脚本通过 `.upstream/` 目录里的 git 对象读取上游原文，这个目录不入库。第一次使用时先建好它：

```bash
git clone --depth 1 --single-branch --filter=blob:limit=1m --no-checkout https://github.com/shanraisshan/claude-code-best-practice.git .upstream
```

`.work/` 是临时工作目录，同样不入库，可以随时删除。

## 换了终端或 agent

- 脚本在 Windows 上默认把输出转成 GBK。如果看到乱码，在命令前加 `CCB_UTF8=1`。
- 重新克隆或换了机器之后，`.upstream/` 要按上面的命令重建，脚本才能读到上游原文。
