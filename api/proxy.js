// api/proxy.js
const { GoogleGenAI } = require("@google/genai");

// 这是运行在 Vercel 服务器端的代码
export default async function handler(req, res) {
  // 1. 设置跨域头 (允许你的前端访问)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  // 处理预检请求 (OPTIONS)
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // 只允许 POST 请求
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    // 2. 从前端获取数据
    const { apiKey, model, contents, config } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: 'Missing API Key' });
    }

    // 3. 在服务器端初始化 Google SDK
    const genAI = new GoogleGenAI({ apiKey });
    
    // 4. 调用模型
    const aiResponse = await genAI.models.generateContent({
      model: model || "gemini-1.5-pro",
      contents: contents,
      config: config
    });

    // 5. 将 Google 的结果直接转发回前端
    // 注意：根据 SDK 版本不同，这里可能需要调整获取 text 的方式
    // 这里我们直接返回完整的 response 数据，让前端去解析
    const data = aiResponse; 
    
    // 如果是流式传输需要更复杂的处理，这里演示非流式
    return res.status(200).json(data);

  } catch (error) {
    console.error("Proxy Error:", error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}