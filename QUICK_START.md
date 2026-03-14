# 🚀 快速开始指南

## 📋 一键部署（3步完成）

### 步骤 1: 安装依赖

```bash
cd /home/ship_05699738/workspace/paper-search-worker
npm install
```

### 步骤 2: 部署到 Cloudflare

```bash
# 安装 Wrangler（如果还没有）
npm install -g wrangler

# 登录 Cloudflare
wrangler login

# 部署
wrangler deploy
```

### 步骤 3: 测试 API

```bash
# 替换为你的 Worker URL
WORKER_URL="https://paper-search-worker.your-worker.workers.dev"

# 测试搜索
curl "${WORKER_URL}/api/search?author=Albert+Einstein&maxResults=10"
```

## 📖 完整文档

- 📚 **README.md** - 详细功能说明
- 📋 **GITHUB_DEPLOYMENT_GUIDE.md** - GitHub 部署步骤
- 📊 **PROJECT_SUMMARY.md** - 项目总结

## 🔑 所需 API Keys

### 必需
1. **SerpApi Key** - https://serpapi.com/
2. **NCBI API Key** - https://www.ncbi.nlm.nih.gov/account/

## 💡 常见使用

### 搜索论文

```bash
curl "https://paper-search-worker.your-worker.workers.dev/api/search?author=Albert+Einstein&maxResults=50"
```

### JavaScript 示例

```javascript
const response = await fetch(
  'https://paper-search-worker.your-worker.workers.dev/api/search?author=Albert+Einstein&maxResults=20'
);
const data = await response.json();
console.log(`找到 ${data.totalPapers} 篇论文`);
```

### Python 示例

```python
import requests

response = requests.get(
  'https://paper-search-worker.your-worker.workers.dev/api/search',
  params={'author': 'Albert Einstein', 'maxResults': 20}
)
data = response.json()
print(f"找到 {data['totalPapers']} 篇论文")
```

## 📊 API 端点

```
GET /api/search?author={作者名}&maxResults={数量}
```

### 参数

- `author` (必需): 作者姓名
- `maxResults` (可选): 返回结果数量，默认 10

### 响应示例

```json
{
  "author": "Albert Einstein",
  "totalPapers": 10,
  "sources": {
    "arxiv": 3,
    "pubmed": 4,
    "scholar": 3
  },
  "papers": [...]
}
```

## 🎯 支持的搜索源

- 📚 **arXiv** - 预印本服务器
- 📖 **PubMed** - 生物医学文献
- 🔍 **Google Scholar** - 综合学术搜索

## 🔧 故障排除

### 问题：部署失败

```bash
# 检查 Wrangler 版本
wrangler --version

# 重新安装
npm install -g wrangler

# 检查登录状态
wrangler whoami
```

### 问题：API 返回错误

1. 检查 API Keys 是否配置
2. 查看日志：`wrangler tail`
3. 检查网络连接

### 问题：结果为空

- 确认作者姓名拼写正确
- 尝试不同的姓名格式
- 检查 API Keys 是否有效

## 📞 获取帮助

- 📖 查看 README.md
- 📋 查看 GITHUB_DEPLOYMENT_GUIDE.md
- 🐛 提交 Issue
- 💬 提交 Pull Request

---

**开始使用吧！** 🚀🎉
