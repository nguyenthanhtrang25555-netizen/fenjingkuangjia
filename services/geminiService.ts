import { Type } from "@google/genai"; // 只保留 Type 定义，不需要 GoogleGenAI 类了
import { SYSTEM_INSTRUCTION } from "../constants";
import { Character, StoryboardShot } from "../types";

/**
 * 核心辅助函数：负责向 Vercel 的代理服务器发送请求
 * 这样你的 API Key 和请求都会经过 Vercel (海外) 转发，解决国内访问问题
 */
const callGeminiProxy = async (apiKey: string, payload: any) => {
  try {
    // 这里的 /api/proxy 对应你在项目根目录 api/proxy.js 创建的文件
    const response = await fetch('/api/proxy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        apiKey, // 将 Key 传给后端
        ...payload // 将模型、Prompt、Config 传给后端
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Proxy Error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("API Call Failed:", error);
    throw error;
  }
};

// 1. Storyboard Generation (分镜生成)
export const generateStoryboardFromScript = async (
  apiKey: string,
  script: string,
  characters: Character[],
  projectStyle: string
): Promise<StoryboardShot[]> => {
  
  // --- 这一部分 Prompt 逻辑保持完全不变 ---
  const characterContext = characters
    .map((c) => `- Character: ${c.name} (Ref: {${c.name.replace(/\s+/g, '')}_Ref})\n  Description: ${c.description}`)
    .join("\n");

  const prompt = `
  [CRITICAL INSTRUCTION]
  The 'visualPrompt' field MUST be 100% ENGLISH. 
  The 'projectStyle' provided below might be in Chinese. You MUST TRANSLATE it into English cinematic keywords and INTEGRATE it naturally into every 'visualPrompt'.
  DO NOT simply append the Chinese text.
  
  Project Global Style (Translate & Integrate): ${projectStyle}
  
  [Asset Library]
  ${characterContext}

  [Script Segment]
  ${script}
  `;

  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "镜号 Shot ID (e.g., S01)" },
        shotType: { type: Type.STRING, description: "景别/角度 Shot size/angle" },
        visualPrompt: { type: Type.STRING, description: "Midjourney Visual Prompt (MUST BE ENGLISH ONLY)" },
        dynamicPrompt: { type: Type.STRING, description: "Runway/Kling Dynamic Prompt (MUST BE ENGLISH ONLY)" },
        cameraMove: { type: Type.STRING, description: "Camera movement terms (English)" },
        description: { type: Type.STRING, description: "Chinese summary of the plot" },
      },
      required: ["id", "shotType", "visualPrompt", "dynamicPrompt", "cameraMove", "description"],
    },
  };
  // ---------------------------------------

  // === 关键修改：改为调用代理 ===
  const result = await callGeminiProxy(apiKey, {
    model: "gemini-1.5-pro", // 建议：Vercel 上用 1.5 Pro 更稳定，或者你可以改回 gemini-2.0-flash-exp
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: responseSchema,
      temperature: 0.7,
    },
  });

  // 解析数据 (Proxy 返回的是 Google 原始格式)
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("AI 未返回数据");

  return JSON.parse(text) as StoryboardShot[];
};

// 2. Character Extraction (角色提取)
export const extractCharactersFromScript = async (
  apiKey: string,
  script: string
): Promise<Character[]> => {
  
  const systemInstruction = `
  Analyze the provided script and extract the main characters.
  For each character, generate a detailed visual description suitable for an AI Image Generator prompt (Midjourney).
  The description should be in English, including age, face, hair, clothing, and distinctive features.
  `;

  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Character Name (Pinyin preferred, e.g. Li Qiang)" },
        description: { type: Type.STRING, description: "Visual description prompt in English" },
      },
      required: ["name", "description"],
    },
  };

  // === 关键修改：改为调用代理 ===
  const result = await callGeminiProxy(apiKey, {
    model: "gemini-1.5-pro",
    contents: script,
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    },
  });

  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return [];
  
  const extracted = JSON.parse(text) as { name: string, description: string }[];
  
  return extracted.map(c => ({
    id: Math.random().toString(36).substring(2, 9),
    name: c.name,
    description: c.description,
    isLocked: false
  }));
};

// 3. Character Image Generation (图片生成)
export const generateCharacterImage = async (
  apiKey: string,
  description: string,
  style: string
): Promise<string> => {
  
  // 图片模型可以使用 gemini-pro-vision 这里的命名可能需要根据 Google 最新文档调整
  // 如果你需要最新的 Imagen 3 能力，确保你的 API Key 有权限，并且 model 名字正确
  const model = "gemini-1.5-pro"; // 或者专门的图片模型名称，取决于 Google 开放情况

  const prompt = `Generate a Character Portrait: ${description}. Style: ${style}. High quality, cinematic lighting, 8k resolution.`;

  // === 关键修改：改为调用代理 ===
  const result = await callGeminiProxy(apiKey, {
    model: model, 
    contents: prompt,
    // 图片生成通常不需要 responseMimeType: application/json
  });
  
  // 解析图片数据
  // 注意：如果是生图，Google API 返回结构里包含 inlineData
  for (const part of result.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  
  // 备用：如果模型返回的是图片链接（有些新模型是这样的），逻辑需调整。
  // 目前假设它仍然返回 base64。
  throw new Error("No image generated");
};