# 📋 GitHub 仓库创建和部署指南

## 第一步：创建 GitHub 仓库

### 1.1 创建新仓库

1. 访问 https://github.com/new
2. 仓库名称：`paper-search-worker`
3. 描述：`Academic Paper Search Cloudflare Worker`
4. 设置为 Public 或 Private
5. 不要初始化 README、.gitignore 或 license
6. 点击 "Create repository"

### 1.2 复制仓库 URL

```
https://github.com/Arthur-Kikland/paper-search-worker.git
```

## 第二步：初始化 Git 仓库

### 2.1 在本地初始化 Git

```bash
cd /home/ship_05699738/workspace/paper-search-worker

# 初始化 Git
git init

# 添加所有文件
git add .

# 创建初始提交
git commit -m "Initial commit: Paper Search Cloudflare Worker"

# 添加远程仓库
git remote add origin https://github.com/Arthur-Kikland/paper-search-worker.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

## 第三步：配置和部署到 Cloudflare Workers

### 3.1 安装 Wrangler CLI

```bash
# 全局安装 Wrangler
npm install -g wrangler

# 或在项目目录安装
cd /home/ship_05699738/workspace/paper-search-worker
npm install
```

### 3.2 登录 Cloudflare

```bash
wrangler login
```

这会打开浏览器让你授权 Cloudflare 访问你的 GitHub 账号。

### 3.3 创建 Worker

```bash
wrangler init paper-search-worker
```

### 3.4 配置 wrangler.toml

将项目中的 `wrangler.toml` 内容复制到刚创建的 Worker 配置中。

### 3.5 部署

```bash
wrangler deploy
```

## 第四步：获取 Worker URL

部署成功后，你会看到类似这样的输出：

```
✨ Success! Uploaded paper-search-worker
  https://paper-search-worker.your-account.workers.dev
```

## 第五步：测试 API

### 5.1 基本测试

```bash
# 测试搜索功能
curl "https://paper-search-worker.your-worker.workers.dev/api/search?author=Albert+Einstein"
```

### 5.2 自定义结果数量

```bash
curl "https://paper-search-worker.your-worker.workers.dev/api/search?author=Albert+Einstein&maxResults=50"
```

### 5.3 使用示例代码

创建 `test-api.js`：

```javascript
// 测试 API
async function testSearch() {
    const workerUrl = 'https://paper-search-worker.your-worker.workers.dev';
    
    const response = await fetch(`${workerUrl}/api/search?author=Albert+Einstein&maxResults=20`);
    const data = await response.json();
    
    console.log(`找到 ${data.totalPapers} 篇论文:`);
    data.papers.forEach((paper, index) => {
        console.log(`${index + 1}. ${paper.title}`);
        console.log(`   作者: ${paper.authors.join(', ')}`);
        console.log(`   年份: ${paper.year}`);
        console.log(`   来源: ${paper.source}`);
        console.log(`   DOI: ${paper.doi}`);
        console.log('');
    });
}

testSearch();
```

运行测试：

```bash
node test-api.js
```

## 第六步：配置环境变量

### 6.1 在 Cloudflare Dashboard 中配置

1. 访问 https://dash.cloudflare.com
2. 选择 Workers & Pages
3. 点击你的 Worker
4. 进入 "Settings" > "Environment Variables"
5. 添加以下变量：

```
SERPAPI_KEY = your_serpapi_key
NCBI_API_KEY = your_ncbi_api_key
```

### 6.2 更新代码以使用环境变量

修改 `src/index.js` 中的代码，使用环境变量：

```javascript
// 使用 Cloudflare 环境变量
const SERPAPI_KEY = env.SERPAPI_KEY;
const NCBI_API_KEY = env.NCBI_API_KEY;
```

### 6.3 重新部署

```bash
wrangler deploy
```

## 第七步：设置自定义域名（可选）

### 7.1 获取域名

如果你有自己的域名，可以配置自定义域名。

### 7.2 配置 DNS

1. 在 Cloudflare Dashboard 中，进入你的 Worker
2. 点击 "Settings" > "Triggers"
3. 点击 "Add Custom Domain"
4. 输入你的域名（如 `search.yourdomain.com`）

## 常见问题

### Q1: 如何更新代码？

```bash
# 修改代码后
git add .
git commit -m "Update code"
git push

# 重新部署
wrangler deploy
```

### Q2: 如何查看日志？

```bash
wrangler tail
```

### Q3: 如何设置限流？

在 `wrangler.toml` 中添加：

```toml
[limits]
cpu_ms = 500
memory_mb = 128
```

### Q4: 如何查看使用统计？

在 Cloudflare Dashboard 中查看 Worker 的使用情况和计费。

## 生产环境建议

1. **使用环境变量**：不要硬编码 API keys
2. **设置限流**：防止滥用
3. **添加认证**：保护 API 端点
4. **监控日志**：定期查看运行状态
5. **备份配置**：保存所有配置信息

## 下一步

- 📚 添加更多数据源
- 🎨 改进 UI 界面
- 🔧 添加更多搜索功能
- 📊 支持导出功能

---

**祝你部署顺利！** 🎉
