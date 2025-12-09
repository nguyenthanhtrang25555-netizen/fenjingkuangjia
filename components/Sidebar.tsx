import React from 'react';
import { 
  LayoutDashboard, 
  Settings2, 
  FileText, 
  Users, 
  Clapperboard, 
  Plus, 
  Trash2, 
  FolderOpen 
} from 'lucide-react';
import { Tab, Project } from '../types';

interface SidebarProps {
  projects: Project[];
  activeProjectId: string;
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onDeleteProject: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  projects, 
  activeProjectId, 
  activeTab, 
  setActiveTab, 
  onSelectProject, 
  onCreateProject, 
  onDeleteProject 
}) => {
  
  const workflowItems = [
    { id: Tab.PROJECT, label: '1. 项目设定 (Concept)', icon: Settings2 },
    { id: Tab.SCRIPT, label: '2. 剧本编辑 (Script)', icon: FileText },
    { id: Tab.CHARACTERS, label: '3. 角色资产 (Assets)', icon: Users },
    { id: Tab.STORYBOARD, label: '4. 分镜生成 (Result)', icon: Clapperboard },
  ];

  return (
    <div className="w-72 bg-zinc-950 border-r border-zinc-800 flex flex-col h-screen fixed left-0 top-0 hidden md:flex z-50">
      {/* App Header */}
      <div className="p-6 border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-2 text-amber-500">
          <LayoutDashboard className="h-6 w-6" />
          <h1 className="font-bold text-lg tracking-tight">AI 分镜架构师</h1>
        </div>
        <div className="flex justify-between items-center mt-1">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">双层逻辑驱动 · 专业版</p>
          <span className="text-[10px] bg-amber-900/30 text-amber-500 px-1.5 py-0.5 rounded border border-amber-500/20">v3.0</span>
        </div>
      </div>

      {/* Project List Section */}
      <div className="flex-1 overflow-y-auto flex flex-col">
        <div className="px-4 pt-6 pb-2">
          <div className="flex items-center justify-between mb-2 px-2">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
              <FolderOpen size={12} /> 项目列表
            </h3>
            <button 
              onClick={onCreateProject}
              className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded transition-colors"
              title="新建项目"
            >
              <Plus size={14} />
            </button>
          </div>
          
          <div className="space-y-1">
            {projects.map(p => (
              <div 
                key={p.id}
                onClick={() => onSelectProject(p.id)}
                className={`group flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-sm transition-all ${
                  p.id === activeProjectId 
                    ? 'bg-zinc-800 text-zinc-100 border-l-2 border-amber-500' 
                    : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
                }`}
              >
                <div className="truncate flex-1 mr-2">
                  {p.name || '未命名项目'}
                </div>
                {projects.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteProject(p.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-500 transition-opacity p-1"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mx-4 border-t border-zinc-800 my-4"></div>

        {/* Workflow Navigation */}
        <div className="px-4 pb-6">
           <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3 px-2 flex items-center gap-2">
              工作流
            </h3>
          <nav className="space-y-1">
            {workflowItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-900/20'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                }`}
              >
                <item.icon size={16} className={activeTab === item.id ? 'text-white' : 'text-zinc-500'} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-900/50 shrink-0">
        <div className="text-[10px] text-zinc-600 text-center font-mono">
          Model: Gemini 3.0 Pro
        </div>
      </div>
    </div>
  );
};