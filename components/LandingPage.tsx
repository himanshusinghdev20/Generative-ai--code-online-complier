
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Language, ThemeSettings } from '../types';
import { LANGUAGE_METADATA } from '../constants';

interface LandingPageProps {
  onSelectLanguage: (lang: Language) => void;
  onLogin: () => void;
  theme: ThemeSettings;
  setTheme: (t: ThemeSettings) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onSelectLanguage, onLogin, theme, setTheme }) => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('Popular');
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const isDark = theme.mode === 'dark';
  const categories = ['Popular', 'Programming', 'Web', 'Databases'];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredLanguages = useMemo(() => {
    const s = search.toLowerCase();
    return Object.entries(LANGUAGE_METADATA).filter(([key, meta]) => {
      const matchesSearch = !s || meta.name.toLowerCase().includes(s) || key.toLowerCase().includes(s);
      const matchesTab = activeTab === 'Popular' ? true : meta.category === activeTab;
      return matchesSearch && matchesTab;
    });
  }, [search, activeTab]);

  const allLanguages = Object.entries(LANGUAGE_METADATA);

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#0f0f17] text-white' : 'bg-white text-gray-800'}`}>
      {/* Header */}
      <header className={`h-16 px-6 flex items-center justify-between border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm ${isDark ? 'bg-indigo-600' : 'bg-indigo-500'}`}>
            &lt;/&gt;
          </div>
          <span className="text-xl font-bold">
            Gen<span className={isDark ? 'text-indigo-400' : 'text-indigo-600'}>Code</span>
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setTheme({ ...theme, mode: isDark ? 'light' : 'dark' })}
            className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          
          <button 
            onClick={onLogin} 
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              isDark 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                : 'bg-indigo-500 hover:bg-indigo-600 text-white'
            }`}
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 pt-16 pb-20">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            AI-powered code generation and <span className={isDark ? 'text-indigo-400' : 'text-indigo-600'}>compilation platform</span>
          </h1>
          <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            GenCode helps over 12.8 million users worldwide write code online.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-3xl mx-auto mb-10" ref={searchRef}>
          <div className={`flex items-center h-14 rounded-xl border transition-all ${
            showDropdown 
              ? isDark ? 'border-indigo-500 shadow-lg' : 'border-indigo-400 shadow-lg'
              : isDark ? 'border-gray-700' : 'border-gray-300'
          } ${isDark ? 'bg-gray-900' : 'bg-white'}`}>
            <div className="pl-4 pr-3">
              <svg className={`w-5 h-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search by Language/ DB/ Template etc.,"
              className={`flex-1 bg-transparent outline-none text-base ${isDark ? 'text-white placeholder-gray-500' : 'text-gray-800 placeholder-gray-400'}`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setShowDropdown(true)}
            />
          </div>

          {/* Dropdown */}
          {showDropdown && (
            <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl shadow-2xl z-50 overflow-hidden border ${
              isDark ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'
            }`}>
              <div className={`px-4 py-3 text-sm font-medium border-b ${isDark ? 'text-indigo-400 border-gray-700' : 'text-indigo-600 border-gray-100'}`}>
                Languages
              </div>
              <div className="max-h-80 overflow-y-auto">
                {allLanguages
                  .filter(([key, meta]) => !search || meta.name.toLowerCase().includes(search.toLowerCase()) || key.toLowerCase().includes(search.toLowerCase()))
                  .map(([key, meta]) => (
                    <button
                      key={key}
                      onClick={() => { onSelectLanguage(key as Language); setShowDropdown(false); setSearch(''); }}
                      className={`w-full px-4 py-3 text-left flex items-center gap-3 transition-all border-b last:border-b-0 ${
                        isDark 
                          ? 'hover:bg-indigo-600/20 border-gray-800 text-gray-200' 
                          : 'hover:bg-indigo-50 border-gray-50 text-gray-700'
                      }`}
                    >
                      <span className="text-lg">{meta.icon}</span>
                      <span className="font-medium">{meta.name}</span>
                    </button>
                  ))}
                {allLanguages.filter(([key, meta]) => !search || meta.name.toLowerCase().includes(search.toLowerCase()) || key.toLowerCase().includes(search.toLowerCase())).length === 0 && (
                  <div className={`px-4 py-6 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    No languages found for "{search}"
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Category Tabs */}
        <div className={`flex justify-center gap-6 mb-8 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`pb-3 px-2 text-sm font-medium transition-all border-b-2 -mb-px ${
                activeTab === cat
                  ? isDark 
                    ? 'border-indigo-500 text-white' 
                    : 'border-indigo-500 text-gray-900'
                  : isDark 
                    ? 'border-transparent text-gray-500 hover:text-gray-300' 
                    : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Language Cards Grid - OneCompiler Style */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredLanguages.map(([key, meta]) => (
            <button
              key={key}
              onClick={() => onSelectLanguage(key as Language)}
              className={`group flex items-center justify-between p-4 rounded-xl border transition-all hover:shadow-lg ${
                isDark 
                  ? 'bg-gray-900 border-gray-800 hover:border-indigo-500/50' 
                  : 'bg-white border-gray-200 hover:border-indigo-300 shadow-sm'
              }`}
            >
              <span className={`font-medium text-sm ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                {meta.name}
              </span>
              <span className="text-2xl transition-transform group-hover:scale-110">
                {meta.icon}
              </span>
            </button>
          ))}
        </div>

        {/* Bottom Section - More Languages */}
        <div className="mt-16">
          <h2 className={`text-center text-lg font-semibold mb-8 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
            Featured Languages & Tools
          </h2>
          <div className={`flex flex-wrap justify-center gap-4 pb-6 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
            {allLanguages.slice(0, 8).map(([key, meta]) => (
              <button
                key={key}
                onClick={() => onSelectLanguage(key as Language)}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                  isDark 
                    ? 'hover:bg-white/5 text-gray-400 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="text-xl">{meta.icon}</span>
                <span className="font-medium">{meta.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          {[
            { icon: '🤖', title: 'AI-Powered', desc: 'Get intelligent code suggestions and bug fixes powered by AI.' },
            { icon: '⚡', title: 'Lightning Fast', desc: 'Execute code instantly with optimized cloud infrastructure.' },
            { icon: '🔒', title: 'Secure & Free', desc: 'Your code is safe. No signup required to start coding.' },
          ].map((feature, i) => (
            <div key={i} className={`p-6 rounded-xl border text-center transition-all hover:shadow-lg ${
              isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
            }`}>
              <div className="text-3xl mb-4">{feature.icon}</div>
              <h3 className="font-bold mb-2">{feature.title}</h3>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <footer className={`mt-16 pt-8 border-t text-center ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className={`w-6 h-6 rounded flex items-center justify-center text-white text-xs font-bold ${isDark ? 'bg-indigo-600' : 'bg-indigo-500'}`}>&lt;/&gt;</div>
            <span className="font-bold">GenCode</span>
          </div>
          <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            © 2026 GenCode. 16+ Languages • AI Powered • Free to Use
          </p>
          <div className="flex justify-center gap-6 mt-4">
            {['Twitter', 'GitHub', 'Discord'].map((social) => (
              <a key={social} href="#" className={`text-sm transition-colors ${isDark ? 'text-gray-500 hover:text-white' : 'text-gray-400 hover:text-gray-900'}`}>{social}</a>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
};

export default LandingPage;
