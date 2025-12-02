# 修复推送问题

## 问题
推送失败，因为个人访问令牌缺少 `workflow` 权限。

## 解决方案

### 方法 1: 更新个人访问令牌权限（推荐）

1. **访问 GitHub 令牌设置**：
   https://github.com/settings/tokens

2. **找到你之前创建的令牌**，点击编辑（或创建新令牌）

3. **在权限部分，勾选**：
   - ✅ `repo` (完整仓库访问)
   - ✅ `workflow` (更新 GitHub Action 工作流)

4. **保存并复制新令牌**

5. **重新推送**：
   ```bash
   cd /Users/yuezhang/Desktop/ithaca-transit-project
   git push origin main
   ```
   使用新令牌作为密码

### 方法 2: 临时移除 workflow 文件（快速解决）

如果你想先推送其他更新，可以临时移除 workflow 文件：

```bash
cd /Users/yuezhang/Desktop/ithaca-transit-project
git rm .github/workflows/deploy.yml
git commit -m "Temporarily remove workflow file"
git push origin main
```

之后可以再添加回来。

---

## 推荐使用方法 1

更新令牌权限后，所有文件（包括 workflow）都可以正常推送。

