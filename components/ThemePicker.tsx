
import React, { useState } from 'react';
import { ThemeSettings, ThemeMode } from '../types';
import { ACCENT_COLORS } from '../constants';

interface ThemePickerProps {
  theme: ThemeSettings;
  setTheme: (t: ThemeSettings) => void;
}

const ThemePicker: React.FC<ThemePickerProps> = ({ theme, setTheme }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMode = () => {
    setTheme({ ...theme, mode: theme.mode === 'dark' ? 'light' : 'dark' });
  };

  const setAccent = (color: string) => {
    setTheme({ ...theme, accent: color });
  };

  const isDark = theme.mode === 'dark';

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
        title="Theme Settings"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
        </svg>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-[90]" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-2 w-64 rounded-2xl shadow-2xl glass-dark border border-white/10 p-5 z-[100] animate-scale-in">
            <div className="mb-5">
              <h4 className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                <span className="w-4 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded"></span>
                Display Mode
              </h4>
              <button 
                onClick={toggleMode}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-all bg-white/5 border border-white/10 hover:border-indigo-500/50"
              >
                <span className="flex items-center gap-2">{isDark ? '🌙' : '☀️'} <span className="text-white">{isDark ? 'Dark Mode' : 'Light Mode'}</span></span>
                <div className={`w-10 h-5 rounded-full relative transition-all ${isDark ? 'bg-gradient-to-r from-indigo-500 to-purple-500' : 'bg-gray-600'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-lg transition-all ${isDark ? 'left-5' : 'left-0.5'}`}></div>
                </div>
              </button>
            </div>

            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                <span className="w-4 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded"></span>
                Accent Color
              </h4>
              <div className="flex flex-wrap gap-2">
                {ACCENT_COLORS.map(color => (
                  <button
                    key={color.value}
                    onClick={() => setAccent(color.value)}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 ${color.class} ${theme.accent === color.value ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0a0a0f]' : ''}`}
                  >
                    {theme.accent === color.value && (
                      <svg className="w-4 h-4 text-white drop-shadow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ThemePicker;
