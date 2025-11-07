# 快速部署指南 - Quick Deployment Guide

## 方法 1: Netlify Drop（最简单 - 无需账户）⭐ 推荐

**步骤：**
1. 访问：https://app.netlify.com/drop
2. 将整个 `ithaca-transit-project` 文件夹拖放到页面上
3. 等待几秒钟，你会得到一个公开的网址（例如：`https://random-name-123.netlify.app`）
4. 分享这个网址，所有人都可以访问！

**优点：**
- 完全免费
- 无需注册账户
- 即时部署
- 自动HTTPS
- 全球CDN加速

---

## 方法 2: GitHub Pages（需要GitHub账户）

**步骤：**
1. 在GitHub上创建一个新仓库（https://github.com/new）
2. 仓库名称可以是：`ithaca-transit` 或任何你喜欢的名字
3. 在终端运行以下命令：

```bash
cd /Users/yuezhang/Desktop/ithaca-transit-project
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

4. 在GitHub仓库页面，进入 Settings > Pages
5. 在 Source 选择 `main` 分支和 `/ (root)` 文件夹
6. 点击 Save
7. 你的网站将在几分钟后可用：`https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`

---

## 方法 3: Vercel（免费，需要账户）

**步骤：**
1. 安装 Vercel CLI：`npm i -g vercel`
2. 在项目目录运行：`vercel`
3. 按照提示操作
4. 获得公开网址

---

## 当前状态

✅ Git仓库已初始化
✅ 所有文件已提交
✅ 准备部署

**下一步：选择上述任一方法进行部署！**


