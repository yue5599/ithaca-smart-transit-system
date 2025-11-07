# GitHub 连接和推送代码完整指南

## 📍 当前状态

你的本地代码已经连接到 GitHub 仓库：
- **仓库地址**: https://github.com/yue5599/ithaca-smart-transit-system.git
- **本地分支**: main
- **待推送的提交**: 3 个

---

## 🔗 步骤 1: 在 GitHub 上确认仓库

1. **访问你的仓库**：
   https://github.com/yue5599/ithaca-smart-transit-system

2. **你应该能看到**：
   - 仓库名称：`ithaca-smart-transit-system`
   - 可能显示 "This repository is empty" 或已经有一些文件

---

## 💻 步骤 2: 在终端推送代码

### 方法 A: 使用终端（推荐）

1. **打开终端**（Terminal）

2. **运行以下命令**：
   ```bash
   cd /Users/yuezhang/Desktop/ithaca-transit-project
   git push origin main
   ```

3. **如果提示输入用户名和密码**：
   - **Username**: `yue5599`
   - **Password**: 使用**个人访问令牌**（不是GitHub密码）

### 如何创建个人访问令牌：

1. **在 GitHub 网页上**：
   - 点击右上角头像 → **Settings**
   - 左侧菜单找到 **Developer settings**
   - 点击 **Personal access tokens** → **Tokens (classic)**
   - 点击 **Generate new token** → **Generate new token (classic)**

2. **填写信息**：
   - **Note**: `Push to ithaca-transit`
   - **Expiration**: 选择 90 days 或 No expiration
   - **勾选权限**: 至少勾选 `repo`（完整仓库访问权限）

3. **生成并复制令牌**：
   - 点击 "Generate token"
   - **重要**: 立即复制令牌（只显示一次！）
   - 格式类似：`ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

4. **在终端使用**：
   - 当 `git push` 提示输入密码时，粘贴这个令牌

---

## 🌐 步骤 3: 在 GitHub 网页上查看代码

推送成功后：

1. **刷新仓库页面**：
   https://github.com/yue5599/ithaca-smart-transit-system

2. **你应该能看到所有文件**：
   - `index.html`
   - `styles.css`
   - `app.js`
   - `bus-info.html`
   - 等等...

3. **查看文件**：
   - 点击文件名可以查看内容
   - 点击 "Code" 标签可以看到所有文件

---

## 🚀 步骤 4: 启用 GitHub Pages（创建永久网站）

推送代码后：

1. **在仓库页面，点击 "Settings" 标签**（在顶部导航栏）

2. **左侧菜单找到 "Pages"**（在 "Code and automation" 部分）

3. **在 "Source" 部分**：
   - 选择 **"GitHub Actions"**（推荐）
   - 或选择 **"Deploy from a branch"**：
     - Branch: `main`
     - Folder: `/ (root)`

4. **点击 "Save"**

5. **等待 1-2 分钟**

6. **访问你的网站**：
   https://yue5599.github.io/ithaca-smart-transit-system/

---

## 📊 GitHub 界面说明

### 仓库页面主要区域：

1. **顶部导航栏**：
   - `Code` - 查看代码文件
   - `Issues` - 问题跟踪
   - `Pull requests` - 合并请求
   - `Actions` - 查看自动部署状态
   - `Settings` - 仓库设置（在这里启用 Pages）

2. **文件列表**：
   - 显示所有文件和文件夹
   - 点击可以查看内容

3. **右侧信息**：
   - About - 仓库描述
   - Releases - 版本发布
   - Packages - 包管理

---

## 🔍 如何查看推送历史

1. **在仓库页面**：
   - 点击 "Commits"（在文件列表上方）
   - 可以看到所有提交历史

2. **查看 Actions（自动部署）**：
   - 点击 "Actions" 标签
   - 可以看到 "Deploy to GitHub Pages" 工作流
   - 绿色 ✓ 表示成功

---

## ❓ 常见问题

### Q: 推送时提示 "Authentication failed"
**A**: 使用个人访问令牌而不是GitHub密码

### Q: 推送时提示 "Permission denied"
**A**: 确保个人访问令牌有 `repo` 权限

### Q: 在 GitHub 上看不到文件
**A**: 
- 确保推送成功（检查终端是否有错误）
- 刷新页面
- 检查是否在正确的仓库

### Q: 如何确认代码已推送？
**A**: 
- 访问仓库页面，应该能看到所有文件
- 点击 "Commits" 查看提交历史

---

## ✅ 快速检查清单

- [ ] 在终端运行 `git push origin main`
- [ ] 使用个人访问令牌作为密码
- [ ] 在 GitHub 仓库页面看到文件
- [ ] 在 Settings → Pages 启用 GitHub Pages
- [ ] 等待部署完成
- [ ] 访问 https://yue5599.github.io/ithaca-smart-transit-system/

---

## 🎯 下一步

完成推送后，告诉我，我会帮你检查部署状态！

