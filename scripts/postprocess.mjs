#!/usr/bin/env node
// 后处理：翻译完成后对中文版文件做的机械加工，可以重复执行。
//   1. 覆写：把赞助位、作者个人信息替换为译本声明或移除标记（config/overrides.json）
//   2. 链接：指向翻译范围之外的文件和目录的相对链接，改指上游仓库
//   3. 锚点：给被链接引用的标题补上原来的锚点；上游写错的锚点按 config/anchor-fixes.json 改正
//   4. 资源：把引用到的图片从上游拷进仓库
// 用法：node scripts/postprocess.mjs [文件路径...]   不带参数时处理全部范围内的文件

import fs from "node:fs";
import path from "node:path";
import {
  ROOT,
  ASSET_EXT,
  isAbsolute,
  readSync,
  scopeFiles,
  lsTree,
  upstreamText,
  upstreamBlob,
  splitLines,
  readZh,
  overrideRanges,
  anchorPlan,
  analyze,
  splitTarget,
  resolveRepoPath,
  rewriteLine,
  ensureAnchors,
  ensureDir,
  fenceMap,
  carriedFlags,
} from "./lib.mjs";

function main(targets) {
  const sha = readSync().sha;
  const all = scopeFiles(sha);
  const files = targets.length ? targets : all;
  const tree = lsTree(sha);
  const { required } = anchorPlan(sha, all);
  const assets = new Set();
  let changedFiles = 0;
  let links = 0;
  let anchors = 0;
  let stale = 0;
  let failed = false;

  for (const file of files) {
    const text = readZh(file);
    if (text === null) {
      console.log(`× ${file} — 没有译文，先运行 node scripts/chunk.mjs --assemble`);
      failed = true;
      continue;
    }
    const src = splitLines(upstreamText(sha, file));
    const zh = splitLines(text);
    if (zh.length !== src.length) {
      console.log(`× ${file} — 译文 ${zh.length} 行，上游 ${src.length} 行，行数不一致，已跳过`);
      failed = true;
      continue;
    }
    const { indices, reports } = overrideRanges(file, src);
    const need = required.get(file) ?? new Map();
    const { inside } = fenceMap(src);
    // 跨行代码的续行，上游和译文各自判断
    const srcCarried = carriedFlags(src);
    const zhCarried = carriedFlags(zh);
    let fileLinks = 0;
    let fileAnchors = 0;
    let fileStale = 0;
    const collect = (t) => {
      if (!t || isAbsolute(t)) return;
      const { p } = splitTarget(t);
      if (!p) return;
      const full = resolveRepoPath(file, p);
      if (ASSET_EXT.test(full) && tree.has(full)) assets.add(full);
    };
    const out = zh.map((line, i) => {
      if (indices.has(i)) return indices.get(i);
      if (inside[i]) return line; // 代码块里不动
      let l = rewriteLine(file, line, sha, zhCarried[i]);
      if (l !== line) fileLinks++;
      if (need.has(i)) {
        const withAnchor = ensureAnchors(l, need.get(i));
        if (withAnchor !== l) fileAnchors++;
        l = withAnchor;
      }
      // 上游没有、现在也不再需要的显式锚点（标题编号变化后留下的）去掉
      const srcIds = new Set(analyze(src[i], srcCarried[i]).ids);
      const kept = need.get(i) ?? new Set();
      const fresh = l.replace(/<a id="([^"]+)"><\/a>/g, (m, id) => (srcIds.has(id) || kept.has(id) ? m : ""));
      if (fresh !== l) {
        l = fresh;
        fileStale++;
      }
      const a = analyze(l, zhCarried[i]);
      for (const t of a.targets) collect(t);
      for (const [, v] of a.attrs) collect(v);
      return l;
    });
    links += fileLinks;
    anchors += fileAnchors;
    stale += fileStale;
    // 文件末尾是否有换行跟随上游
    const result = `${out.join("\n")}${upstreamText(sha, file).endsWith("\n") ? "\n" : ""}`;
    if (result !== text) {
      ensureDir(file);
      fs.writeFileSync(path.join(ROOT, file), result);
      changedFiles++;
      console.log(`√ ${file} — 已处理（改写链接 ${fileLinks} 行，覆写 ${indices.size} 行，补锚点 ${fileAnchors} 处${fileStale ? `，清理失效锚点 ${fileStale} 处` : ""}）`);
    } else console.log(`- ${file} — 无变化`);
    for (const rep of reports) if (rep.problem) console.log(`  注 ${rep.note}：${rep.problem}`);
  }

  let copied = 0;
  for (const p of assets) {
    const dest = path.join(ROOT, p);
    if (fs.existsSync(dest) && fs.statSync(dest).size === tree.get(p)) continue;
    ensureDir(p);
    fs.writeFileSync(dest, upstreamBlob(sha, p));
    copied++;
  }
  console.log(`\n后处理完成：改动 ${changedFiles} 个文件，改写链接 ${links} 行，补锚点 ${anchors} 处${stale ? `，清理失效锚点 ${stale} 处` : ""}，拷入资源 ${copied} 个（共引用 ${assets.size} 个）`);
  if (failed) process.exit(1);
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) console.log("用法：node scripts/postprocess.mjs [文件路径...]");
else main(args);
