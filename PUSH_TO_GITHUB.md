# 推送代码到 GitHub 指南

你的仓库 URL 已配置：`https://github.com/yue5599/ithaca-smart-transit-system.git`

## 方法 1: 使用 GitHub 个人访问令牌 (推荐)

### 步骤：

1. **创建个人访问令牌 (Personal Access Token)**
   - 访问：https://github.com/settings/tokens
   - 点击 "Generate new token" → "Generate new token (classic)"
   - 填写名称：`ithaca-transit-push`
   - 选择过期时间（建议选择 90 天或更长）
   - **勾选权限**：至少勾选 `repo` (完整仓库访问权限)
   - 点击 "Generate token"
   - **重要**：复制生成的令牌（只显示一次！）

2. **推送代码**
   在终端运行：
   ```bash
   cd /Users/yuezhang/Desktop/ithaca-transit-project
   git push -u origin main
   ```
   
   当提示输入用户名时，输入：`yue5599`
   当提示输入密码时，**粘贴你的个人访问令牌**（不是GitHub密码）

---

## 方法 2: 使用 GitHub CLI (更简单)

如果你安装了 GitHub CLI：

```bash
# 安装 GitHub CLI (如果还没有)
brew install gh

# 登录 GitHub
gh auth login

# 推送代码
cd /Users/yuezhang/Desktop/ithaca-transit-project
git push -u origin main
```

---

## 方法 3: 使用 SSH (推荐长期使用)

### 步骤：

1. **生成SSH密钥**（如果还没有）
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   # 按回车使用默认路径，可以设置密码或不设置
   ```

2. **添加SSH密钥到GitHub**
   ```bash
   # 复制公钥内容
   cat ~/.ssh/id_ed25519.pub
   ```
   - 复制输出的内容
   - 访问：https://github.com/settings/keys
   - 点击 "New SSH key"
   - 粘贴密钥内容，保存

3. **更改远程仓库URL为SSH**
   ```bash
   cd /Users/yuezhang/Desktop/ithaca-transit-project
   git remote set-url origin git@github.com:yue5599/ithaca-smart-transit-system.git
   ```

4. **推送代码**
   ```bash
   git push -u origin main
   ```

---

## 快速检查

运行以下命令确认远程仓库配置正确：

```bash
cd /Users/yuezhang/Desktop/ithaca-transit-project
git remote -v
```

应该显示：
```
origin  https://github.com/yue5599/ithaca-smart-transit-system.git (fetch)
origin  https://github.com/yue5599/ithaca-smart-transit-system.git (push)
```

---

## 推送成功后

1. 访问你的仓库：https://github.com/yue5599/ithaca-smart-transit-system
2. 你应该能看到所有文件

3. **启用 GitHub Pages**（让网站公开访问）：
   - 在仓库页面，点击 **Settings**
   - 左侧菜单找到 **Pages**
   - Source: 选择 `main` 分支和 `/ (root)` 文件夹
   - 点击 **Save**
   - 几分钟后，网站将在以下地址可用：
     ```
     https://yue5599.github.io/ithaca-smart-transit-system/
     ```

---

**推荐使用方法1（个人访问令牌）或方法2（GitHub CLI）最简单快捷！**


