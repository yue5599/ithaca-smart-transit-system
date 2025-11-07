# GitHub 仓库设置指南

## 步骤 1: 在 GitHub 上创建新仓库

1. 登录 GitHub：https://github.com
2. 点击右上角的 "+" 号，选择 "New repository"
3. 填写仓库信息：
   - **Repository name**: `ithaca-transit` (或你喜欢的名字)
   - **Description**: Ithaca Public Smart Transit Optimization Website
   - **Visibility**: 选择 **Public** (这样所有人都可以访问)
   - **不要** 勾选 "Initialize this repository with a README"（我们已经有了）
4. 点击 "Create repository"

## 步骤 2: 获取仓库 URL

创建仓库后，GitHub 会显示仓库页面，你会看到类似这样的 URL：

```
https://github.com/YOUR_USERNAME/ithaca-transit.git
```

这就是你的仓库 URL！

## 步骤 3: 连接本地代码到 GitHub

在终端运行以下命令（将 `YOUR_USERNAME` 和 `ithaca-transit` 替换为你的实际信息）：

```bash
cd /Users/yuezhang/Desktop/ithaca-transit-project

# 添加远程仓库
git remote add origin https://github.com/YOUR_USERNAME/ithaca-transit.git

# 重命名分支为 main（GitHub 默认使用 main）
git branch -M main

# 推送代码到 GitHub
git push -u origin main
```

## 步骤 4: 启用 GitHub Pages（让网站公开访问）

1. 在 GitHub 仓库页面，点击 **Settings**
2. 在左侧菜单找到 **Pages**
3. 在 "Source" 部分：
   - Branch: 选择 `main`
   - Folder: 选择 `/ (root)`
4. 点击 **Save**
5. 等待几分钟，你的网站将在以下地址可用：
   ```
   https://YOUR_USERNAME.github.io/ithaca-transit/
   ```

## 示例命令

假设你的 GitHub 用户名是 `john`，仓库名是 `ithaca-transit`：

```bash
cd /Users/yuezhang/Desktop/ithaca-transit-project
git remote add origin https://github.com/john/ithaca-transit.git
git branch -M main
git push -u origin main
```

然后网站地址将是：`https://john.github.io/ithaca-transit/`

---

**提示：** 如果你还没有创建 GitHub 仓库，请先完成步骤 1，然后告诉我你的仓库 URL，我可以帮你运行命令。


