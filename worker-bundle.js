/**
 * Cloudflare Worker - 论文搜索工具 (部署版本)
 * 支持获取指定作者的论文，数量不限
 */

// arXiv 搜索
async function searchArxiv(author, maxResults = 10) {
  try {
    const url = `http://export.arxiv.org/api/query?search_query=au:"${author}"&max_results=${maxResults}`;
    
    const response = await fetch(url);
    const text = await response.text();
    
    // 简化解析
    const papers = [];
    const entryRegex = /<entry>[\s\S]*?<\/entry>/g;
    let match;
    
    while ((match = entryRegex.exec(text)) !== null && papers.length < maxResults) {
      const entry = match[0];
      
      const titleMatch = entry.match(/<title>(.*?)<\/title>/);
      const yearMatch = entry.match(/<published>(\d{4})/);
      const idMatch = entry.match(/<id>(.*?)<\/id>/);
      
      // 提取作者
      const authorMatches = entry.matchAll(/<name>(.*?)<\/name>/g);
      const authors = Array.from(authorMatches).map(m => m[1]);
      
      if (titleMatch) {
        papers.push({
          title: titleMatch[1].trim(),
          authors: authors,
          year: yearMatch ? yearMatch[1] : 'Unknown',
          journal: 'arXiv',
          type: 'preprint',
          doi: idMatch ? idMatch[1] : '',
          source: 'arXiv'
        });
      }
    }
    
    return papers;
  } catch (error) {
    console.error('arXiv search error:', error);
    return [];
  }
}

// 简化的 Google Scholar 搜索（需要 API Key）
async function searchGoogleScholar(author, maxResults = 10) {
  return [];
}

// 简化的 PubMed 搜索（需要 API Key）
async function searchPubMed(author, maxResults = 10) {
  return [];
}

// 主搜索函数
async function searchPapers(author, maxResults = 10) {
  console.log(`Searching for papers by: ${author}, maxResults: ${maxResults}`);
  
  const results = {
    author: author,
    totalPapers: 0,
    sources: {},
    papers: []
  };
  
  // 并行搜索多个数据源
  const [arxivResults, scholarResults, pubmedResults] = await Promise.all([
    searchArxiv(author, maxResults),
    searchGoogleScholar(author, 0),
    searchPubMed(author, 0)
  ]);
  
  // 合并结果
  results.papers = [...arxivResults, ...scholarResults, ...pubmedResults];
  
  // 去重（基于 DOI）
  const seenDois = new Set();
  const uniquePapers = [];
  
  for (const paper of results.papers) {
    const doi = paper.doi;
    if (!seenDois.has(doi)) {
      seenDois.add(doi);
      uniquePapers.push(paper);
    }
  }
  
  results.papers = uniquePapers;
  results.totalPapers = uniquePapers.length;
  
  // 统计来源
  results.sources = {
    arxiv: arxivResults.length,
    scholar: scholarResults.length,
    pubmed: pubmedResults.length
  };
  
  // 按年份排序
  results.papers.sort((a, b) => {
    const yearA = parseInt(a.year) || 0;
    const yearB = parseInt(b.year) || 0;
    return yearB - yearA;
  });
  
  return results;
}

// 处理 HTTP 请求
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url);
  
  // CORS 处理
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  
  // 处理 OPTIONS 请求
  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  // 获取参数
  const author = url.searchParams.get('author');
  const maxResults = parseInt(url.searchParams.get('maxResults') || '10');
  
  if (!author) {
    return new Response(
      JSON.stringify({ 
        error: 'Missing required parameter',
        message: 'Please provide "author" parameter',
        example: '/api/search?author=Albert+Einstein&maxResults=20'
      }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
  
  try {
    // 调用搜索函数
    const results = await searchPapers(author, maxResults);
    
    return new Response(
      JSON.stringify(results, null, 2),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Worker error:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
}
