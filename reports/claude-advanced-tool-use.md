# Claude 高级工具调用模式

API 层面的功能（现已 GA），可降低 token 消耗和延迟，并提升工具调用准确性。随 Opus/Sonnet 4.6 发布。

<table width="100%">
<tr>
<td><a href="../">← 返回 Claude Code 最佳实践</a></td>
<td align="right"><img src="../!/claude-jumping.svg" alt="Claude" width="60" /></td>
</tr>
</table>

## 目录

1. [概览](#overview)
2. [程序化工具调用（PTC）](#programmatic-tool-calling-ptc)
3. [网页搜索 / 抓取的动态过滤](#dynamic-filtering-for-web-searchfetch)
4. [Tool Search Tool](#tool-search-tool)
5. [工具使用示例](#tool-use-examples)
6. [与 Claude Code 的关联](#claude-code-relevance)

---

## <a id="overview"></a>概览

| 特性 | 解决的问题 | token 节省 | 可用性 |
|---------|---------------|---------------|--------------|
| 程序化工具调用（PTC） | 多步 agent 循环在往返中烧掉大量 token | 约减少 37% | API、Foundry（GA） |
| 动态过滤 | 网页搜索 / 抓取的结果把无关内容塞进上下文 | 输入 token 约减少 24% | API、Foundry（GA） |
| Tool Search Tool | 工具定义太多导致上下文膨胀 | 约减少 85% | API、Foundry（GA） |
| 工具使用示例 | 仅靠 schema 无法表达用法模式 | 准确率从 72% → 90% | API、Foundry（GA） |

自 2026 年 2 月 18 日起，所有特性均已**全面可用**。

**战略性分层**——从你最大的瓶颈入手：
- 工具定义导致上下文膨胀 → Tool Search Tool
- 中间结果过大 → 程序化工具调用
- 网页搜索噪音 → 动态过滤
- 参数错误 → 工具使用示例

---

## <a id="programmatic-tool-calling-ptc"></a>程序化工具调用（PTC）

<img src="assets/programmatic-tool-calling-diagram.svg" alt="PTC Diagram — Traditional vs Programmatic Tool Calling" width="100%" />

### 范式转变

**之前（传统工具调用）：**
```
User prompt → Claude → Tool call 1 → Response 1 → Claude → Tool call 2 → Response 2 → Claude → Tool call 3 → Response 3 → Claude → Final answer
```
每次工具调用都需要一次完整的模型往返。3 个工具 = 3 轮推理。

**之后（程序化工具调用）：**
```
User prompt → Claude → writes Python script → Script calls Tool 1, Tool 2, Tool 3 internally → stdout → Claude → Final answer
```
Claude 编写代码来编排所有工具。只有最终的 `stdout` 进入上下文窗口。3 个工具 = 1 轮推理。

### 工作原理

1. 你用 `allowed_callers: ["code_execution_20250825"]` 定义工具
2. Claude 编写 Python 代码，在沙箱里把这些工具当作 async 函数来调用
3. 当工具函数被调用时，沙箱暂停，API 返回一个 `tool_use` 块
4. 你提供工具结果——它交给**正在运行的代码**，而不是 Claude 的上下文
5. 代码继续运行，处理结果，并在需要时调用更多工具
6. 只有最终执行的 `stdout` 会到达 Claude

### 关键配置

```json
{
  "tools": [
    {
      "type": "code_execution_20250825",
      "name": "code_execution"
    },
    {
      "name": "query_database",
      "description": "Execute a SQL query. Returns rows as JSON objects with fields: id (str), name (str), revenue (float).",
      "input_schema": {
        "type": "object",
        "properties": {
          "sql": { "type": "string", "description": "SQL query to execute" }
        },
        "required": ["sql"]
      },
      "allowed_callers": ["code_execution_20250825"]
    }
  ]
}
```

### `allowed_callers` 字段

| 取值 | 行为 |
|-------|----------|
| `["direct"]` | 仅传统工具调用（省略时的默认值） |
| `["code_execution_20250825"]` | 只能从 Python 沙箱调用 |
| `["direct", "code_execution_20250825"]` | 两种模式都可用 |

**建议：**每个工具只选一种模式，不要两者都用。这能让 Claude 得到更清晰的指引。

### 响应中的 `caller` 字段

每个工具使用块都带有一个 `caller` 字段，让你知道它是怎么被调用的：

```json
// Direct (traditional)
{ "caller": { "type": "direct" } }

// Programmatic (from code execution)
{ "caller": { "type": "code_execution_20250825", "tool_id": "srvtoolu_abc123" } }
```

### 高级模式

**批处理**——1 轮推理处理 N 个项目：
```python
regions = ["West", "East", "Central", "North", "South"]
results = {}
for region in regions:
    data = await query_database(f"SELECT SUM(revenue) FROM sales WHERE region='{region}'")
    results[region] = data[0]["revenue"]

top = max(results.items(), key=lambda x: x[1])
print(f"Top region: {top[0]} with ${top[1]:,}")
```

**提前终止**——一旦满足成功条件就停止：
```python
endpoints = ["us-east", "eu-west", "apac"]
for endpoint in endpoints:
    status = await check_health(endpoint)
    if status == "healthy":
        print(f"Found healthy endpoint: {endpoint}")
        break
```

**按条件选择工具：**
```python
file_info = await get_file_info(path)
if file_info["size"] < 10000:
    content = await read_full_file(path)
else:
    content = await read_file_summary(path)
print(content)
```

**数据过滤**——减少 Claude 看到的内容：
```python
logs = await fetch_logs(server_id)
errors = [log for log in logs if "ERROR" in log]
print(f"Found {len(errors)} errors")
for error in errors[-10:]:
    print(error)
```

### 模型兼容性

| 模型 | 是否支持 |
|-------|-----------|
| Claude Opus 4.6 | 是 |
| Claude Sonnet 4.6 | 是 |
| Claude Sonnet 4.5 | 是 |
| Claude Opus 4.5 | 是 |

### 限制

| 限制 | 说明 |
|-----------|--------|
| **不支持 Bedrock/Vertex** | 仅限 API 和 Foundry |
| **不支持 MCP 工具** | MCP 连接器工具无法以程序化方式调用 |
| **不支持网页搜索 / 抓取** | PTC 不支持 web 工具 |
| **不支持结构化输出** | 与 `strict: true` 工具不兼容 |
| **不支持强制工具选择** | `tool_choice` 无法强制 PTC |
| **容器生命周期** | 约 4.5 分钟后过期 |
| **ZDR** | 不在零数据保留（Zero Data Retention）保障范围内 |
| **工具结果以字符串传入** | 对外部结果做代码注入风险校验 |

### 何时使用 PTC

| 适用场景 | 不太理想 |
|----------------|------------|
| 处理需要聚合计算的大型数据集 | 响应简单的单次工具调用 |
| 3 个以上相互依赖的顺序工具调用 | 需要立即给用户反馈的工具 |
| 在 Claude 看到结果之前先过滤 / 转换结果 | 非常快的操作（开销 > 收益） |
| 对大量项目做并行操作 | |
| 基于中间结果的条件逻辑 | |

### token 效率

- 程序化调用的工具结果**不会加入 Claude 的上下文**——只有最终的 `stdout`
- 中间处理在代码里完成，不消耗模型 token
- 程序化调用 10 个工具 ≈ 10 次直接调用约 1/10 的 token

---

## <a id="dynamic-filtering-for-web-searchfetch"></a>网页搜索 / 抓取的动态过滤

### 问题

网页搜索和抓取工具会把完整的 HTML 页面倒进 Claude 的上下文窗口。其中大部分内容都无关紧要——导航、广告、样板内容。Claude 随后要对所有这些内容做推理，浪费 token 并降低准确性。

### 解决方案

Claude 现在**会编写并执行 Python 代码来过滤网页结果**，然后才让它们进入上下文窗口。Claude 不再对原始 HTML 做推理，而是在沙箱里过滤、解析并只提取相关内容。

### 工作原理

**之前：**
```
Query → Search results → Fetch full HTML × N pages → All content enters context → Claude reasons over everything
```

**之后：**
```
Query → Search results → Claude writes filtering code → Code extracts relevant content only → Filtered results enter context
```

### API 配置

使用更新后的工具类型版本，并带上 beta 请求头：

```json
{
  "model": "claude-opus-4-6",
  "max_tokens": 4096,
  "tools": [
    {
      "type": "web_search_20260209",
      "name": "web_search"
    },
    {
      "type": "web_fetch_20260209",
      "name": "web_fetch"
    }
  ]
}
```

**需要的请求头：**`anthropic-beta: code-execution-web-tools-2026-02-09`

在 Sonnet 4.6 和 Opus 4.6 上使用新工具类型版本时**默认启用**。

### 基准测试结果

**BrowseComp**（在网站上查找特定信息）：

| 模型 | 不过滤 | 过滤 | 提升 |
|-------|-------------------|----------------|-------------|
| Sonnet 4.6 | 33.3% | **46.6%** | +13.3 pp |
| Opus 4.6 | 45.3% | **61.6%** | +16.3 pp |

**DeepsearchQA**（多步研究，F1 分数）：

| 模型 | 不过滤 | 过滤 | 提升 |
|-------|-------------------|----------------|-------------|
| Sonnet 4.6 | 52.6% | **59.4%** | +6.8 pp |
| Opus 4.6 | 69.8% | **77.3%** | +7.5 pp |

**token 效率：**输入 token 平均减少 24%。Sonnet 4.6 成本下降；Opus 4.6 因过滤代码更复杂，成本可能略有上升。

### 使用场景

- 翻查技术文档
- 跨多个来源核实引用
- 交叉比对搜索结果
- 多步研究查询
- 找出埋在大页面里的特定数据点

---

## <a id="tool-search-tool"></a>Tool Search Tool

### 问题

预先加载所有工具定义会浪费上下文。如果你有 50 个 MCP 工具、每个约 1.5K token，那在用户还没提问之前就先用掉 75K token。

### 解决方案

给不常用的工具标上 `defer_loading: true`。它们不会进入初始上下文，Claude 需要时再通过 Tool Search Tool 按需发现它们。

### 配置

```json
{
  "tools": [
    {
      "type": "mcp_toolset",
      "mcp_server_name": "google-drive",
      "default_config": { "defer_loading": true },
      "configs": {
        "search_files": { "defer_loading": false }
      }
    }
  ]
}
```

### 最佳实践

- 让最常用的 3-5 个工具始终加载，其余的延迟加载
- 写清晰、有描述性的工具名称和描述（搜索依赖它们）
- 在系统提示词中说明可用的能力

### 何时使用

- 工具定义消耗超过 10K token
- 可用工具超过 10 个
- 有多个 MCP 服务器
- 选项太多导致工具选择的准确率出问题

### token 节省

工具定义 token 约减少 85%（在 Anthropic 的基准测试中从 77K 降到 8.7K）。

### Claude Code 中的对应功能

Claude Code 有 **MCP 工具搜索自动模式**（自 v2.1.7 起默认启用）。当 MCP 工具描述超过上下文的 10% 时，它们会被延迟加载，并通过 `MCPSearch` 按需发现。阈值可用 `ENABLE_TOOL_SEARCH=auto:N` 配置，N 是上下文百分比（0-100）。

---

## <a id="tool-use-examples"></a>工具使用示例

### 问题

JSON schema 能定义结构，但无法表达：
- 何时包含可选参数
- 哪些参数组合是合理的
- 格式约定（日期格式、ID 模式）
- 嵌套结构的用法

### 解决方案

在工具定义里加上 `input_examples`——schema 之外的具体用法模式。

### 配置

```json
{
  "name": "create_ticket",
  "description": "Create a support ticket",
  "input_schema": {
    "type": "object",
    "properties": {
      "title": { "type": "string" },
      "priority": { "type": "string", "enum": ["low", "medium", "high", "critical"] },
      "assignee": { "type": "string" },
      "labels": { "type": "array", "items": { "type": "string" } }
    },
    "required": ["title"]
  },
  "input_examples": [
    {
      "title": "Login page returns 500 error",
      "priority": "critical",
      "assignee": "oncall-team",
      "labels": ["bug", "auth", "production"]
    },
    {
      "title": "Add dark mode support",
      "priority": "low",
      "labels": ["feature-request", "ui"]
    },
    {
      "title": "Update API docs for v2 endpoints"
    }
  ]
}
```

### 最佳实践

- 使用**真实感的数据**，不要用 "example_value" 这类占位字符串
- 展示**多样性**：最简、部分和完整的规格
- 保持精简：**每个工具 1-5 个示例**
- 着重消除歧义——追求行为上的清晰，而非 schema 的完备
- 展示参数之间的关联（比如 `priority: "critical"` 往往会带 `assignee`）

### 结果

在 Anthropic 的基准测试中，复杂参数处理的准确率从 72% 提升到 90%。

---

## <a id="claude-code-relevance"></a>与 Claude Code 的关联

### 哪些可直接用于 Claude Code 用户

| 特性 | Claude Code 现状 | 行动 |
|---------|-------------------|--------|
| Tool Search | 自 v2.1.7 起内置为 MCPSearch 自动模式 | 如果 MCP 工具很多，可调整 `ENABLE_TOOL_SEARCH=auto:N` |
| 动态过滤 | CLI 中不可用（API 层面的 web 工具） | 对做网页研究的 Agent SDK 用户有参考价值 |
| PTC | CLI 中不可用 | 对构建自定义 agent 的 Agent SDK 用户有参考价值 |
| 工具使用示例 | CLI 中不可配置 | 对自定义 MCP 服务器的作者有参考价值 |

### 对 Agent SDK 开发者

如果你在用 `@anthropic-ai/claude-agent-sdk` 构建 agent，PTC 可以立刻用起来：

1. 在工具数组里加上 `code_execution_20250825`
2. 给能从批处理 / 过滤中受益的工具设置 `allowed_callers`
3. 实现工具结果循环（暂停 → 提供结果 → 恢复）
4. 让工具返回结构化数据（JSON），便于程序化解析

### 对 MCP 服务器作者

如果你在构建自定义 MCP 服务器，工具使用示例可以改善 Claude 使用你工具的方式：
- 在工具 schema 里加上 `input_examples`
- 在描述中写清楚返回格式（PTC 需要解析它们）

---

## 来源

- [Anthropic Engineering：高级工具调用](https://www.anthropic.com/engineering/advanced-tool-use)
- [程序化工具调用文档](https://platform.claude.com/docs/en/agents-and-tools/tool-use/programmatic-tool-calling)
- [代码执行工具文档](https://platform.claude.com/docs/en/agents-and-tools/tool-use/code-execution-tool)
- [用动态过滤改进网页搜索](https://claude.com/blog/improved-web-search-with-dynamic-filtering)
