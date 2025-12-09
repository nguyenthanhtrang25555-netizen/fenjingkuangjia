import React, { useState } from 'react';
import { StoryboardShot } from '../types';
import { Clapperboard, Copy, Check, Video, Image as ImageIcon, Ratio, Film, Move } from 'lucide-react';

interface StoryboardViewProps {
  shots: StoryboardShot[];
  aspectRatio: string;
  onUpdateAspectRatio: (ratio: string) => void;
}

export const StoryboardView: React.FC<StoryboardViewProps> = ({ 
  shots, 
  aspectRatio = "16:9", 
  onUpdateAspectRatio 
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const ratios = [
    { label: "16:9", value: "16:9", desc: "电影/横屏" },
    { label: "9:16", value: "9:16", desc: "短剧/竖屏" },
    { label: "4:3", value: "4:3", desc: "经典" },
    { label: "3:4", value: "3:4", desc: "社媒" },
    { label: "1:1", value: "1:1", desc: "方形" },
    { label: "2.39:1", value: "2.39:1", desc: "宽银幕" },
  ];

  const getFullPrompt = (basePrompt: string) => {
    if (basePrompt.includes('--ar')) return basePrompt;
    return `${basePrompt} --ar ${aspectRatio}`;
  };

  const copyToClipboard = (text: string, id: string, isVisual: boolean = false) => {
    const finalContent = isVisual ? getFullPrompt(text) : text;
    navigator.clipboard.writeText(finalContent);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (shots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-zinc-500 animate-fade-in">
        <div className="p-6 bg-zinc-900/50 rounded-full mb-6">
          <Clapperboard size={48} className="opacity-40" />
        </div>
        <p className="text-lg font-medium text-zinc-400">暂无分镜数据</p>
        <p className="text-sm mt-2">请前往“剧本编辑器”并点击生成。</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 animate-fade-in pb-32">
      {/* Header Area */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-6 border-b border-zinc-800 pb-8">
        <div className="space-y-2">
           <h2 className="text-3xl font-bold text-zinc-100 flex items-center gap-3">
            <Clapperboard className="text-amber-500" size={32} /> 
            分镜生成结果
          </h2>
          <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
            双层逻辑已拆分。视觉层包含您的风格指令，动态层专注运动描述。调整下方比例可实时更新 Prompt。
          </p>
        </div>

        {/* Aspect Ratio Selector - Segmented Control Style */}
        <div className="flex flex-col gap-2 w-full xl:w-auto">
          <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
            <Ratio size={12} /> 全局画面比例 (Aspect Ratio)
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 bg-zinc-900/50 p-1.5 rounded-xl border border-zinc-800">
            {ratios.map(r => (
              <button
                key={r.value}
                onClick={() => onUpdateAspectRatio(r.value)}
                className={`flex flex-col items-center justify-center py-2 px-3 rounded-lg text-xs transition-all ${
                  aspectRatio === r.value
                    ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/20 font-bold'
                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                }`}
              >
                <span className="text-sm mb-0.5">{r.label}</span>
                <span className={`text-[10px] scale-90 ${aspectRatio === r.value ? 'text-amber-100' : 'text-zinc-600'}`}>
                  {r.desc}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="w-full border border-zinc-800 rounded-2xl bg-zinc-900/30 shadow-2xl overflow-hidden flex flex-col">
        {/* Scrollable Table Wrapper */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1200px]">
            <thead>
              <tr className="bg-zinc-900/80 border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500 font-bold backdrop-blur-sm sticky top-0 z-10">
                <th className="p-5 w-16 text-center">#</th>
                <th className="p-5 min-w-[140px] w-[12%]">景别 (Shot)</th>
                <th className="p-5 min-w-[300px] w-[30%]">
                  <div className="flex items-center gap-2 text-purple-400">
                     <ImageIcon size={14} /> 视觉层 (Visual)
                  </div>
                </th>
                <th className="p-5 w-24 text-center">比例</th>
                <th className="p-5 min-w-[250px] w-[25%]">
                  <div className="flex items-center gap-2 text-blue-400">
                     <Video size={14} /> 动态层 (Dynamic)
                  </div>
                </th>
                <th className="p-5 min-w-[140px] w-[10%]">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Move size={14} /> 运镜
                  </div>
                </th>
                <th className="p-5 min-w-[200px]">
                   <div className="flex items-center gap-2 text-zinc-400">
                    <Film size={14} /> 剧情
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {shots.map((shot, index) => (
                <tr 
                  key={shot.id} 
                  className={`group transition-colors ${index % 2 === 0 ? 'bg-transparent' : 'bg-zinc-900/20'} hover:bg-zinc-800/40`}
                >
                  {/* ID */}
                  <td className="p-5 align-top text-center">
                    <span className="font-mono text-amber-500 font-bold text-sm bg-amber-500/10 px-2 py-1 rounded">
                      {shot.id}
                    </span>
                  </td>

                  {/* Shot Type */}
                  <td className="p-5 align-top">
                    <div className="flex flex-wrap gap-1.5">
                      {shot.shotType.split('/').map((tag, idx) => (
                        <span 
                          key={idx} 
                          className="inline-block px-2.5 py-1 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-medium leading-tight whitespace-normal"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  </td>
                  
                  {/* Visual Prompt */}
                  <td className="p-5 align-top">
                    <div className="relative group/cell h-full flex flex-col justify-between gap-3">
                      <p className="text-sm text-zinc-300 leading-7 font-normal font-serif tracking-wide opacity-90 whitespace-pre-wrap">
                        {shot.visualPrompt}
                      </p>
                      
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-800/50 mt-1">
                        <span className="text-xs font-mono text-zinc-600 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> Midjourney
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-amber-600 font-bold bg-amber-950/30 px-1.5 py-0.5 rounded border border-amber-900/50">
                             --ar {aspectRatio}
                          </span>
                          <button
                            onClick={() => copyToClipboard(shot.visualPrompt, `v-${shot.id}`, true)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-100 hover:text-zinc-900 text-zinc-400 transition-all text-xs font-bold shadow-lg"
                          >
                            {copiedId === `v-${shot.id}` ? (
                              <>
                                <Check size={12} className="text-green-600" /> 已复制
                              </>
                            ) : (
                              <>
                                <Copy size={12} /> 复制
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* AR Badge */}
                  <td className="p-5 align-top text-center">
                    <div className="inline-flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-zinc-950 border border-zinc-800 shadow-inner">
                      <span className="text-[10px] text-zinc-600 font-bold uppercase mb-0.5">AR</span>
                      <span className="text-xs font-bold text-amber-500 font-mono tracking-tighter">{aspectRatio}</span>
                    </div>
                  </td>

                  {/* Dynamic Prompt */}
                  <td className="p-5 align-top">
                    <div className="relative group/cell h-full flex flex-col justify-between gap-3">
                      <p className="text-sm text-zinc-300 leading-7 font-normal opacity-90 whitespace-pre-wrap">
                        {shot.dynamicPrompt}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-800/50 mt-1">
                        <span className="text-xs font-mono text-zinc-600 flex items-center gap-1">
                           <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Runway
                        </span>
                        <button
                          onClick={() => copyToClipboard(shot.dynamicPrompt, `d-${shot.id}`, false)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-100 hover:text-zinc-900 text-zinc-400 transition-all text-xs font-bold shadow-lg"
                        >
                          {copiedId === `d-${shot.id}` ? (
                            <>
                              <Check size={12} className="text-green-600" /> 已复制
                            </>
                          ) : (
                            <>
                              <Copy size={12} /> 复制
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Camera Move */}
                  <td className="p-5 align-top">
                    <span className="inline-block px-2.5 py-1 rounded bg-zinc-800/50 border border-zinc-700/50 text-emerald-400 text-xs font-bold font-mono">
                      {shot.cameraMove}
                    </span>
                  </td>

                  {/* Description */}
                  <td className="p-5 align-top">
                    <p className="text-sm text-zinc-500 leading-6 italic">
                      {shot.description}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Footer Tips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 opacity-70">
        <div className="border-l-2 border-purple-500 pl-4 py-1">
          <h4 className="text-sm font-bold text-zinc-200 mb-1">视觉层 (Visual)</h4>
          <p className="text-xs text-zinc-500">包含光影、构图及所有风格描述。点击复制会自动带上 <code>--ar {aspectRatio}</code> 参数。</p>
        </div>
        <div className="border-l-2 border-blue-500 pl-4 py-1">
          <h4 className="text-sm font-bold text-zinc-200 mb-1">动态层 (Dynamic)</h4>
          <p className="text-xs text-zinc-500">仅包含动作和运镜指令。去除了冗余的角色外貌描述，防止视频闪烁。</p>
        </div>
        <div className="border-l-2 border-amber-500 pl-4 py-1">
          <h4 className="text-sm font-bold text-zinc-200 mb-1">角色一致性</h4>
          <p className="text-xs text-zinc-500">请确保在使用 Prompt 前，将 <code>{'{Character_Ref}'}</code> 替换为您实际生成的角色图链接。</p>
        </div>
      </div>
    </div>
  );
};