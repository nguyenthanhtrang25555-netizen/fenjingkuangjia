import React, { useState } from 'react';
import { Key, Lock } from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onSave: (key: string) => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onSave }) => {
  const [inputKey, setInputKey] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-amber-500/30 rounded-xl shadow-2xl p-6">
        <div className="flex items-center gap-3 mb-4 text-amber-500">
          <div className="p-2 bg-amber-500/10 rounded-lg">
            <Lock size={24} />
          </div>
          <h2 className="text-xl font-bold">需要访问权限</h2>
        </div>
        
        <p className="text-zinc-400 mb-6 text-sm">
          要使用 AI 短剧分镜架构师，请输入您的 Google Gemini API Key。
          密钥仅存储在您的浏览器会话中，绝不会发送到我们的服务器。
        </p>

        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
            <Key size={16} />
          </div>
          <input
            type="password"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="在此粘贴您的 API Key..."
            className="w-full pl-10 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-lg focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none text-zinc-100 placeholder-zinc-600 transition-all"
          />
        </div>

        <button
          onClick={() => {
            if (inputKey.trim()) onSave(inputKey.trim());
          }}
          disabled={!inputKey.trim()}
          className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          进入工作台
        </button>
        
        <div className="mt-4 text-center">
          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-zinc-500 hover:text-amber-500 underline transition-colors"
          >
            从 Google AI Studio 获取免费 API Key
          </a>
        </div>
      </div>
    </div>
  );
};