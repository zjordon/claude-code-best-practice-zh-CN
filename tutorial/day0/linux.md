# Linux 安装

[返回 Day 0](README.md)

## 前置条件

你需要 **Node.js v18 或更高版本**和 **npm**。

## 第 1 步：安装 Node.js

### 方案 A：通过 nodejs.org 下载页配合 fnm（推荐）

**fnm**（Fast Node Manager）是 Node.js 官方推荐的工具。它快速、轻量，之后需要时还能轻松切换 Node 版本。

1. 打开浏览器，访问 [nodejs.org/en/download](https://nodejs.org/en/download)。

2. 你会看到一排下拉框，文字是：**"Get Node.js® vXX.XX.X (LTS) for __ using __ with __"**。按下表设置各下拉框：

   | 下拉框 | 选择 |
   |----------|--------|
   | Version | **vXX.XX.X (LTS)**——保持默认的 LTS 版本，不要改 |
   | OS | **Linux** |
   | Package Manager | **fnm**（在 "Recommended (Official)" 分类下） |
   | Package Format | **npm**——保持默认 |

3. 页面会显示你要运行的确切命令。打开终端复制粘贴即可。它们大致长这样：

   ```bash
   # Step 1 — Install fnm
   curl -fsSL https://fnm.vercel.app/install | bash

   # Step 2 — Restart your terminal or reload your shell profile
   source ~/.bashrc   # or: source ~/.zshrc (if you use zsh)

   # Step 3 — Install Node.js
   fnm install 24   # The page will show the exact version number
   ```

   > 版本号可能与上面不同——始终以网站显示的为准。

4. **关闭并重新打开终端**（或运行上面的 `source` 命令），让 `fnm`、`node` 和 `npm` 可用。

> **为什么选 fnm？** 它属于 Node.js 下载页上的 "Recommended (Official)" 分类。和 nvm 一样，它把 Node 装进你的主目录，npm 全局安装永远不需要 `sudo`——但 fnm 明显更快（用 Rust 编写），并且在 Windows、macOS、Linux 上的行为一致。

### 方案 B：使用发行版的包管理器

这样更快，但可能装上较旧版本的 Node.js。**装完务必检查版本**——如果低于 v18，改用方案 A。

**Ubuntu / Debian：**

```bash
sudo apt update
sudo apt install -y nodejs npm

# Check the version
node --version   # Must be v18 or higher
```

**Fedora：**

```bash
sudo dnf install -y nodejs npm
```

**Arch Linux：**

```bash
sudo pacman -S nodejs npm
```

### 方案 C：NodeSource（用 apt 装最新 LTS，不用 nvm）

适合想装最新 LTS 又不想用 nvm 的 Ubuntu/Debian 用户：

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

## 第 2 步：验证 Node.js

```bash
node --version
npm --version
```

两者都应打印版本号。`node --version` 必须显示 v18.x 或更高。

## 第 3 步：安装 Claude Code

```bash
npm install -g @anthropic-ai/claude-code
```

> **遇到权限错误？**
> - 如果你用的是 **fnm** 或 **nvm**：不该出现这个错误。确认它已生效（`which node` 应指向你主目录内的路径，而不是 `/usr/...`）。
> - 如果你用的是系统安装：要么用 `sudo npm install -g @anthropic-ai/claude-code`，要么修复 npm 全局目录的权限：
>   ```bash
>   mkdir -p ~/.npm-global
>   npm config set prefix '~/.npm-global'
>   echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
>   source ~/.bashrc
>   ```

## 第 4 步：验证 Claude Code

```bash
claude --version
```

应该能看到打印出来的 Claude Code 版本号。现在回到 [README.md](README.md) 完成认证设置。

---

## 备注

- **WSL（Windows Subsystem for Linux）：**本指南在 WSL 里同样适用。直接在你的 WSL 终端里照做即可。
- **PATH 问题：**如果安装后找不到 `claude`，请确认 npm 的全局 bin 目录在你的 PATH 里。运行 `npm config get prefix`——该路径下的 `bin/` 子目录需要出现在 PATH 中。
