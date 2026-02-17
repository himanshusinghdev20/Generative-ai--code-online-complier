
import React from 'react';
import { DebugState, ThemeSettings } from '../types';

interface DebuggerPanelProps {
  state: DebugState | null;
  theme: ThemeSettings;
  onStep: () => void;
  isProcessing: boolean;
}

const DebuggerPanel: React.FC<DebuggerPanelProps> = ({ state, theme, onStep, isProcessing }) => {
  const isDark = theme.mode === 'dark';
  const bgColor = isDark ? 'bg-[#161b22]' : 'bg-gray-50';
  const borderColor = isDark ? 'border-gray-800' : 'border-gray-200';
  const textColor = isDark ? 'text-gray-300' : 'text-gray-700';

  if (!state) {
    return (
      <div className={`w-full h-full flex items-center justify-center italic text-xs text-gray-500 ${bgColor}`}>
        Initializing debugger...
      </div>
    );
  }

  return (
    <div className={`w-full h-full flex flex-col ${bgColor}`}>
      <div className={`px-4 py-2 border-b ${borderColor} flex items-center justify-between bg-black/5`}>
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Debugger</span>
        <div className="flex gap-1">
          <button 
            onClick={onStep}
            disabled={isProcessing || state.status === 'terminated'}
            className={`p-1 rounded hover:bg-black/10 transition-colors ${state.status === 'terminated' ? 'opacity-30' : ''}`}
            title="Step Over"
          >
            <svg className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-3 space-y-4">
        {/* Variables Section */}
        <section>
          <h4 className="text-[10px] font-bold uppercase text-gray-500 mb-2 px-1">Scope / Variables</h4>
          <div className={`rounded-lg border ${borderColor} bg-black/10 overflow-hidden`}>
            {Object.entries(state.variables).length === 0 ? (
              <div className="p-3 text-[10px] italic text-gray-500">No variables defined</div>
            ) : (
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-black/10">
                    <th className="px-2 py-1 font-bold">Name</th>
                    <th className="px-2 py-1 font-bold">Value</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {Object.entries(state.variables).map(([name, value]) => (
                    <tr key={name} className="border-t border-white/5">
                      <td className={`px-2 py-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{name}</td>
                      <td className={`px-2 py-1 truncate max-w-[100px] ${isDark ? 'text-orange-300' : 'text-orange-700'}`}>
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Call Stack Section */}
        <section>
          <h4 className="text-[10px] font-bold uppercase text-gray-500 mb-2 px-1">Call Stack</h4>
          <div className="space-y-1">
            {state.callStack.map((frame, i) => (
              <div 
                key={i} 
                className={`px-2 py-1.5 rounded text-[10px] font-mono border ${i === 0 ? 'bg-blue-500/10 border-blue-500/30 text-blue-400' : `${borderColor} opacity-60`}`}
              >
                {i === 0 && <span className="mr-2">▶</span>}
                {frame}
              </div>
            ))}
          </div>
        </section>

        {state.status === 'terminated' && (
          <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 text-[10px] font-bold text-center">
            Execution Finished
          </div>
        )}
      </div>

      <div className={`p-2 border-t ${borderColor} text-[9px] font-bold uppercase tracking-widest text-center text-gray-500`}>
        Line {state.currentLine} • {state.status}
      </div>
    </div>
  );
};

export default DebuggerPanel;
