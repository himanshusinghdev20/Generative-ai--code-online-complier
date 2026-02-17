
import React, { useState } from 'react';
import { ThemeSettings } from '../types';

interface AuthModalProps {
  onClose: () => void;
  onLogin: (name: string) => void;
  theme: ThemeSettings;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLogin, theme }) => {
  const [name, setName] = useState('');
  const isDark = theme.mode === 'dark';

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className={`relative w-full max-w-md p-8 rounded-3xl shadow-2xl ${isDark ? 'bg-[#0d1117] border border-gray-800 text-white' : 'bg-white text-gray-800'}`}>
        <h2 className="text-3xl font-black mb-2">Welcome Back</h2>
        <p className="text-gray-500 mb-8">Login to GenCode to save your snippets.</p>
        
        <div className="space-y-4 mb-8">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Full Name</label>
            <input 
              type="text" 
              className={`w-full p-4 rounded-xl border focus:outline-none focus:ring-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <button 
            disabled={!name}
            onClick={() => onLogin(name)}
            style={{ backgroundColor: theme.accent }}
            className="w-full py-4 rounded-xl font-bold text-white shadow-lg hover:opacity-90 disabled:opacity-50 transition-all"
          >
            Sign In
          </button>
        </div>

        <div className="text-center text-sm text-gray-500">
          Don't have an account? <button className="font-bold text-blue-500">Join 12.8M users</button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
