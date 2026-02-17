
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Language, ThemeSettings, ChatMessage, ProjectFile, DebugState, Collaborator, CodeError } from './types';
import { LANGUAGE_METADATA } from './constants';
import { gemini } from './services/geminiService';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import Console from './components/Console';
import AIChat from './components/AIChat';
import ThemePicker from './components/ThemePicker';
import AuthPage from './components/AuthPage';
import LandingPage from './components/LandingPage';
import AIFeaturesPanel from './components/AIFeaturesPanel';

type View = 'home' | 'editor' | 'auth';

interface User {
  name: string;
  email?: string;
  isGuest: boolean;
}

const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeSettings>(() => {
    const saved = localStorage.getItem('gencode_settings');
    return saved ? JSON.parse(saved) : { mode: 'dark', accent: '#3b82f6' };
  });

  // View State
  const [view, setView] = useState<View>('home');

  // Auth State
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('gencode_current_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  // Project State - Start with a default Python file
  const [files, setFiles] = useState<ProjectFile[]>(() => {
    const saved = localStorage.getItem('gencode_project_files');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.length > 0) return parsed;
    }
    // Create default file
    return [{
      id: 'default',
      name: 'main.py',
      language: Language.PYTHON,
      content: LANGUAGE_METADATA[Language.PYTHON].defaultCode,
      isOpen: true,
      errors: []
    }];
  });
  const [activeFileId, setActiveFileId] = useState<string | null>(() => {
    const saved = localStorage.getItem('gencode_active_file');
    return saved || 'default';
  });
  
  // Collaborative & Debug State
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [isSessionLive, setIsSessionLive] = useState(false);
  const [breakpoints, setBreakpoints] = useState<number[]>([]);
  const [debugState, setDebugState] = useState<DebugState | null>(null);
  const [isDebugging, setIsDebugging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [output, setOutput] = useState<string>('Ready to compile...');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  const editorRef = useRef<{ getSelection: () => string; insertAtCursor: (text: string) => void } | null>(null);

  useEffect(() => {
    localStorage.setItem('gencode_settings', JSON.stringify(theme));
    localStorage.setItem('gencode_project_files', JSON.stringify(files));
    localStorage.setItem('gencode_active_file', activeFileId || '');
    if (user) {
      localStorage.setItem('gencode_current_user', JSON.stringify(user));
    }
  }, [theme, files, activeFileId, user]);

  const activeFile = useMemo(() => files.find(f => f.id === activeFileId), [files, activeFileId]);

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('gencode_current_user', JSON.stringify(userData));
    setView('editor');
  };

  const handleGuestAccess = () => {
    const guestUser = { name: `Guest_${Math.floor(Math.random() * 10000)}`, isGuest: true };
    setUser(guestUser);
    localStorage.setItem('gencode_current_user', JSON.stringify(guestUser));
    setView('editor');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('gencode_current_user');
    setView('home');
  };

  const handleSelectLanguage = (lang: Language) => {
    // Create new file with selected language
    const fileId = Math.random().toString(36).substring(7);
    const meta = LANGUAGE_METADATA[lang];
    const ext = lang === Language.JAVASCRIPT ? 'js' : lang === Language.PYTHON ? 'py' : lang === Language.HTML ? 'html' : lang === Language.TYPESCRIPT ? 'ts' : lang === Language.CPP ? 'cpp' : lang === Language.C ? 'c' : lang === Language.JAVA ? 'java' : lang.toLowerCase();
    
    const newFile: ProjectFile = {
      id: fileId,
      name: `main.${ext}`,
      language: lang,
      content: meta.defaultCode,
      isOpen: true,
      errors: []
    };
    
    setFiles([newFile]);
    setActiveFileId(fileId);
    setView('editor');
  };

  const handleCreateFile = async (lang: Language = Language.PYTHON, prompt?: string) => {
    const fileId = Math.random().toString(36).substring(7);
    const meta = LANGUAGE_METADATA[lang];
    const ext = lang === Language.JAVASCRIPT ? 'js' : lang === Language.PYTHON ? 'py' : lang === Language.HTML ? 'html' : lang.toLowerCase();
    
    let initialContent = meta.defaultCode;
    
    if (prompt && prompt.length > 5) {
      setIsProcessing(true);
      setOutput(`AI Generation in progress...`);
      try {
        const generated = await gemini.generateFromPrompt(prompt, meta.name);
        if (generated) initialContent = generated;
      } finally {
        setIsProcessing(false);
      }
    }

    const newFile: ProjectFile = {
      id: fileId,
      name: `script_${files.length + 1}.${ext}`,
      language: lang,
      content: initialContent,
      isOpen: true,
      errors: []
    };
    
    setFiles(prev => [...prev, newFile]);
    setActiveFileId(fileId);
  };

  // Change language of current file
  const handleChangeLanguage = (lang: Language) => {
    if (!activeFileId) return;
    const meta = LANGUAGE_METADATA[lang];
    const ext = lang === Language.JAVASCRIPT ? 'js' : lang === Language.PYTHON ? 'py' : lang === Language.HTML ? 'html' : lang === Language.TYPESCRIPT ? 'ts' : lang === Language.CPP ? 'cpp' : lang === Language.C ? 'c' : lang === Language.JAVA ? 'java' : lang.toLowerCase();
    
    setFiles(prev => prev.map(f => {
      if (f.id !== activeFileId) return f;
      const baseName = f.name.split('.')[0];
      return { 
        ...f, 
        language: lang, 
        name: `${baseName}.${ext}`,
        content: meta.defaultCode 
      };
    }));
  };

  const handleRenameFile = (id: string, newName: string) => {
    setFiles(prev => prev.map(f => {
      if (f.id !== id) return f;
      // Infer language from extension
      let newLang = f.language;
      if (newName.endsWith('.py')) newLang = Language.PYTHON;
      else if (newName.endsWith('.js')) newLang = Language.JAVASCRIPT;
      else if (newName.endsWith('.ts')) newLang = Language.TYPESCRIPT;
      else if (newName.endsWith('.cpp')) newLang = Language.CPP;
      else if (newName.endsWith('.c')) newLang = Language.C;
      return { ...f, name: newName, language: newLang };
    }));
  };

  const scanForErrors = async () => {
    if (!activeFile) return;
    setIsProcessing(true);
    setOutput('AI Scanning for potential errors...');
    try {
      const errors = await gemini.scanErrors(activeFile.content, activeFile.language);
      setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, errors } : f));
      setOutput(`Scan complete: ${errors.length} issues found.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const updateActiveFileContent = (content: string) => {
    setFiles(prev => prev.map(f => f.id === activeFileId ? { ...f, content, errors: [] } : f));
  };

  const handleRun = async () => {
    if (!activeFile) return;
    setIsProcessing(true);
    setOutput(`Running ${activeFile.name}...\n`);
    try {
      const result = await gemini.simulateExecution(activeFile.content, activeFile.language);
      setOutput(result.stdout || (result.stderr ? `Error: ${result.stderr}` : 'Finished.'));
    } catch (err) {
      setOutput(`Fatal Error: ${String(err)}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Show Auth Page
  if (view === 'auth') {
    return (
      <AuthPage 
        onLogin={handleLogin}
        onGuestAccess={handleGuestAccess}
        theme={theme}
      />
    );
  }

  // Show Landing Page (Home)
  if (view === 'home') {
    return (
      <LandingPage
        onSelectLanguage={handleSelectLanguage}
        onLogin={() => setView('auth')}
        theme={theme}
        setTheme={setTheme}
      />
    );
  }

  // Show Editor (when view === 'editor')
  return (
    <div className={`flex h-screen w-full transition-colors duration-200 overflow-hidden ${theme.mode === 'dark' ? 'mesh-bg text-white' : 'bg-white text-gray-800'}`}>
      <Sidebar 
        currentLang={activeFile?.language || Language.PYTHON} 
        onSelectLang={(lang) => handleCreateFile(lang)}
        theme={theme} 
        files={files}
        activeFileId={activeFileId}
        onSelectFile={setActiveFileId}
        onRenameFile={handleRenameFile}
        onDeleteFile={(id) => {
          const newFiles = files.filter(f => f.id !== id);
          setFiles(newFiles);
          if (activeFileId === id) setActiveFileId(newFiles[0]?.id || null);
        }}
        onCreateFile={() => handleCreateFile()}
        onInsertSnippet={(s) => editorRef.current?.insertAtCursor(s)}
      />
      
      <div className={`flex-1 flex flex-col min-w-0 border-x ${theme.mode === 'dark' ? 'border-white/10' : 'border-gray-200'}`}>
        <header className={`h-16 border-b flex items-center justify-between px-6 ${theme.mode === 'dark' ? 'glass-dark border-white/10' : 'bg-gray-50 border-gray-200'}`}>
          <div className="flex items-center gap-4">
             {/* Home Button */}
             <button 
               onClick={() => setView('home')}
               className={`p-2.5 rounded-xl transition-all ${theme.mode === 'dark' ? 'hover:bg-white/10 bg-white/5' : 'hover:bg-gray-200 bg-gray-100'}`}
               title="Back to Home"
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
               </svg>
             </button>
             
             <div className="font-bold text-lg flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm">&lt;/&gt;</div>
                <span>Gen<span className="gradient-text">Code</span></span>
             </div>
             
             {/* Language Selector Dropdown */}
             <select 
               value={activeFile?.language || Language.PYTHON}
               onChange={(e) => handleChangeLanguage(e.target.value as Language)}
               className="px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-all outline-none border border-gray-600 text-white hover:opacity-90 focus:border-indigo-500"
               style={{ backgroundColor: '#1f2937' }}
             >
               {Object.entries(LANGUAGE_METADATA).map(([key, meta]) => (
                 <option key={key} value={key} style={{ backgroundColor: '#1f2937', color: '#ffffff' }}>{meta.icon} {meta.name}</option>
               ))}
             </select>
             
             <div className="flex gap-2 ml-3">
               <button 
                 onClick={scanForErrors} 
                 className="px-3 py-2 text-xs font-bold uppercase tracking-wider rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
               >
                 🔍 Scan
               </button>
               <button 
                 onClick={() => gemini.fixBugs(activeFile?.content || '', activeFile?.language || 'python').then(r => r && updateActiveFileContent(r))} 
                 className="px-3 py-2 text-xs font-bold uppercase tracking-wider rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500/20 transition-all"
               >
                 🔧 Fix
               </button>
               <button 
                 onClick={() => setIsAIPanelOpen(!isAIPanelOpen)} 
                 className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                   isAIPanelOpen 
                     ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/30' 
                     : 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20'
                 }`}
               >
                 🤖 AI Tools
               </button>
             </div>
          </div>
          <div className="flex items-center gap-4">
            <ThemePicker theme={theme} setTheme={setTheme} />
            
            {/* User Profile */}
            {user ? (
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm text-white ${user.isGuest ? 'bg-gradient-to-r from-gray-500 to-gray-600' : 'bg-gradient-to-r from-green-500 to-emerald-500'}`}>
                  {user.name?.[0]?.toUpperCase() || 'G'}
                </div>
                <span className={`text-sm font-medium hidden sm:block ${theme.mode === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  {user.name}
                </span>
                <button 
                  onClick={handleLogout}
                  className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 font-medium transition-all"
                  title="Logout"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setView('auth')}
                className="text-sm font-semibold px-5 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
              >
                Login
              </button>
            )}
            
            <button 
              onClick={handleRun}
              disabled={isProcessing || !activeFile}
              className="btn-primary px-6 py-2.5 text-sm font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <span className="animate-spin">⏳</span> Processing...
                </>
              ) : (
                <>
                  <span>▶</span> Run Code
                </>
              )}
            </button>
          </div>
        </header>

        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-hidden relative flex">
            {/* Editor Area */}
            <div className="flex-1 min-w-0">
              {activeFile ? (
                <Editor 
                  ref={editorRef}
                  code={activeFile.content} 
                  onChange={updateActiveFileContent} 
                  language={activeFile.language} 
                  theme={theme} 
                  breakpoints={breakpoints}
                  onToggleBreakpoint={(l) => setBreakpoints(prev => prev.includes(l) ? prev.filter(x => x !== l) : [...prev, l])}
                  currentDebugLine={debugState?.currentLine}
                  collaborators={collaborators}
                  errors={activeFile.errors}
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-20 text-center h-full">
                   <div className="text-6xl mb-6 gradient-text font-black opacity-30">GenCode</div>
                   <p className="text-gray-500 mb-8 text-lg">Start coding with AI assistance</p>
                   <button 
                     onClick={() => handleCreateFile()} 
                     className="btn-primary px-8 py-4 text-lg flex items-center gap-2"
                   >
                     <span>✨</span> Start Coding
                   </button>
                </div>
              )}
            </div>
            
            {/* AI Features Panel */}
            {isAIPanelOpen && activeFile && (
              <div className="w-96 border-l border-white/10 flex-shrink-0 animate-scale-in">
                <AIFeaturesPanel
                  code={activeFile.content}
                  language={activeFile.language}
                  onCodeUpdate={updateActiveFileContent}
                  onLanguageChange={handleChangeLanguage}
                />
              </div>
            )}
          </div>
          <div className="h-[35%] border-t border-white/10">
            <Console output={output} theme={theme} />
          </div>
        </div>
      </div>

      <div className={`${isChatOpen ? 'w-96' : 'w-0'} transition-all duration-300 overflow-hidden border-l border-white/10 bg-[#0a0a0f]`}>
        <AIChat 
          messages={messages} 
          onSendMessage={(m) => setMessages(prev => [...prev, m])} 
          onClearChat={() => setMessages([])}
          currentCode={activeFile?.content || ''} 
          currentLang={activeFile?.language || Language.PYTHON} 
          onClose={() => setIsChatOpen(false)} 
          theme={theme}
          onApplySuggestion={(s) => editorRef.current?.insertAtCursor(s)}
        />
      </div>

      {!isChatOpen && (
        <button 
          onClick={() => setIsChatOpen(true)} 
          className="fixed bottom-6 right-6 w-14 h-14 rounded-2xl shadow-2xl flex items-center justify-center text-white text-2xl z-50 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 transition-all hover:scale-110 shadow-indigo-500/50"
        >
          💬
        </button>
      )}
    </div>
  );
};

export default App;
