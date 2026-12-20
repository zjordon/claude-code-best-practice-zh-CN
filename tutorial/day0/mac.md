# macOS 安装

[返回 Day 0](README.md)

---

**终端**
- 打开终端（按 `Cmd + Space`，输入 "Terminal"，回车）

**Homebrew**
- 检查 Homebrew 是否已安装：
  ```bash
  brew --version
  ```
- 如果提示 "command not found"，先安装 Homebrew：
  ```bash
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  ```

**Claude Code**
- ```bash
  brew install --cask claude-code
  ```

**验证**
- ```bash
  claude --version
  ```

---

现在回到 [README.md](README.md) 完成认证设置。
