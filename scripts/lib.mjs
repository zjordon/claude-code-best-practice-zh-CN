// 公共函数：上游对象缓存、翻译范围、链接重写、逐行结构分析。
// 所有脚本都通过 git 对象读取上游原文，不检出上游的工作区。

import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// 终端输出：这台 Windows 机器的终端按 GBK 解码 stdout，所以 Windows 上一律经 iconv 转成 GBK 再输出；
// 需要原始 UTF-8 时设置环境变量 CCB_UTF8=1。标记只用 GBK 里有的字符：√ 通过，× 问题，! 警告，注 提示。
if (process.platform === "win32" && !process.env.CCB_UTF8) {
  const pending = [];
  const collect = (...a) => pending.push(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "));
  console.log = collect;
  console.error = collect;
  process.on("exit", () => {
    const text = `${pending.join("\n")}\n`;
    const r = spawnSync("iconv", ["-c", "-f", "UTF-8", "-t", "GBK"], { input: text });
    fs.writeSync(1, r.status === 0 && r.stdout?.length ? r.stdout : text);
  });
}

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const UPSTREAM_DIR = process.env.CCB_UPSTREAM_DIR || path.join(ROOT, ".upstream");
export const ASSET_EXT = /\.(png|jpe?g|gif|webp|svg|avif|ico)$/i;
export const TRANSLATABLE_FRONTMATTER = new Set(["description", "argument-hint"]);

// 不允许出现在中文版里的内容：上游作者的赞助位和个人信息。
export const FORBIDDEN = [
  ["buy.polar.sh", "赞助入口"],
  ["disrupt.com", "赞助商链接"],
  ["articos.com", "赞助商链接"],
  ["shanraisshan@", "作者个人邮箱"],
  ["chat.whatsapp.com", "作者的社群邀请链接"],
  ["anthropic.skilljar.com", "作者的个人资质与培训链接"],
  ["claude.com/contact-sales/claude-for-oss", "作者的个人资质徽章"],
  ["claude.com/community/ambassadors", "作者的个人资质徽章"],
  ["sponsor-heart.svg", "赞助入口的图标"],
  ["polar.svg", "赞助入口的图标"],
  ["supported-label.svg", "赞助位图片"],
  ["supported-disrupt.svg", "赞助商图片"],
  ["supported-articos.svg", "赞助商图片"],
  ["claude-for-oss.svg", "作者的个人资质徽章"],
  ["claude-community-ambassador.svg", "作者的个人资质徽章"],
  ["claude-certified-architect.svg", "作者的个人资质徽章"],
  ["anthropic-academy.svg", "作者的个人资质徽章"],
  ["whatsapp-claude-pakistan.svg", "作者的社群邀请图片"],
];

const cache = new Map();
const memo = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
};

export const readJSON = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
export const readSync = () => memo("sync", () => readJSON("sync.json"));
export const readScopeConfig = () => memo("scope", () => readJSON("config/scope.json"));
export const readOverrides = () => memo("overrides", () => readJSON("config/overrides.json"));

// 模板里的 {{sha}} {{sha7}} {{date}} {{version}} {{url}} 取自 sync.json
export function fillTemplate(text) {
  const s = readSync();
  return text
    .replaceAll("{{sha}}", s.sha)
    .replaceAll("{{sha7}}", s.sha.slice(0, 7))
    .replaceAll("{{date}}", s.upstreamDate)
    .replaceAll("{{version}}", s.claudeCodeVersion)
    .replaceAll("{{url}}", s.upstreamUrl);
}

export const removedMark = (why) => `<!-- zh-CN: 已移除（${why}），详见 TRANSLATION.md -->`;

// ---------- 上游对象缓存 ----------

export function git(args, opts = {}) {
  // 传了 input 时标准输入必须是管道，execFileSync 才会把 input 送进去
  const { input, ...rest } = opts;
  return execFileSync("git", ["-C", UPSTREAM_DIR, ...args], {
    maxBuffer: 256 * 1024 * 1024,
    stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"],
    ...(input === undefined ? {} : { input }),
    ...rest,
  });
}

// 缓存里没有这个 commit 时，按 SHA 浅取一次
export function ensureCommit(sha) {
  try {
    git(["cat-file", "-e", `${sha}^{commit}`]);
    return false;
  } catch {
    git(["fetch", "--quiet", "--depth", "1", "origin", sha]);
    return true;
  }
}

// 一个 commit 下要翻译的文件内容，起一个进程读完。Windows 上每起一个进程要几十毫秒，
// 逐个 git show 在文件多的仓库里跑一次校验要好几秒。图片等其余文件用到时再单独读
function loadBlobs(sha) {
  const paths = scopeFiles(sha);
  if (!paths.length) return new Map();
  // 部分克隆里没有的对象（比如超过克隆时大小上限的文件）不去网上取，留给后面的 git show 按需处理
  const out = git(["cat-file", "--batch"], { input: `${paths.map((p) => `${sha}:${p}`).join("\n")}\n`, env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } });
  const blobs = new Map();
  let pos = 0;
  for (const p of paths) {
    const nl = out.indexOf(10, pos);
    const m = /^(\S+) (\S+) (\d+)$/.exec(out.subarray(pos, nl).toString("utf8"));
    pos = nl + 1;
    if (!m || m[2] === "missing") continue;
    const size = Number(m[3]);
    blobs.set(p, out.subarray(pos, pos + size));
    pos += size + 1;
  }
  return blobs;
}
const treeBlobs = (sha) => memo(`blobs:${sha}`, () => loadBlobs(sha));

// 文件内容。不在这批里的路径（图片、上游已经删除的文件）单独读取，由调用方处理错误
export const upstreamBlob = (sha, p) => memo(`blob:${sha}:${p}`, () => treeBlobs(sha).get(p) ?? git(["show", `${sha}:${p}`]));
export const upstreamText = (sha, p) => upstreamBlob(sha, p).toString("utf8");

// path -> 字节数（范围内的文件树）
export function lsTree(sha) {
  return memo(`tree:${sha}`, () => {
    const out = git(["ls-tree", "-r", "-z", "--format=%(objectsize)\t%(path)", sha]).toString("utf8");
    const files = new Map();
    for (const rec of out.split("\0")) {
      if (!rec) continue;
      const [size, p] = rec.split("\t");
      files.set(p, Number(size) || 0);
    }
    return files;
  });
}

export function globToRegExp(glob) {
  let re = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") {
      if (glob[i + 1] === "*") {
        if (glob[i + 2] === "/") {
          re += "(?:.+/)?";
          i += 2;
        } else {
          re += ".*";
          i += 1;
        }
      } else re += "[^/]*";
    } else if (c === "?") re += "[^/]";
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${re}$`);
}

// 当前 commit 下需要翻译的文件（config/scope.json 的 include 减去 exclude）
export function scopeFiles(sha) {
  return memo(`scope:${sha}`, () => {
    const { include, exclude } = readScopeConfig();
    const inc = include.map(globToRegExp);
    const exc = exclude.map(globToRegExp);
    return [...lsTree(sha).keys()]
      .filter((p) => inc.some((r) => r.test(p)) && !exc.some((r) => r.test(p)))
      .sort();
  });
}
const scopeSet = (sha) => new Set(scopeFiles(sha));

// ---------- 文本基础 ----------

// 去掉末尾换行产生的空元素；返回值与“文件行号 - 1”一一对应
export function splitLines(text) {
  const lines = text.split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

// 引用块前缀（"> " 可重复嵌套）；返回值是前缀本身
const QUOTE_PREFIX = /^(?: *> ?)*/;
const indentOf = (s) => s.match(/^ */)[0].length;

// 这一行是否开启了围栏代码块。三种写法：普通围栏、列表项里与列表标记同行的围栏（"- ```bash"）、
// 引用块里的围栏（"> ```bash"）。min/max 是合法闭栏的缩进范围，quote 是围栏所在的引用层数。
function openFence(line) {
  const q = QUOTE_PREFIX.exec(line)[0];
  const body = line.slice(q.length);
  const plain = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(body);
  const list = plain ? null : /^ *([-*+]|\d{1,9}[.)]) +(`{3,}|~{3,})(.*)$/.exec(body);
  const m = plain || list;
  if (!m) return null;
  const mark = plain ? m[1] : m[2];
  return {
    ch: mark[0],
    len: mark.length,
    min: plain ? 0 : body.indexOf(mark),
    max: plain ? 3 : body.indexOf(mark) + 3,
    quote: (q.match(/>/g) || []).length,
  };
}

// 围栏代码块：delim[i] 表示第 i 行是围栏起止行，inside[i] 表示第 i 行在代码块内部
export function fenceMap(lines) {
  const delim = new Array(lines.length).fill(false);
  const inside = new Array(lines.length).fill(false);
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!fence) {
      if ((fence = openFence(line))) delim[i] = true;
      continue;
    }
    const q = QUOTE_PREFIX.exec(line)[0];
    const depth = (q.match(/>/g) || []).length;
    const body = line.slice(q.length);
    // 引用层数变少说明引用块已结束；列表项里的围栏遇到缩进更浅的非空行说明列表项已结束。围栏就此终止，这一行重新判断
    const ended =
      depth < fence.quote || (fence.min > 0 && depth === fence.quote && body.trim() !== "" && indentOf(body) < fence.min);
    if (ended) {
      fence = null;
      if ((fence = openFence(line))) delim[i] = true;
      continue;
    }
    inside[i] = true;
    const m = /^ *(`{3,}|~{3,})(.*)$/.exec(body);
    const ind = indentOf(body);
    if (m && m[1][0] === fence.ch && m[1].length >= fence.len && m[2].trim() === "" && ind >= fence.min && ind <= fence.max) {
      fence = null;
      delim[i] = true;
    }
  }
  return { delim, inside };
}

export function frontmatterEnd(lines) {
  if (lines[0] !== "---") return -1;
  for (let i = 1; i < lines.length; i++) if (lines[i] === "---" || lines[i] === "...") return i;
  return -1;
}

// frontmatter 内每一行的处理方式：fm-edge 起止行、fm-strict 必须原样、fm-trans 可译的自然语言字段
export function fmStates(lines, fmEnd) {
  const st = new Array(lines.length).fill("body");
  if (fmEnd < 0) return st;
  st[0] = "fm-edge";
  st[fmEnd] = "fm-edge";
  let cur = "fm-strict";
  for (let i = 1; i < fmEnd; i++) {
    const m = /^([A-Za-z_][\w-]*):(?:\s|$)/.exec(lines[i]);
    if (m) cur = TRANSLATABLE_FRONTMATTER.has(m[1]) ? "fm-trans" : "fm-strict";
    st[i] = cur;
  }
  return st;
}

// 每一行的上下文状态：body / fence / fm-*
export function lineStates(lines) {
  const { inside } = fenceMap(lines);
  const fm = fmStates(lines, frontmatterEnd(lines));
  return lines.map((_, i) => (inside[i] ? "fence" : fm[i]));
}

// ---------- 链接 ----------

export function splitTarget(target) {
  const i = target.indexOf("#");
  return i === -1 ? { p: target, anchor: "" } : { p: target.slice(0, i), anchor: target.slice(i) };
}

export const resolveRepoPath = (fromFile, p) =>
  path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), p));
const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");
export const isAbsolute = (t) => /^[a-z][a-z0-9+.-]*:/i.test(t) || t.startsWith("//");

function isDirInTree(tree, dir) {
  for (const p of tree.keys()) if (p.startsWith(dir + "/")) return true;
  return false;
}

// 范围内的文件和图片资源保持相对路径；范围外的文件与目录改指向上游仓库的绝对地址
export function rewriteTarget(fromFile, target, sha) {
  let t = target.trim();
  if (t.startsWith("<") && t.endsWith(">")) t = t.slice(1, -1);
  if (!t) return target;
  // 上游写错的锚点先改正，再按正常规则处理
  const fixed = anchorFixTarget(fromFile, t, sha);
  if (fixed) {
    target = fixed;
    t = fixed;
  }
  if (t.startsWith("#") || isAbsolute(t)) return target;
  const { p, anchor } = splitTarget(t);
  const isDir = p.endsWith("/");
  const full = resolveRepoPath(fromFile, p);
  const tree = lsTree(sha);
  const url = readSync().upstreamUrl;
  if (!isDir && tree.has(full)) {
    if (scopeSet(sha).has(full) || ASSET_EXT.test(full)) return target;
    return `${url}/blob/main/${encodePath(full)}${anchor}`;
  }
  if (isDir || isDirInTree(tree, full)) {
    // 本地有同名目录时（例如已翻译的 best-practice/）保持相对链接
    return fs.existsSync(path.join(ROOT, full)) ? target : `${url}/tree/main/${encodePath(full).replace(/\/+$/, "")}/${anchor}`;
  }
  return target; // 上游本来就不存在的路径，原样保留
}

const CODE_SPAN = /(?<!`)(`+)([^\n]+?)(?<!`)\1(?!`)/g;

// 跨行的行内代码：上游按固定宽度硬换行时，一个代码片段会断在两行里（上一行以没闭合的反引号结尾）。
// carriedFlags 给每一行算出它是不是这样的续行。空行、标题、表格行和新的列表项都会重新开始。
export function carriedFlags(lines) {
  const { delim, inside } = fenceMap(lines);
  const flags = new Array(lines.length).fill(false);
  let open = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (delim[i] || inside[i]) {
      open = false;
      continue;
    }
    if (l.trim() === "" || /^#{1,6}\s/.test(l) || /^\s*\|/.test(l) || /^\s*(?:[-*+]|\d{1,9}[.)]) /.test(l)) open = false;
    flags[i] = open;
    open = ((open ? 1 : 0) ^ ((l.match(/`+/g) ?? []).length % 2)) === 1;
  }
  return flags;
}

// 把一行拆成行内代码与普通文本。carried 为真时，行首到第一个反引号之间是上一行代码的后半截
function splitCode(line, carried = false) {
  const parts = [];
  let base = 0;
  if (carried) {
    const end = line.indexOf("`");
    if (end === -1) return [{ code: true, text: line, value: line }];
    parts.push({ code: true, text: line.slice(0, end + 1), value: line.slice(0, end) });
    base = end + 1;
  }
  const rest = line.slice(base);
  let last = base;
  for (const m of rest.matchAll(CODE_SPAN)) {
    parts.push({ code: false, text: line.slice(last, base + m.index) });
    parts.push({ code: true, text: m[0], value: m[2] });
    last = base + m.index + m[0].length;
  }
  parts.push({ code: false, text: line.slice(last) });
  return parts;
}

// 只对行内代码之外的片段应用 fn，再拼回一行
export function mapOutsideCode(line, fn, carried = false) {
  return splitCode(line, carried)
    .map((part) => (part.code ? part.text : fn(part.text)))
    .join("");
}

// ---------- 逐行结构分析 ----------

const TARGET = /\]\(([^)\s]+)(?:\s+"[^"\n]*")?\)/g;
const HTML_TAG = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
const HTML_ATTR = /\b(src|href)="([^"]+)"/g;
const HTML_ID = /\b(?:id|name)="([^"]+)"/g;
const URL_RE = /https?:\/\/[^\s<>"'`)]+/g;
const LATIN_RUN = /[A-Za-z][A-Za-z'’\-]*(?: [A-Za-z][A-Za-z'’\-]*){5,}/g;

// 行首引用块的层数
function quoteDepth(line) {
  const m = /^(?:\s*>)+/.exec(line);
  return m ? m[0].split(">").length - 1 : 0;
}

// 提取一行里必须原样保留的结构，以及去掉这些结构之后剩下的自然语言。carried 的含义见 carriedFlags
export function analyze(line, carried = false) {
  const parts = splitCode(line, carried);
  const noCode = parts.filter((x) => !x.code).map((x) => x.text);
  const code = parts.filter((x) => x.code).map((x) => x.value);
  const text = noCode.join(" ");
  const targets = [...text.matchAll(TARGET)].map((m) => m[1]);
  const noTargets = text.replace(TARGET, "]");
  const tags = [...noTargets.matchAll(HTML_TAG)].map((m) => m[1].toLowerCase());
  const attrs = [...noTargets.matchAll(HTML_ATTR)].map((m) => [m[1].toLowerCase(), m[2]]);
  const ids = [...noTargets.matchAll(HTML_ID)].map((m) => m[1]);
  const noTags = noTargets.replace(HTML_TAG, " ");
  const urls = [...noTags.matchAll(URL_RE)].map((m) => m[0]);
  const prose = noTags.replace(URL_RE, " ");
  const list = /^([ \t]*)([-*+]|\d+[.)])([ \t])/.exec(line);
  return {
    indent: /^[ \t]*/.exec(line)[0],
    heading: /^(#{1,6})\s/.exec(line)?.[1] ?? null,
    listMarker: list ? `${list[1]}|${list[2]}` : null,
    quote: quoteDepth(line),
    tableRow: /^\s*\|/.test(text),
    pipes: (text.match(/\|/g) ?? []).length,
    code,
    targets,
    tags,
    attrs,
    ids,
    urls,
    prose,
    hasWords: /[A-Za-z]{2,}/.test(prose),
    englishRun: LATIN_RUN.exec(prose)?.[0] ?? "",
  };
}

const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const sorted = (a) => [...a].sort();
const show = (a, n = 3) => JSON.stringify(a.length > n ? [...a.slice(0, n), `…共 ${a.length} 项`] : a);

// 比较上游的一行和对应的译文行，返回问题列表（空数组表示通过）
export function compareLines(src, zh, ctx = {}) {
  const problems = [];
  if (/^\s*$/.test(src)) {
    if (!/^\s*$/.test(zh)) problems.push("源行是空行，译文也必须是空行");
    return problems;
  }
  if (/^\s*$/.test(zh)) {
    problems.push("译文是空行，但源行有内容");
    return problems;
  }
  if (ctx.state === "fence") {
    if (src !== zh) problems.push("代码块里的行必须与上游逐字一致");
    return problems;
  }
  if (src === zh) return problems;

  const a = analyze(src, ctx.srcCarried);
  const b = analyze(zh, ctx.zhCarried);
  if (ctx.state === "fm-edge") {
    problems.push("frontmatter 起止行必须与上游一致");
    return problems;
  }
  if (a.indent !== b.indent) {
    problems.push(`缩进不一致（源 ${JSON.stringify(a.indent)}，译文 ${JSON.stringify(b.indent)}）`);
  }
  if (a.heading !== b.heading) {
    problems.push(`标题层级不一致（源 ${a.heading ?? "不是标题"}，译文 ${b.heading ?? "不是标题"}）`);
  }
  if (a.listMarker !== b.listMarker) {
    problems.push(`列表标记不一致（源 ${a.listMarker ?? "无"}，译文 ${b.listMarker ?? "无"}）`);
  }
  if (a.quote !== b.quote) problems.push(`引用块前缀不一致（源 ${a.quote} 个 >，译文 ${b.quote} 个）`);
  if (a.tableRow !== b.tableRow) problems.push(a.tableRow ? "源行是表格行，译文不是" : "译文是表格行，源行不是");
  if (a.tableRow && a.pipes !== b.pipes) problems.push(`表格列数不一致（源 ${a.pipes} 个竖线，译文 ${b.pipes} 个）`);

  if (ctx.state === "fm-strict") {
    problems.push("frontmatter 里这个字段的值必须与上游一致（只有 description 和 argument-hint 可译）");
    return problems;
  }
  if (ctx.state === "fm-trans") {
    const key = /^[\w-]+:/.exec(src)?.[0];
    if (key && key !== /^[\w-]+:/.exec(zh)?.[0]) problems.push(`frontmatter 键名被改动（应为 ${key}）`);
  } else {
    // 行内代码只要求集合一致：中文语序可以和英文不同，代码片段的先后顺序允许变
    if (!sameList(sorted(a.code), sorted(b.code))) problems.push(`行内代码被改动（源 ${show(a.code)}，译文 ${show(b.code)}）`);
  }
  const srcAttrs = a.attrs.map(([k, v]) => `${k}=${rewriteTarget(ctx.fromFile, v, ctx.sha)}`).sort();
  if (!sameList(sorted(a.targets.map((t) => rewriteTarget(ctx.fromFile, t, ctx.sha))), sorted(b.targets))) {
    problems.push(`链接或图片的目标地址被改动（源 ${show(a.targets)}，译文 ${show(b.targets)}）`);
  }
  if (!sameList(srcAttrs, sorted(b.attrs.map(([k, v]) => `${k}=${v}`)))) {
    problems.push(`HTML 的 src/href 属性被改动（源 ${show(a.attrs.flat())}，译文 ${show(b.attrs.flat())}）`);
  }
  if (!sameList(sorted(a.urls), sorted(b.urls))) {
    problems.push(`裸 URL 被改动（源 ${show(a.urls)}，译文 ${show(b.urls)}）`);
  }
  if (!sameList(a.tags, b.tags)) problems.push(`HTML 标签被改动（源 ${show(a.tags)}，译文 ${show(b.tags)}）`);
  if (!sameList(a.ids, b.ids)) problems.push(`锚点 id 被改动（源 ${show(a.ids)}，译文 ${show(b.ids)}）`);
  // 只含标记或符号的行必须与上游一致；唯一的例外是后处理把其中的链接改指了上游
  if (!a.hasWords && zh !== rewriteLine(ctx.fromFile, src, ctx.sha, ctx.srcCarried)) problems.push("这一行只有标记或符号，必须与上游逐字一致");
  return problems;
}

// 疑似没翻译：去掉代码、链接、标签后，译文里还留着 6 个以上、且原样来自源行的连续英文单词。
// 要求这串英文确实出现在源行里，是为了避免把产品名、人名误报。
export function looksUntranslated(src, zh, srcCarried = false, zhCarried = false) {
  const run = analyze(zh, zhCarried).englishRun;
  return run && analyze(src, srcCarried).prose.includes(run) ? run : "";
}

// 逐行比较一对“上游行 / 译文行”。
// ctx.expected 是覆写行（行号 -> 期望内容），ctx.anchors 是需要补显式锚点的行（行号 -> Set<锚点>），
// ctx.states 是每个源行的处理状态（见 lineStates），
// ctx.raw 为真表示译文还没过后处理，比较前先把链接规范化。
export function checkPair(srcLines, zhLines, ctx) {
  const problems = [];
  const warnings = [];
  const n = srcLines.length;
  if (zhLines.length < n) problems.push({ line: n, msg: `译文只有 ${zhLines.length} 行，源有 ${n} 行` });
  else if (zhLines.length > n) problems.push({ line: n + 1, msg: `译文多出 ${zhLines.length - n} 行（源有 ${n} 行）` });
  // 跨行代码的续行要按续行的规则拆分，上游和译文各自判断
  const srcCarried = carriedFlags(srcLines);
  const zhCarried = carriedFlags(zhLines);
  for (let i = 0; i < Math.min(n, zhLines.length); i++) {
    const src = srcLines[i];
    if (ctx.expected?.has(i)) {
      if (zhLines[i] !== ctx.expected.get(i)) problems.push({ line: i + 1, msg: "覆写未生效", src, zh: zhLines[i] });
      continue;
    }
    let zh = ctx.raw && ctx.states[i] !== "fence" ? rewriteLine(ctx.fromFile, zhLines[i], ctx.sha, zhCarried[i]) : zhLines[i];
    const need = ctx.anchors?.get(i);
    // 后处理补上的显式锚点不算结构改动
    if (need) zh = zh.replace(/<a id="([^"]+)"><\/a>/g, (m, id) => (need.has(id) ? "" : m));
    const found = compareLines(src, zh, { fromFile: ctx.fromFile, sha: ctx.sha, state: ctx.states[i], srcCarried: srcCarried[i], zhCarried: zhCarried[i] });
    if (found.length) problems.push({ line: i + 1, msg: found.join("；"), src, zh });
    // 代码块里的行本来就要求逐字一致，不提示“疑似未翻译”
    else if (ctx.states[i] !== "fence") {
      const run = looksUntranslated(src, zh, srcCarried[i], zhCarried[i]);
      if (run) warnings.push({ line: i + 1, msg: `疑似未翻译：“${run}”`, src, zh });
    }
  }
  return { problems, warnings };
}

// ---------- 覆写：赞助位与个人信息 ----------

// 上游某些行不翻译而是整行替换或移除；返回“行号 -> 期望内容”和每个覆写规则的命中情况
export function overrideRanges(file, srcLines) {
  const indices = new Map();
  const reports = [];
  for (const ov of readOverrides()) {
    if (ov.file !== file) continue;
    const hits = [];
    srcLines.forEach((l, i) => {
      if (l.includes(ov.contains)) hits.push(i);
    });
    if (hits.length !== 1) {
      reports.push({ note: ov.note, problem: hits.length === 0 ? "上游已无此内容，覆写未生效" : "锚点在上游出现多次，覆写未生效" });
      continue;
    }
    const start = hits[0] - (ov.before ?? 0);
    const end = hits[0] + (ov.after ?? 0);
    const replacement = ov.lines ? ov.lines.map(fillTemplate) : null;
    reports.push({ note: ov.note, lines: [start + 1, end + 1] });
    for (let i = start; i <= end; i++) {
      indices.set(i, replacement ? replacement[i - start] : removedMark(ov.mark ?? ov.note));
    }
  }
  return { indices, reports };
}

// ---------- 锚点 ----------

// GitHub 根据标题文本生成锚点的规则
export function ghSlug(text) {
  // 图片不产生文字；HTML 标签只在代码段之外剥离：代码段里的 <name> 是字面量，GitHub 会保留
  const plain = text
    .replace(/!\[[^\]\n]*\]\([^)\n]*\)/g, "")
    .replace(/\[([^\]\n]*)\]\([^)\n]*\)/g, "$1")
    .split(/(`[^`\n]*`)/)
    .map((part) => (part.startsWith("`") ? part.slice(1, -1) : part.replace(/<[!/a-z][^>]*>/gi, "")))
    .join("");
  // 只留字母、数字、变音符号、连接符、连字符和空格，空格变成连字符（GitHub 的做法）
  return plain
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\p{Pc}\- ]/gu, "")
    .replace(/ /g, "-");
}

export function scanHeadings(lines) {
  const { delim, inside } = fenceMap(lines);
  const fmEnd = frontmatterEnd(lines);
  const seen = new Set();
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (i <= fmEnd || inside[i] || delim[i]) continue;
    const m = /^(#{1,6})\s+(.*?)\s*$/.exec(lines[i]);
    if (!m) continue;
    const base = ghSlug(m[2].replace(/\s+#+\s*$/, ""));
    let slug = base;
    for (let n = 1; seen.has(slug); n++) slug = `${base}-${n}`;
    seen.add(slug);
    out.push({ line: i, slug });
  }
  return out;
}

// 标题译成中文后自动锚点会变。找出被链接引用的标题，译文里要给它们补上原来的锚点。
// 返回 { required: Map<file, Map<行号, Set<锚点>>>, unmapped: [{ from, target }] }
export function anchorPlan(sha, files = scopeFiles(sha)) {
  return memo(`anchors:${sha}`, () => {
    const texts = new Map(files.map((f) => [f, splitLines(upstreamText(sha, f))]));
    const headings = new Map();
    const explicit = new Map();
    for (const [f, lines] of texts) {
      headings.set(f, new Map(scanHeadings(lines).map((h) => [h.slug, h.line])));
      const { inside } = fenceMap(lines);
      explicit.set(f, new Set(lines.flatMap((l, i) => (inside[i] ? [] : [...l.matchAll(HTML_ID)].map((m) => m[1].toLowerCase())))));
    }
    const required = new Map();
    const unmapped = [];
    for (const [f, lines] of texts) {
      const { inside } = fenceMap(lines);
      const carried = carriedFlags(lines);
      lines.forEach((l, i) => {
        if (inside[i]) return;
        for (const t of analyze(l, carried[i]).targets) {
          const { p, anchor } = splitTarget(anchorFixTarget(f, t, sha) ?? t);
          if (!anchor || isAbsolute(p)) continue;
          const target = p ? resolveRepoPath(f, p) : f;
          if (!texts.has(target)) continue;
          let frag = anchor.slice(1);
          try {
            frag = decodeURIComponent(frag).toLowerCase();
          } catch {}
          if (explicit.get(target).has(frag)) continue;
          const line = headings.get(target).get(frag);
          if (line === undefined) {
            unmapped.push({ from: f, target: t });
            continue;
          }
          if (!required.has(target)) required.set(target, new Map());
          const perFile = required.get(target);
          if (!perFile.has(line)) perFile.set(line, new Set());
          perFile.get(line).add(frag);
        }
      });
    }
    return { required, unmapped };
  });
}

// 给译文标题补上显式锚点，让上游原有的 #锚点 链接继续可用
export function ensureAnchors(zhLine, slugs) {
  let out = zhLine;
  for (const slug of slugs) {
    if (out.includes(`id="${slug}"`)) continue;
    out = /^(#{1,6}\s+)/.test(out) ? out.replace(/^(#{1,6}\s+)/, `$1<a id="${slug}"></a>`) : `<a id="${slug}"></a>${out}`;
  }
  return out;
}

// ---------- 锚点修正 ----------

// 上游自己写错的锚点在 config/anchor-fixes.json 里改正：file 是链接所在的文件，from 是上游的原样写法，to 是应指向的锚点。
// to 以 * 结尾时按前缀匹配目标文件里唯一的标题，用于编号会变的标题（如 TIPS AND TRICKS (84)）。
export const readAnchorFixes = () => memo("anchorFixes", () => readJSON("config/anchor-fixes.json"));

const headingsOf = (sha, file) =>
  memo(`headings:${sha}:${file}`, () => scanHeadings(splitLines(upstreamText(sha, file))).map((h) => h.slug));

// 返回改正后的链接目标；没有匹配的规则，或带 * 的规则找不到唯一标题时，返回 null
export function anchorFixTarget(file, target, sha) {
  for (const fx of readAnchorFixes()) {
    if (fx.file !== file || fx.from !== target) continue;
    if (!fx.to.endsWith("*")) return fx.to;
    const { p, anchor } = splitTarget(fx.to);
    const dest = p ? resolveRepoPath(file, p) : file;
    if (!lsTree(sha).has(dest)) return null;
    const prefix = anchor.slice(1, -1);
    const cands = headingsOf(sha, dest).filter((s) => s.startsWith(prefix));
    return cands.length === 1 ? `${p}#${cands[0]}` : null;
  }
  return null;
}

// ---------- 链接规范化 ----------

const ATTR = /\b(src|href)="([^"]+)"/g;

// 上游的绝对地址如果指向本地也有的内容（范围内的文件、本地目录、图片），还原成相对路径；返回值等于入参时表示没变
export function denormalizeTarget(file, target) {
  const url = readSync().upstreamUrl;
  for (const kind of ["blob", "tree"]) {
    const prefix = `${url}/${kind}/main/`;
    if (!target.startsWith(prefix)) continue;
    const body = target.slice(prefix.length);
    const dir = body.endsWith("/"); // 指向目录的地址保留结尾斜杠
    const { p, anchor } = splitTarget(dir ? body.slice(0, -1) : body);
    let decoded = p;
    try {
      decoded = decodeURIComponent(p);
    } catch {}
    const rel = path.posix.relative(path.posix.dirname(file), decoded) || ".";
    return `${dir && !anchor && !rel.endsWith("/") ? `${rel}/` : rel}${anchor}`;
  }
  return target;
}

// 规范化一个链接目标。翻译范围之外的文件和目录改指上游；已经是上游绝对地址且本地没有对应内容的，原样保留。
function normalizeTarget(file, t, sha) {
  const back = denormalizeTarget(file, t);
  if (back === t) return isAbsolute(t) ? t : rewriteTarget(file, t, sha);
  const abs = rewriteTarget(file, back, sha);
  return isAbsolute(abs) ? t : abs;
}

// 规范化一行里的链接、图片和 src/href 地址（翻译范围之外的改指上游）。行内代码里的内容不动。
export function rewriteLine(file, line, sha, carried = false) {
  return mapOutsideCode(
    line,
    (text) =>
      text
        .replace(TARGET, (m, t) => `](${normalizeTarget(file, t, sha)})`)
        .replace(ATTR, (m, k, v) => `${k}="${normalizeTarget(file, v, sha)}"`),
    carried,
  );
}

export function ensureDir(file) {
  fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
}

// 读取中文版文件，统一成 LF
export function readZh(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n");
}
