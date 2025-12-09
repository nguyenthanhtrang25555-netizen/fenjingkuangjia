import React from 'react';
import { ScriptData } from '../types';
import { FileText, Users, ArrowRight, Clapperboard } from 'lucide-react';

interface ScriptPanelProps {
  script: ScriptData;
  setScript: (s: ScriptData) => void;
  onExtractCharacters: () => void;
  onGenerateStoryboard: () => void;
  isProcessing: boolean;
}

export const ScriptPanel: React.FC<ScriptPanelProps> = ({ 
  script, 
  setScript, 
  onExtractCharacters, 
  onGenerateStoryboard,
  isProcessing 
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in h-[calc(100vh-100px)] flex flex-col">
      <div className="space-y-2 flex-shrink-0">
        <h2 className="text-2xl font-bold text-zinc-100 flex items-center gap-2">
          <FileText className="text-amber-500" /> 2. 剧本编辑器 (Script)
        </h2>
        <p className="text-zinc-400">输入小说或剧本片段。AI 将基于此内容进行角色分析和分镜拆解。</p>
      </div>

      <div className="flex-1 relative group">
        <textarea
          value={script.content}
          onChange={(e) => setScript({ ...script, content: e.target.value })}
          className="w-full h-full bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-lg leading-relaxed text-zinc-200 focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none resize-none font-serif placeholder-zinc-700 shadow-inner"
          placeholder="在此粘贴故事内容..."
        />
        
        {/* Floating Action Bar */}
        <div className="absolute bottom-6 right-6 flex gap-4">
           {/* Option A: Extract Characters */}
           <button
            onClick={onExtractCharacters}
            disabled={isProcessing || !script.content.trim()}
            className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-5 py-3 rounded-full border border-zinc-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Users size={18} />
            <span>提取角色资产</span>
          </button>

           {/* Option B: Generate Storyboard Directly */}
           <button
            onClick={onGenerateStoryboard}
            disabled={isProcessing || !script.content.trim()}
            className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-6 py-3 rounded-full shadow-lg border border-amber-400/20 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none backdrop-blur-md"
          >
            {isProcessing ? (
               <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <Clapperboard size={18} />
            )}
            <span>生成分镜表</span>
            <ArrowRight size={16} className="opacity-70"/>
          </button>
        </div>
      </div>
    </div>
  );
};