---
name: sync-upstream
description: 把上游 shanraisshan/claude-code-best-practice 的新变化同步到本仓库的中文翻译里。用户说“同步上游”“更新到最新”“同步一下上游”时使用。
---

# 同步上游

上游每天都在提交，但大部分变化不需要翻译。这个流程把变化分成“脚本直接套用”和“需要翻译”两类，后者通常每月只有几十行。

## 步骤

### 1. 准备

确认工作区干净，没有未提交的改动。`.upstream/` 不存在时先按 AGENTS.md 里的命令建好。

### 2. 检测并机械套用

```bash
node scripts/sync.mjs --apply
```

输出会说明：范围内多少个文件变了、多少行已由脚本套用（徽章时间戳、star 数）、多少处需要处理。同时写出两份待办清单：

- `.work/sync-jobs.md`：给人读的
- `.work/sync-jobs.json`：同样内容的结构化版本

上游已经删除的文件，这一步会连同译文一起删掉。

### 3. 处理待办

读 `.work/sync-jobs.md`。同一文件里的条目已经按从下到上的顺序排好，**按清单顺序逐条处理**，行号才不会互相干扰。先读 GLOSSARY.md 和 TRANSLATION.md 的“翻译原则”。

| 清单里的说法 | 怎么做 |
| --- | --- |
| 上游第 N 行（对应译文第 M 行） | 参考旧译文，把上游的新内容重译，替换译文第 M 行 |
| 在第 N 行之后插入几行新内容 | 翻译这些新行，插到译文第 N 行之后（N 为 0 表示文件开头） |
| 删除第 X–Y 行 | 删除译文的这些行 |
| 用上游第 X–Y 行替换译文第 A–B 行 | 翻译上游的新行，替换译文的对应行 |
| 新增文件 | 整篇翻译后写到相同路径 |
| 行数对不上 | 译文的行数和上游旧版已经不一致，整篇重新对照 |

定位行的时候用内容匹配而不是只靠行号，改之前先看一眼那一行是不是清单里说的内容。新增的文件如果很大，可以用 `node scripts/chunk.mjs --plan --only <路径> --sha <新 commit>` 切片，译完用 `node scripts/chunk.mjs --assemble --sha <新 commit>` 拼装。

翻译时要守住 AGENTS.md 里的规则：逐行对齐，代码、链接、标签原样保留。链接地址不用手工改指上游，后处理会统一做。

### 4. 收尾

```bash
node scripts/sync.mjs --finish --note "一句话说明这次看得见的变化"
```

它会更新 `sync.json` 和 `SYNC.md`，然后自动运行后处理和校验。必须看到“问题 0 个”。没通过就按提示修，再运行：

```bash
node scripts/postprocess.mjs && node scripts/check-translation.mjs
```

看一眼输出里的 `注`：

- “覆写未生效”：上游挪动或改写了赞助位，更新 `config/overrides.json` 里的定位文本。
- 新出现的“上游本身就失效的锚点链接”：查一下它应该指向哪个标题，往 `config/anchor-fixes.json` 里加一条。已经登记过的不用管。
- 新出现的“上游本身失效的相对链接”：一般不用管，数量明显变多时再看。

### 5. 提交

```bash
git add -A
git commit -m "同步上游 <新 commit 前 7 位>"
```

要不要推送由用户决定，不要自行 push。

## 注意

- 不要用 `git merge`、`git cherry-pick` 或 `rebase` 去合并上游。本仓库和上游没有共同历史，按 git 历史合并会把译文覆盖回英文。
- 上游没有 tag，按 commit 锚定，`sync.json` 里的 `sha` 就是当前对应的版本。
- 上游偶发的大改（比如某个参考文档整体重写）会让待办突然变多，这是正常现象，按清单处理即可。
