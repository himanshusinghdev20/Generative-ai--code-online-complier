
import React from 'react';
import { ThemeSettings } from '../types';

interface ConsoleProps {
  output: string;
  theme: ThemeSettings;
}

const Console: React.FC<ConsoleProps> = ({ output, theme }) => {
  const isDark = theme.mode === 'dark';

  return (
    <div className="w-full h-full bg-[#0a0a0f] flex flex-col">
      <div className="glass-dark px-4 py-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
            <span className="text-green-400">❯</span> Terminal
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-1 rounded-md bg-white/5 text-[10px] font-mono text-gray-500">bash</span>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4 code-font text-sm bg-gradient-to-b from-transparent to-black/20">
        {output ? (
          <pre className="whitespace-pre-wrap text-gray-300 leading-relaxed">{output}</pre>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-30">
            <span className="text-3xl mb-2">⌨️</span>
            <p className="text-gray-500 text-sm">Run your code to see output here</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Console;
