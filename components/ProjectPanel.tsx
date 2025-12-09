import React from 'react';
import { Project } from '../types';
import { PenTool, ArrowRight } from 'lucide-react';

interface ProjectPanelProps {
  activeProject: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNext: () => void;
}

export const ProjectPanel: React.FC<ProjectPanelProps> = ({ 
  activeProject, 
  onUpdateProject,
  onNext 
}) => {
  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-100px)] flex flex-col animate-fade-in">
      
      <div className="space-y-2 mb-8">
        <h2 className="text-2xl font-bold text-zinc-100 flex items-center gap-2">
          <PenTool className="text-amber-500" /> 1. 项目设定 (Concept)
        </h2>
        <p className="text-zinc-400">定义当前短剧的核心基调与视觉风格。所有生成的画面将强制遵循此风格。</p>
      </div>

      <div className="bg-zinc-900 p-8 rounded-xl border border-zinc-800 space-y-8 shadow-xl">
        <div className="space-y-3">
          <label className="text-sm font-bold text-zinc-300 uppercase tracking-wide">项目名称</label>
          <input
            type="text"
            value={activeProject.name}
            onChange={(e) => onUpdateProject({ name: e.target.value })}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-100 text-lg focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all placeholder-zinc-700"
            placeholder="例如：《逆袭之王》"
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-bold text-zinc-300 uppercase tracking-wide">
            视觉风格指令 (Global Style / Sref)
          </label>
          <textarea
            value={activeProject.style}
            onChange={(e) => onUpdateProject({ style: e.target.value })}
            className="w-full h-64 bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-100 focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none resize-none font-mono text-sm leading-relaxed placeholder-zinc-700"
            placeholder="描述摄影风格、灯光、色调和导演风格。例如：王家卫风格，高对比度，霓虹灯光，雨夜质感 (Wong Kar-wai style, high contrast, neon lighting)..."
          />
          <div className="flex gap-2 text-xs text-amber-500/80 bg-amber-500/10 p-3 rounded border border-amber-500/20">
            <span>⚠️</span>
            <span>此内容将自动作为 <code>--sref</code> 追加到所有视觉提示词中，确保全片风格统一。</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-8">
        <button
          onClick={onNext}
          className="flex items-center gap-2 bg-zinc-100 hover:bg-white text-zinc-900 px-8 py-3 rounded-lg font-bold transition-all shadow-lg shadow-zinc-900/50 hover:scale-105"
        >
          下一步：剧本编辑 <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};