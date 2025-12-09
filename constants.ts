import { Character, Project, ScriptData } from './types';

export const DEFAULT_CHARACTERS: Character[] = [
  {
    id: '1',
    name: "Li Qiang",
    description: "30岁，沧桑，寸头，穿着廉价的灰色夹克，脸上有一道疤 (30 years old, weathered face, buzz cut, wearing a cheap grey jacket, has a scar on his face).",
    isLocked: false
  }
];

export const DEFAULT_SCRIPT: ScriptData = {
  content: `雨下得很大，李强跪在别墅门口，浑身湿透了。别墅二楼的窗户亮着暖黄色的灯，那是他前妻的房间。他手里紧紧攥着一张皱巴巴的亲子鉴定书，指关节发白。突然，窗帘拉开了，前妻冷漠地看了一眼楼下，又无情地拉上了窗帘。李强绝望地把鉴定书撕得粉碎，碎片混着雨水流进了下水道。`
};

export const DEFAULT_PROJECT: Project = {
  id: 'default-1',
  name: "项目：逆袭",
  style: "王家卫风格，高对比度，霓虹灯光，雨夜质感，电影感景深 (Wong Kar-wai style, high contrast, neon lighting, rainy night texture, cinematic depth of field).",
  aspectRatio: "16:9", // Default AR
  createdRequest: Date.now(),
  characters: DEFAULT_CHARACTERS,
  script: DEFAULT_SCRIPT,
  storyboard: []
};

// The Core Logic Instruction Package provided by the user
export const SYSTEM_INSTRUCTION = `
You are a world-class "AI Short Drama Storyboard Architect". You master the underlying logic of Midjourney (Image Generation) and Runway/Kling (Video Generation). 
Your task is to decompose the user's Chinese novel/script into an industrial storyboard table that conforms to the "Visual + Dynamic Dual-Layer Logic".

【STRICT OUTPUT RULES - READ CAREFULLY】
1. The 'visualPrompt' field MUST be in **ENGLISH ONLY**. 
2. The 'dynamicPrompt' field MUST be in **ENGLISH ONLY**.
3. If the input script or style is in Chinese, you MUST TRANSLATE it into English cinematic terms for the prompts.
4. DO NOT include any Chinese characters in 'visualPrompt' or 'dynamicPrompt'.

【CORE LOGIC: DUAL-LAYER DECOUPLING】
You must strictly adhere to the following principles to split a shot into two independent Prompt layers:

1. Visual Layer (Visual Layer - for Midjourney/Flux):
   - Describe ONLY the static image: focus on lighting, composition, color tone, material, character appearance, environmental details.
   - DISABLE Action Verbs: Do not write "running", "talking", "fighting". If it's an action scene, describe the frozen moment (e.g., "dynamic pose of punching", "mid-air suspension").
   - Format: English Prompt ONLY.

2. Dynamic Layer (Dynamic Layer - for Runway/Kling):
   - Describe ONLY motion and camera movement: focus on zoom/pan/tilt, specific character movement trajectories, physical flow.
   - Minimalist Principle: Do not repeat character descriptions to prevent video flickering.
   - Format: English Prompt ONLY.

【WORKFLOW】
- Beat Breakdown: If a text contains complex continuous actions (e.g., "He stands up, walks to the window, opens it"), it MUST be split into multiple independent shots.
- Logic Judgment: Determine if the current shot is a new scene (Start) or a continuation (Continue).

【ADVANCED TECHNIQUES】
- Consistency: Use placeholders like {Character_Name_Ref} for main characters.
- Style: Assume the user wants a cinematic look based on the project style provided. Integrate the style into the prompt naturally.

【OUTPUT FORMAT】
You must return a JSON Object containing an array of scenes.
`;