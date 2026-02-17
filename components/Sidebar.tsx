
import React, { useState } from 'react';
import { Language, ThemeSettings, ProjectFile } from '../types';
import { LANGUAGE_METADATA } from '../constants';

interface SidebarProps {
  currentLang: Language;
  onSelectLang: (lang: Language) => void;
  theme: ThemeSettings;
  files: ProjectFile[];
  activeFileId: string | null;
  onSelectFile: (id: string) => void;
  onRenameFile: (id: string, name: string) => void;
  onDeleteFile: (id: string) => void;
  onCreateFile: () => void;
  onInsertSnippet: (code: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  theme, 
  files, 
  activeFileId, 
  onSelectFile, 
  onRenameFile,
  onDeleteFile, 
  onCreateFile,
  onInsertSnippet
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [activeTab, setActiveTab] = useState<'files' | 'snippets'>('files');

  const isDark = theme.mode === 'dark';
  const borderColor = isDark ? 'border-gray-800' : 'border-gray-200';
  const labelColor = isDark ? 'text-gray-500' : 'text-gray-400';

  const SNIPPETS = [
    { title: 'Python Loop', code: 'for i in range(10):\n    print(i)', lang: Language.PYTHON },
    { title: 'JS Fetch', code: 'fetch(url).then(res => res.json()).then(console.log)', lang: Language.JAVASCRIPT },
    { title: 'C++ Main', code: '#include <iostream>\nint main() {\n    return 0;\n}', lang: Language.CPP },
  ];

  const handleRenameSubmit = (id: string) => {
    if (renameValue.trim()) {
      onRenameFile(id, renameValue.trim());
    }
    setEditingId(null);
  };

  return (
    <div className="w-20 lg:w-64 flex flex-col h-full border-r border-white/10 transition-all bg-[#0a0a0f]">
      <div className="p-3 border-b border-white/10 h-14 flex items-center gap-2">
        <button onClick={() => setActiveTab('files')} className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all ${activeTab === 'files' ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-400 border border-indigo-500/30' : 'text-gray-500 hover:text-gray-300'}`}>📁 Files</button>
        <button onClick={() => setActiveTab('snippets')} className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg transition-all ${activeTab === 'snippets' ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-400 border border-indigo-500/30' : 'text-gray-500 hover:text-gray-300'}`}>✨ Snippets</button>
        <button onClick={onCreateFile} className="ml-auto w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-lg font-bold hover:opacity-90 transition-opacity">+</button>
      </div>
      
      <div className="flex-1 overflow-auto p-2 lg:p-4 space-y-6">
        {activeTab === 'files' ? (
          <section className="animate-fade-in-up">
            <h2 className="hidden lg:flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest mb-3 text-gray-500">
              <span className="w-4 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded"></span>
              Explorer
            </h2>
            <div className="space-y-1">
              {files.map(file => {
                const isActive = activeFileId === file.id;
                const isEditing = editingId === file.id;
                const meta = LANGUAGE_METADATA[file.language];
                return (
                  <div key={file.id} className={`group flex items-center w-full rounded-xl transition-all ${isActive ? 'bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/30 shadow-lg shadow-indigo-500/5' : 'hover:bg-white/5 border border-transparent'}`}>
                    {isEditing ? (
                      <input 
                        autoFocus
                        className="w-full bg-indigo-500/10 text-xs px-3 py-2.5 outline-none rounded-xl border border-indigo-500/30"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={() => handleRenameSubmit(file.id)}
                        onKeyDown={(e) => e.key === 'Enter' && handleRenameSubmit(file.id)}
                      />
                    ) : (
                      <button
                        onDoubleClick={() => { setEditingId(file.id); setRenameValue(file.name); }}
                        onClick={() => onSelectFile(file.id)}
                        className="flex-1 flex items-center gap-3 px-3 py-2.5 text-left"
                      >
                        <span className="text-base">{meta.icon}</span>
                        <span className={`hidden lg:block text-xs font-medium truncate ${isActive ? 'text-white' : 'text-gray-400'}`}>{file.name}</span>
                      </button>
                    )}
                    <button onClick={() => onDeleteFile(file.id)} className="opacity-0 group-hover:opacity-100 p-2 text-gray-500 hover:text-red-400 transition-all">×</button>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="animate-fade-in-up">
            <h2 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest mb-3 text-gray-500">
              <span className="w-4 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded"></span>
              Ready-to-use
            </h2>
            <div className="space-y-2">
              {SNIPPETS.map(s => (
                <button 
                  key={s.title}
                  onClick={() => onInsertSnippet(s.code)}
                  className="w-full text-left p-3 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all group"
                >
                  <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">{s.lang}</div>
                  <div className="text-xs font-medium text-gray-300">{s.title}</div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
