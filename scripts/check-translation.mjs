#!/usr/bin/env node
// 中文版校验：逐行对照上游原文，检查译文没有破坏结构。
//   node scripts/check-translation.mjs              校验整个仓库
//   node scripts/check-translation.mjs C001 C002    只校验 .work 里这几个片段
//   node scripts/check-translation.mjs --chunks all

import fs from "node:fs";
import path from "node:path";
import {
  ROOT,
  FORBIDDEN,
  ASSET_EXT,
  isAbsolute,
  readJSON,
  readSync,
  readZh,
  readScopeConfig,
  scopeFiles,
  lsTree,
  upstreamText,
  splitLines,
  lineStates,
  checkPair,
  overrideRanges,
  anchorPlan,
  analyze,
  splitTarget,
  resolveRepoPath,
  fenceMap,
  globToRegExp,
} from "./lib.mjs";
import { printResult } from "./report.mjs";

const args = process.argv.slice(2);
const sha = readSync().sha;
let totalProblems = 0;
let totalWarnings = 0;

function summary(unit) {
  console.log(`\n${unit}校验完成：问题 ${totalProblems} 个，疑似未翻译 ${totalWarnings} 处`);
  process.exit(totalProblems ? 1 : 0);
}

function chunkMode(ids) {
  const plan = readJSON(".work/plan.json");
  if (plan.sha !== sha) {
    console.log(`× .work/plan.json 对应的上游 commit（${plan.sha.slice(0, 7)}）与 sync.json（${sha.slice(0, 7)}）不一致，请重新执行 node scripts/chunk.mjs --plan`);
    process.exit(1);
  }
  for (const id of ids) {
    const c = plan.chunks.find((x) => x.id === id);
    if (!c) {
      console.log(`× ${id} 不在 .work/plan.json 里`);
      totalProblems++;
      continue;
    }
    const outPath = path.join(ROOT, ".work", "out", `${id}.md`);
    if (!fs.existsSync(outPath)) {
      console.log(`× ${id} ${c.file} L${c.start}-${c.end} — 缺少译文文件 .work/out/${id}.md`);
      totalProblems++;
      continue;
    }
    const all = splitLines(upstreamText(sha, c.file));
    const src = all.slice(c.start - 1, c.end);
    const zh = splitLines(fs.readFileSync(outPath, "utf8").replace(/\r\n/g, "\n"));
    const r = checkPair(src, zh, { fromFile: c.file, sha, states: lineStates(all).slice(c.start - 1, c.end), raw: true });
    totalProblems += r.problems.length;
    totalWarnings += r.warnings.length;
    printResult(id, `${c.file} L${c.start}-${c.end}`, r);
  }
  summary("片段");
}

function walk(dir, base = "") {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", ".upstream", ".work", "node_modules"].includes(ent.name)) continue;
    const rel = base ? `${base}/${ent.name}` : ent.name;
    if (ent.isDirectory()) out.push(...walk(path.join(dir, ent.name), rel));
    else out.push(rel);
  }
  return out;
}

function fullMode() {
  const files = scopeFiles(sha);
  const { required, unmapped } = anchorPlan(sha, files);
  const repoFiles = walk(ROOT);
  const repoSet = new Set(repoFiles);
  const tree = lsTree(sha);

  // 本仓库自己的 skill 入口放在 .claude/skills/ 下，不算违规；上游同路径的文件仍然不许出现
  const ownSkill = /^\.claude\/skills\//;
  for (const g of readScopeConfig().never) {
    const re = globToRegExp(g);
    for (const f of repoFiles) {
      if (re.test(f) && !(ownSkill.test(f) && !tree.has(f))) {
        console.log(`× 约定不收录的文件出现在仓库里：${f}`);
        totalProblems++;
      }
    }
  }
  // 本仓库自己的文件（恰好与上游同名的不算违规）
  const own = new Set(["LICENSE", ".gitignore", ".gitattributes"]);
  for (const f of repoFiles) {
    if (tree.has(f) && !files.includes(f) && !ASSET_EXT.test(f) && !own.has(f)) {
      console.log(`× 上游文件不在翻译范围内，却出现在仓库里：${f}`);
      totalProblems++;
    }
  }
  for (const [needle, why] of FORBIDDEN) {
    for (const f of repoFiles) {
      if (f.includes(needle)) {
        console.log(`× 仓库里有不应出现的文件（${why}）：${f}`);
        totalProblems++;
      }
    }
  }

  for (const file of files) {
    const srcText = upstreamText(sha, file);
    const src = splitLines(srcText);
    const text = readZh(file);
    if (text === null) {
      console.log(`× ${file} — 缺少译文`);
      totalProblems++;
      continue;
    }
    if (text.endsWith("\n") !== srcText.endsWith("\n")) {
      console.log(`× ${file} — 文件末尾${srcText.endsWith("\n") ? "应有" : "不应有"}换行，须与上游一致`);
      totalProblems++;
    }
    const zh = splitLines(text);
    const { indices, reports } = overrideRanges(file, src);
    for (const rep of reports) if (rep.problem) console.log(`注 ${file} — ${rep.note}：${rep.problem}`);

    const r = checkPair(src, zh, {
      fromFile: file,
      sha,
      states: lineStates(src),
      expected: indices,
      anchors: required.get(file),
    });
    totalProblems += r.problems.length;
    totalWarnings += r.warnings.length;
    printResult(file, `${zh.length} 行`, r);

    const joined = zh.join("\n");
    for (const [needle, why] of FORBIDDEN) {
      if (joined.includes(needle)) {
        console.log(`  × ${file} 含有不应出现的内容（${why}）：${needle}`);
        totalProblems++;
      }
    }
    const { inside } = fenceMap(src);
    const missing = new Set();
    const broken = new Set();
    for (let i = 0; i < zh.length; i++) {
      if (inside[i] || indices.has(i)) continue;
      for (const t of analyze(zh[i]).targets) {
        if (!t || t.startsWith("#") || isAbsolute(t)) continue;
        const { p } = splitTarget(t);
        if (!p) continue;
        const full = resolveRepoPath(file, p).replace(/\/+$/, "");
        const hasDir = (set) => [...set].some((f) => f.startsWith(full + "/"));
        if (repoSet.has(full) || hasDir(repoSet)) continue;
        // 上游里有这个文件而仓库里没有，才是翻译的问题；上游自己就写错的链接原样保留
        (tree.has(full) || hasDir(tree.keys()) ? missing : broken).add(t);
      }
    }
    for (const t of missing) {
      console.log(`  × ${file} 引用的文件在仓库里不存在：${t}`);
      totalProblems++;
    }
    for (const t of broken) console.log(`  注 ${file} — 上游本身失效的相对链接，原样保留：${t}`);
  }

  for (const u of unmapped) console.log(`注 上游本身就失效的锚点链接，原样保留：${u.from} -> ${u.target}`);

  const license = readZh("LICENSE");
  if (license !== upstreamText(sha, "LICENSE")) {
    console.log("× LICENSE 必须与上游的 LICENSE 逐字一致（MIT 要求保留原始版权声明和许可声明）");
    totalProblems++;
  }
  summary("全仓库");
}

if (args.length) {
  const ids = args.includes("--chunks") ? (args.includes("all") ? readJSON(".work/plan.json").chunks.map((c) => c.id) : args.filter((a) => a !== "--chunks")) : args;
  chunkMode(ids);
} else fullMode();
