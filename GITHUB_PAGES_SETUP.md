# GitHub Pages 设置步骤（永久公开网站）

## 你的网站地址将是：
```
https://yue5599.github.io/ithaca-smart-transit-system/
```

## 设置步骤：

### 步骤 1: 推送代码到 GitHub

代码应该已经推送了。如果还没有，运行：
```bash
cd /Users/yuezhang/Desktop/ithaca-transit-project
git push origin main
```

### 步骤 2: 启用 GitHub Pages

1. **访问你的仓库**：
   https://github.com/yue5599/ithaca-smart-transit-system

2. **点击 "Settings" 标签**（在仓库页面顶部）

3. **在左侧菜单中找到 "Pages"**（在 "Code and automation" 部分）

4. **在 "Source" 部分**：
   - 选择 **"GitHub Actions"**（推荐，因为我已经配置好了自动部署）
   - 或者选择 **"Deploy from a branch"**：
     - Branch: 选择 `main`
     - Folder: 选择 `/ (root)`

5. **点击 "Save"**

6. **等待 1-2 分钟**，GitHub 会开始部署

### 步骤 3: 查看部署状态

1. **点击仓库顶部的 "Actions" 标签**
2. **查看 "Deploy to GitHub Pages" 工作流**
3. **等待显示绿色的 ✓**，表示部署成功

### 步骤 4: 访问你的网站

部署成功后，访问：
```
https://yue5599.github.io/ithaca-smart-transit-system/
```

## 如果使用 GitHub Actions（已配置）

我已经为你创建了自动部署工作流（`.github/workflows/deploy.yml`），所以：

1. **只需在 Settings → Pages 中选择 "GitHub Actions"**
2. **每次你推送代码到 main 分支，网站会自动更新**

## 故障排除

如果网站无法访问：

1. **检查 Actions 标签**：确保部署工作流成功完成
2. **等待几分钟**：首次部署可能需要 5-10 分钟
3. **检查 Settings → Pages**：确保已启用
4. **确保 index.html 在根目录**：✅ 已确认

## 自定义域名（可选）

如果你想使用自己的域名：

1. 在 Settings → Pages → Custom domain 中输入你的域名
2. 按照提示配置 DNS 记录

---

**你的永久网站地址**：
🔗 **https://yue5599.github.io/ithaca-smart-transit-system/**

