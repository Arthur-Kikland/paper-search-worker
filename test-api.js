/**
 * API 测试文件
 * 测试论文搜索 Worker
 */

async function testSearchAPI() {
    // 替换为你的 Worker URL
    const workerUrl = 'https://paper-search-worker.your-worker.workers.dev';
    
    console.log('🧪 开始测试论文搜索 API');
    console.log('=====================================');
    console.log(`Worker URL: ${workerUrl}`);
    console.log('');
    
    // 测试 1: 基本搜索
    console.log('📝 测试 1: 基本搜索');
    console.log('-------------------------------------');
    try {
        const response = await fetch(`${workerUrl}/api/search?author=Albert+Einstein`);
        const data = await response.json();
        
        if (data.error) {
            console.log(`❌ 错误: ${data.message}`);
        } else {
            console.log(`✅ 找到 ${data.totalPapers} 篇论文`);
            console.log(`📊 数据源分布:`, data.sources);
            console.log('');
            
            if (data.papers.length > 0) {
                console.log('📄 前3篇论文:');
                data.papers.slice(0, 3).forEach((paper, index) => {
                    console.log(`${index + 1}. ${paper.title}`);
                    console.log(`   年份: ${paper.year}`);
                    console.log(`   作者: ${paper.authors.slice(0, 3).join(', ')}${paper.authors.length > 3 ? '...' : ''}`);
                    console.log(`   来源: ${paper.source}`);
                    console.log(`   DOI: ${paper.doi}`);
                    console.log('');
                });
            }
        }
    } catch (error) {
        console.log(`❌ 请求失败: ${error.message}`);
    }
    
    console.log('');
    
    // 测试 2: 自定义结果数量
    console.log('📝 测试 2: 自定义结果数量');
    console.log('-------------------------------------');
    try {
        const response = await fetch(`${workerUrl}/api/search?author=Albert+Einstein&maxResults=5`);
        const data = await response.json();
        
        if (data.error) {
            console.log(`❌ 错误: ${data.message}`);
        } else {
            console.log(`✅ 找到 ${data.totalPapers} 篇论文`);
        }
    } catch (error) {
        console.log(`❌ 请求失败: ${error.message}`);
    }
    
    console.log('');
    
    // 测试 3: 中文作者
    console.log('📝 测试 3: 中文作者');
    console.log('-------------------------------------');
    try {
        const response = await fetch(`${workerUrl}/api/search?author=爱因斯坦&maxResults=5`);
        const data = await response.json();
        
        if (data.error) {
            console.log(`❌ 错误: ${data.message}`);
        } else {
            console.log(`✅ 找到 ${data.totalPapers} 篇论文`);
        }
    } catch (error) {
        console.log(`❌ 请求失败: ${error.message}`);
    }
    
    console.log('');
    console.log('=====================================');
    console.log('✅ 测试完成！');
}

// 运行测试
testSearchAPI();
