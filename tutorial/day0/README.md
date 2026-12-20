# Day 0——安装 Claude Code

本指南带你在这台机器上安装 Claude Code 并完成认证，让你可以开始使用。

## 第 1 步：安装 Claude Code

选择你的操作系统：

| 操作系统 | 指南 |
|----|-------|
| Windows | [windows.md](windows.md) |
| Linux | [linux.md](linux.md) |
| macOS | [mac.md](mac.md) |

跟着你所用系统的指南操作，然后回到这里完成认证。

---

## 第 2 步：验证安装

跟着对应系统的指南操作完后，确认一切正常：

```bash
node --version    # Should show v18.x or higher
claude --version  # Should show the installed Claude Code version
```

---

## 第 3 步：登录

<img src="assets/login.png" alt="Claude Code login screen" width="50%">

在终端里运行 `claude`。首次启动时，它会让你选择登录方式。

### 方式 1：订阅（Claude Pro / Max）

- 选择 **Claude.ai account**
- 浏览器会打开——登录并授权
- 回到终端，登录完成

### 方式 2a：API 密钥（团队邀请）

团队管理员会从 Anthropic 控制台向你发出邀请。

- 你会收到一封**邀请邮件**——接受邀请并创建你的 Anthropic 账户
- 在终端里运行 `claude`
- 选择 **Anthropic API Key**
- 你的密钥会在控制台上**自动生成**——无需手动配置
- Claude Code 立刻就能开始工作

### 方式 2b：API 密钥（你已有密钥）

如果有人把密钥分享给了你（通过 Slack、邮件等），或者你自己创建过：

- 在终端里运行 `claude`
- 选择 **Anthropic API Key**
- 粘贴你的密钥（以 `sk-ant-` 开头）
- 密钥会**永久保存**——不会再问你

---