/**
 * Cloudflare Worker - 论文搜索工具
 * 支持获取指定作者的论文，数量不限
 */

// Google Scholar API 搜索
async function searchGoogleScholar(author, maxResults = 10) {
  try {
    const encodedAuthor = encodeURIComponent(author);
    const url = `https://serpapi.com/search?q=${encodedAuthor}&api_key=${SERPAPI_KEY}&source=gsc&num=${maxResults}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.error) {
      console.error('Google Scholar API Error:', data.error);
      return [];
    }
    
    return data.organic_results || [];
  } catch (error) {
    console.error('Google Scholar search error:', error);
    return [];
  }
}

// arXiv 搜索
async function searchArxiv(author, maxResults = 10) {
  try {
    const url = `http://export.arxiv.org/api/query?search_query=au:"${author}"&max_results=${maxResults}`;
    
    const response = await fetch(url);
    const xmlText = await response.text();
    
    const papers = parseArxivXML(xmlText);
    return papers;
  } catch (error) {
    console.error('arXiv search error:', error);
    return [];
  }
}

// 解析 arXiv XML
function parseArxivXML(xmlText) {
  const papers = [];
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
  
  const entries = xmlDoc.querySelectorAll('entry');
  
  entries.forEach(entry => {
    const title = entry.querySelector('title')?.textContent || '';
    const authors = [];
    entry.querySelectorAll('author').forEach(author => {
      authors.push(author.querySelector('name')?.textContent || '');
    });
    
    const published = entry.querySelector('published')?.textContent || '';
    const year = published.substring(0, 4);
    
    const id = entry.querySelector('id')?.textContent || '';
    const doi = id.replace('http://arxiv.org/abs/', '');
    
    papers.push({
      title: title,
      authors: authors,
      year: year,
      journal: 'arXiv',
      type: 'preprint',
      doi: `http://arxiv.org/abs/${doi}`,
      source: 'arXiv'
    });
  });
  
  return papers;
}

// IEEE Xplore 搜索（简化版，需要 API Key）
async function searchIEEE(author, maxResults = 10) {
  try {
    // 这里需要 IEEE API Key
    // 由于没有 API Key，返回空结果
    return [];
  } catch (error) {
    console.error('IEEE search error:', error);
    return [];
  }
}

// 搜索 PubMed（医学领域）
async function searchPubMed(author, maxResults = 10) {
  try {
    const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(author)}[Author]&retmax=${maxResults}&api_key=${NCBI_API_KEY}`;
    
    const response = await fetch(url);
    const xmlText = await response.text();
    
    const papers = [];
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    
    const ids = xmlDoc.querySelectorAll('Id');
    const idList = Array.from(ids).map(id => id.textContent);
    
    if (idList.length > 0) {
      const idsParam = idList.join(',');
      const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${idsParam}&api_key=${NCBI_API_KEY}`;
      
      const summaryResponse = await fetch(summaryUrl);
      const summaryXml = await summaryResponse.text();
      const summaryDoc = parser.parseFromString(summaryXml, 'text/xml');
      
      const result = summaryDoc.querySelector('result');
      if (result) {
        const uidList = result.querySelectorAll('Uid');
        uidList.forEach(uid => {
          const item = result.querySelector(`Uid[uid='${uid.textContent}']`);
          const title = item?.querySelector('Title')?.textContent || '';
          const pubDate = item?.querySelector('PubDate')?.textContent || '';
          const year = pubDate.substring(0, 4);
          const doi = item?.querySelector('DOI')?.textContent || '';
          
          papers.push({
            title: title,
            authors: [author],
            year: year,
            journal: 'PubMed',
            type: 'journal',
            doi: `https://doi.org/${doi}`,
            source: 'PubMed'
          });
        });
      }
    }
    
    return papers;
  } catch (error) {
    console.error('PubMed search error:', error);
    return [];
  }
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
  const [arxivResults, pubmedResults, scholarResults] = await Promise.all([
    searchArxiv(author, Math.ceil(maxResults / 3)),
    searchPubMed(author, Math.ceil(maxResults / 3)),
    searchGoogleScholar(author, Math.ceil(maxResults / 3))
  ]);
  
  // 合并结果
  results.papers = [...arxivResults, ...pubmedResults, ...scholarResults];
  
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
    pubmed: pubmedResults.length,
    scholar: scholarResults.length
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
export default {
  async fetch(request, env) {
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
};
