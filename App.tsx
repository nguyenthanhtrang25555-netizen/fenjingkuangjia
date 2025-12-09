import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ProjectPanel } from './components/ProjectPanel';
import { CharacterPanel } from './components/CharacterPanel';
import { ScriptPanel } from './components/ScriptPanel';
import { StoryboardView } from './components/StoryboardView';
import { ApiKeyModal } from './components/ApiKeyModal';
import { 
  Character, 
  Project, 
  Tab 
} from './types';
import { 
  DEFAULT_PROJECT, 
} from './constants';
import { generateStoryboardFromScript, extractCharactersFromScript } from './services/geminiService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.PROJECT);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  
  // Multi-project State
  const [projects, setProjects] = useState<Project[]>([DEFAULT_PROJECT]);
  const [activeProjectId, setActiveProjectId] = useState<string>(DEFAULT_PROJECT.id);
  
  const [isProcessing, setIsProcessing] = useState(false);

  // Helper to get active project data safely
  const activeProject = projects.find(p => p.id === activeProjectId) || projects[0];

  useEffect(() => {
    const sessionKey = sessionStorage.getItem('gemini_api_key');
    if (sessionKey) {
      setApiKey(sessionKey);
    } else {
      setIsApiKeyModalOpen(true);
    }
  }, []);

  const handleSaveApiKey = (key: string) => {
    sessionStorage.setItem('gemini_api_key', key);
    setApiKey(key);
    setIsApiKeyModalOpen(false);
  };

  // --- Project Management ---
  const handleCreateProject = () => {
    const newProject: Project = {
      ...DEFAULT_PROJECT,
      id: Date.now().toString(),
      name: "新项目 " + (projects.length + 1),
      createdRequest: Date.now(),
      script: { content: '' },
      characters: [], // Start fresh for new projects
      storyboard: []
    };
    setProjects([...projects, newProject]);
    setActiveProjectId(newProject.id);
    setActiveTab(Tab.PROJECT); // Reset to settings view
  };

  const updateActiveProject = (updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === activeProjectId ? { ...p, ...updates } : p));
  };

  const deleteProject = (id: string) => {
    if (projects.length <= 1) {
      alert("至少保留一个项目");
      return;
    }
    
    if (window.confirm("确定删除该项目吗？此操作无法撤销。")) {
      const newProjects = projects.filter(p => p.id !== id);
      setProjects(newProjects);
      
      // If we deleted the active project, switch to the first available one
      if (activeProjectId === id) {
        setActiveProjectId(newProjects[0].id);
        setActiveTab(Tab.PROJECT);
      }
    }
  };

  // --- Actions ---

  const handleExtractCharacters = async () => {
    if (!apiKey) {
      setIsApiKeyModalOpen(true);
      return;
    }
    
    if (!activeProject.script.content.trim()) {
      alert("请先输入剧本内容");
      return;
    }
    
    setIsProcessing(true);
    try {
      const extractedChars = await extractCharactersFromScript(apiKey, activeProject.script.content);
      
      // Merge Strategy: Keep locked chars, append new ones if not duplicates
      const lockedChars = activeProject.characters.filter(c => c.isLocked);
      const newCharsToAdd: Character[] = [];

      extractedChars.forEach(ec => {
        // Simple fuzzy match check
        const isAlreadyLocked = lockedChars.some(lc => lc.name.toLowerCase().includes(ec.name.toLowerCase()));
        if (!isAlreadyLocked) {
          newCharsToAdd.push(ec);
        }
      });

      updateActiveProject({ characters: [...lockedChars, ...newCharsToAdd] });
      setActiveTab(Tab.CHARACTERS); // Auto switch to characters tab
    } catch (error) {
      console.error(error);
      alert("角色提取失败，请重试。");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateStoryboard = async () => {
    if (!apiKey) {
      setIsApiKeyModalOpen(true);
      return;
    }

    if (!activeProject.script.content.trim()) {
      alert("请先输入剧本内容");
      return;
    }

    setIsProcessing(true);
    try {
      const shots = await generateStoryboardFromScript(
        apiKey,
        activeProject.script.content,
        activeProject.characters,
        activeProject.style
      );
      updateActiveProject({ storyboard: shots });
      setActiveTab(Tab.STORYBOARD); // Auto switch to storyboard tab
    } catch (error) {
      console.error(error);
      alert("生成失败，请检查 API Key 或网络。");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      <ApiKeyModal isOpen={isApiKeyModalOpen} onSave={handleSaveApiKey} />
      
      <Sidebar 
        projects={projects}
        activeProjectId={activeProjectId}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSelectProject={setActiveProjectId}
        onCreateProject={handleCreateProject}
        onDeleteProject={deleteProject}
      />

      <main className="md:ml-72 min-h-screen relative transition-all">
        {/* Mobile Header (Simplified) */}
        <div className="md:hidden bg-zinc-900 border-b border-zinc-800 p-4 sticky top-0 z-40 flex justify-between items-center">
           <span className="font-bold text-amber-500">AI Storyboard</span>
           <div className="text-xs text-zinc-500">{activeProject.name}</div>
        </div>

        <div className="p-6 md:p-12 max-w-[1920px] mx-auto">
          {activeTab === Tab.PROJECT && (
            <ProjectPanel 
              activeProject={activeProject}
              onUpdateProject={updateActiveProject}
              onNext={() => setActiveTab(Tab.SCRIPT)} 
            />
          )}

          {activeTab === Tab.SCRIPT && (
            <ScriptPanel 
              script={activeProject.script} 
              setScript={(s) => updateActiveProject({ script: s })}
              onExtractCharacters={handleExtractCharacters}
              onGenerateStoryboard={handleGenerateStoryboard}
              isProcessing={isProcessing}
            />
          )}

          {activeTab === Tab.CHARACTERS && (
            <CharacterPanel 
              characters={activeProject.characters} 
              setCharacters={(charsOrFn) => {
                 const newChars = typeof charsOrFn === 'function' ? charsOrFn(activeProject.characters) : charsOrFn;
                 updateActiveProject({ characters: newChars });
              }}
              projectStyle={activeProject.style}
              onGenerate={handleGenerateStoryboard}
              apiKey={apiKey}
              isProcessing={isProcessing}
            />
          )}

          {activeTab === Tab.STORYBOARD && (
            <StoryboardView 
              shots={activeProject.storyboard} 
              aspectRatio={activeProject.aspectRatio || "16:9"}
              onUpdateAspectRatio={(ratio) => updateActiveProject({ aspectRatio: ratio })}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;