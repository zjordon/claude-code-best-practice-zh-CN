# Windows 安装

[返回 Day 0](README.md)

---

**Node.js**
- 访问 [nodejs.org](https://nodejs.org)
- 点击 **"Download Node.js (LTS)"** 按钮——这会下载 `.msi` 安装包
- 运行 `.msi` 文件，在向导里一路点 **Next**
- 接受默认设置，点 **Install**，等它装完

**验证 Node.js**
- 打开一个**新的**终端（PowerShell 或 Windows Terminal），运行：
  ```powershell
  node --version
  npm --version
  ```

**Claude Code**
- ```powershell
  npm install -g @anthropic-ai/claude-code
  ```
- 如果遇到权限错误，以**管理员身份**运行终端（右键 > 以管理员身份运行）

**验证**
- ```powershell
  claude --version
  ```

---

现在回到 [README.md](README.md) 完成认证设置。
