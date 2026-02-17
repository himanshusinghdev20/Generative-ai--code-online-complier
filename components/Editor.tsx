
import React, { useImperativeHandle, useRef, forwardRef, useEffect, useState, useMemo } from 'react';
import EditorBase from 'react-simple-code-editor';
import Prism from 'prismjs';
import { Language, ThemeSettings, Collaborator, CodeError } from '../types';

// Load Prism languages
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-json';

interface EditorProps {
  code: string;
  onChange: (value: string) => void;
  language: Language;
  theme: ThemeSettings;
  breakpoints?: number[];
  onToggleBreakpoint?: (line: number) => void;
  currentDebugLine?: number;
  collaborators?: Collaborator[];
  errors?: CodeError[];
}

const Editor = forwardRef<{ getSelection: () => string; insertAtCursor: (text: string) => void }, EditorProps>(({ 
  code, onChange, language, theme, breakpoints = [], onToggleBreakpoint, currentDebugLine, collaborators = [], errors = [] 
}, ref) => {
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const [showFind, setShowFind] = useState(false);
  const [findText, setFindText] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const getTextarea = () => editorContainerRef.current?.querySelector('textarea');

  useImperativeHandle(ref, () => ({
    getSelection: () => {
      const textarea = getTextarea();
      if (!textarea) return '';
      return code.substring(textarea.selectionStart, textarea.selectionEnd);
    },
    insertAtCursor: (text: string) => {
      const textarea = getTextarea();
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      onChange(code.substring(0, start) + text + code.substring(end));
      setTimeout(() => {
        const t = getTextarea();
        if (t) { t.focus(); t.setSelectionRange(start + text.length, start + text.length); }
      }, 0);
    }
  }));

  const isDark = theme.mode === 'dark';
  const borderColor = isDark ? 'border-gray-800' : 'border-gray-200';

  const highlight = (code: string) => {
    const prismLang = language === Language.TYPESCRIPT ? 'typescript' : 
                     language === Language.PYTHON ? 'python' : 
                     language === Language.JAVASCRIPT ? 'javascript' : 'clike';
    let html = Prism.highlight(code, Prism.languages[prismLang] || Prism.languages.clike, prismLang);

    if (findText) {
      const searchRegex = new RegExp(`(?![^<]*>)(${findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      html = html.replace(searchRegex, `<span class="search-match">$1</span>`);
    }

    return html;
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-[#0a0a0f]" ref={editorContainerRef}>
      <div className="flex-1 flex overflow-auto relative">
        {/* Line Gutter with Errors and Breakpoints */}
        <div className="w-14 border-r border-white/10 py-4 flex flex-col items-end px-2 select-none bg-black/20">
          {code.split('\n').map((_, i) => {
            const lineNum = i + 1;
            const error = errors.find(e => e.line === lineNum);
            const isDebugLine = currentDebugLine === lineNum;
            const hasBreakpoint = breakpoints.includes(lineNum);
            return (
              <div 
                key={i} 
                className={`relative w-full h-6 flex items-center justify-end group cursor-pointer transition-all hover:bg-white/5 ${isDebugLine ? 'bg-yellow-500/20' : ''}`} 
                onClick={() => onToggleBreakpoint?.(lineNum)}
              >
                {error && (
                  <div title={error.message} className="absolute left-1 w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50 animate-pulse"></div>
                )}
                {hasBreakpoint && !error && (
                  <div className="absolute left-1 w-3 h-3 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50"></div>
                )}
                <div className={`text-xs font-mono leading-6 transition-colors ${error ? 'text-red-400 font-bold' : isDebugLine ? 'text-yellow-400 font-bold' : 'text-gray-600 group-hover:text-gray-400'}`}>
                  {lineNum}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex-1 relative min-h-full">
          {errors.map((error, idx) => (
            <div 
              key={idx} 
              className="absolute left-0 w-full h-6 bg-red-500/10 border-l-2 border-red-500 pointer-events-none" 
              style={{ top: `${(error.line - 1) * 24 + 16}px` }}
            />
          ))}
          {currentDebugLine && (
            <div 
              className="absolute left-0 w-full h-6 bg-yellow-500/10 border-l-2 border-yellow-500 pointer-events-none" 
              style={{ top: `${(currentDebugLine - 1) * 24 + 16}px` }}
            />
          )}
          <EditorBase
            value={code}
            onValueChange={onChange}
            highlight={highlight}
            padding={16}
            className="code-font text-sm leading-6 min-h-full"
            style={{ fontFamily: '"JetBrains Mono", "Fira Code", monospace', fontSize: 14, backgroundColor: 'transparent', outline: 'none' }}
          />
        </div>
      </div>
    </div>
  );
});

export default Editor;
