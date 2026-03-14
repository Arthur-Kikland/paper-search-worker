#!/bin/bash

echo "🚀 论文搜索 Cloudflare Worker 部署脚本"
echo "====================================="
echo ""

# 检查是否安装了 wrangler
if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler 未安装"
    echo "请先安装: npm install -g wrangler"
    exit 1
fi

# 登录 Cloudflare
echo "🔐 登录 Cloudflare..."
wrangler login

# 部署 Worker
echo ""
echo "📦 部署到 Cloudflare Workers..."
wrangler deploy

echo ""
echo "✅ 部署完成！"
echo ""
echo "📋 使用方法:"
echo "1. 获取你的 Worker URL: https://paper-search-worker.your-worker.workers.dev"
echo "2. 使用示例:"
echo "   curl \"https://paper-search-worker.your-worker.workers.dev/api/search?author=Albert+Einstein&maxResults=20\""
