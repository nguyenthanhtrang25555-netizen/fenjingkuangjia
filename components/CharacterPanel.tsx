import React, { useState, useRef } from 'react';
import { Character } from '../types';
import { UserPlus, Trash2, Users, Lock, Unlock, Sparkles, RefreshCw, Clapperboard, ArrowRight, Upload, Image as ImageIcon } from 'lucide-react';
import { generateCharacterImage } from '../services/geminiService';

interface CharacterPanelProps {
  characters: Character[];
  projectStyle: string;
  setCharacters: React.Dispatch<React.SetStateAction<Character[]>>;
  onGenerate: () => void;
  apiKey: string | null;
  isProcessing?: boolean;
}

export const CharacterPanel: React.FC<CharacterPanelProps> = ({ 
  characters, 
  setCharacters, 
  projectStyle,
  onGenerate, 
  apiKey,
  isProcessing = false
}) => {
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingCharId, setUploadingCharId] = useState<string | null>(null);

  const addCharacter = () => {
    const newId = Date.now().toString();
    setCharacters([...characters, { id: newId, name: '', description: '', isLocked: false }]);
  };

  const updateCharacter = (id: string, updates: Partial<Character>) => {
    setCharacters(characters.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const removeCharacter = (id: string) => {
    if (window.confirm("确定要删除这个角色吗？")) {
      setCharacters(characters.filter(c => c.id !== id));
    }
  };

  const toggleLock = (id: string) => {
    const char = characters.find(c => c.id === id);
    if (char) {
      updateCharacter(id, { isLocked: !char.isLocked });
    }
  };

  const handleGenerateImage = async (char: Character) => {
    if (!apiKey) return alert("API Key 缺失");
    if (!char.description) return alert("请先填写外貌描述");
    
    setGeneratingId(char.id);
    try {
      const base64Image = await generateCharacterImage(apiKey, char.description, projectStyle);
      updateCharacter(char.id, { imageUrl: base64Image });
    } catch (error) {
      alert("图片生成失败，请重试或检查 API 配额");
    } finally {
      setGeneratingId(null);
    }
  };

  const triggerUpload = (id: string) => {
    setUploadingCharId(id);
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; // Reset
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadingCharId) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      updateCharacter(uploadingCharId, { imageUrl: base64String });
      setUploadingCharId(null);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-20">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept="image/*"
      />

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-zinc-100 flex items-center gap-2">
          <Users className="text-amber-500" /> 3. 角色资产 (Assets)
        </h2>
        <p className="text-zinc-400">管理剧中核心角色。锁定角色可防止被后续分析覆盖。生成的图片将作为参考图 (Ref)。</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {characters.map((char) => (
          <div 
            key={char.id} 
            className={`relative bg-zinc-900 border rounded-xl p-4 transition-all group ${
              char.isLocked ? 'border-amber-500/50 shadow-lg shadow-amber-900/10' : 'border-zinc-800 hover:border-zinc-700'
            }`}
          >
            {/* Header / Toolbar */}
            <div className="flex justify-between items-center mb-4">
               <button 
                onClick={() => toggleLock(char.id)}
                className={`p-1.5 rounded transition-colors ${char.isLocked ? 'text-amber-500 bg-amber-500/10' : 'text-zinc-600 hover:text-zinc-400'}`}
                title={char.isLocked ? "已锁定" : "点击锁定"}
               >
                 {char.isLocked ? <Lock size={16} /> : <Unlock size={16} />}
               </button>
               
               <div className="text-xs font-mono text-zinc-600 select-all">
                 Ref: {'{' + char.name.replace(/\s+/g, '') + '_Ref}'}
               </div>

               <button 
                onClick={() => removeCharacter(char.id)}
                className="p-1.5 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded transition-colors"
               >
                 <Trash2 size={16} />
               </button>
            </div>

            {/* Image Area */}
            <div className="aspect-[1/1] w-full bg-zinc-950 rounded-lg mb-4 overflow-hidden relative group/image border border-zinc-800/50">
              {char.imageUrl ? (
                <>
                  <img src={char.imageUrl} alt={char.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/image:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                    <button
                      onClick={() => handleGenerateImage(char)}
                      disabled={!!generatingId}
                      className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-full text-xs font-bold transition-transform hover:scale-105"
                    >
                      <RefreshCw size={14} className={generatingId === char.id ? 'animate-spin' : ''} />
                      AI 重新生成
                    </button>
                    <button
                       onClick={() => triggerUpload(char.id)}
                       className="flex items-center gap-2 px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white rounded-full text-xs font-bold transition-transform hover:scale-105"
                    >
                      <Upload size={14} />
                      替换本地图
                    </button>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                   <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-700 mb-2">
                     <Users size={32} />
                   </div>
                   <button
                    onClick={() => handleGenerateImage(char)}
                    disabled={!!generatingId}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded-full text-xs font-bold transition-all hover:border-amber-500/50"
                  >
                    <Sparkles size={14} className={generatingId === char.id ? 'text-amber-500 animate-spin' : 'text-amber-500'} />
                    {generatingId === char.id ? '生成中...' : '生成参考图'}
                  </button>
                   <button
                    onClick={() => triggerUpload(char.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-transparent hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 rounded-full text-xs transition-all"
                  >
                    <Upload size={14} />
                    上传本地图
                  </button>
                </div>
              )}
            </div>

            {/* Content Inputs */}
            <div className="space-y-3">
              <input
                type="text"
                value={char.name}
                onChange={(e) => updateCharacter(char.id, { name: e.target.value })}
                className="w-full bg-transparent border-b border-zinc-800 focus:border-amber-500 py-1 text-zinc-100 font-bold placeholder-zinc-700 outline-none transition-colors"
                placeholder="角色名称 (例: Li Qiang)"
              />
              <textarea
                value={char.description}
                onChange={(e) => updateCharacter(char.id, { description: e.target.value })}
                className="w-full h-24 bg-zinc-950/50 border border-zinc-800 rounded p-2 text-xs text-zinc-400 focus:text-zinc-200 focus:border-amber-500 outline-none resize-none placeholder-zinc-700 leading-relaxed"
                placeholder="外貌描述 (英文推荐)..."
              />
            </div>
          </div>
        ))}

        {/* Add Button */}
        <button
          onClick={addCharacter}
          className="h-full min-h-[400px] border border-dashed border-zinc-800 rounded-xl flex flex-col items-center justify-center text-zinc-600 hover:text-amber-500 hover:border-amber-500/50 hover:bg-amber-500/5 transition-all gap-2"
        >
          <UserPlus size={32} />
          <span className="text-sm font-bold">添加新角色</span>
        </button>
      </div>

      <div className="sticky bottom-6 flex justify-end">
        <button
          onClick={onGenerate}
          disabled={isProcessing}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-500 text-white px-8 py-4 rounded-full font-bold shadow-xl shadow-amber-900/20 transition-all hover:scale-105 disabled:opacity-50 disabled:transform-none"
        >
          {isProcessing ? (
             <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
          ) : (
             <Clapperboard size={20} />
          )}
          <span>确认并生成分镜表</span>
          <ArrowRight size={20} className="opacity-70" />
        </button>
      </div>
    </div>
  );
};