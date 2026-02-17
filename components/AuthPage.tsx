
import React, { useState } from 'react';
import { ThemeSettings } from '../types';

interface AuthPageProps {
  onLogin: (user: { name: string; email: string; isGuest: boolean }) => void;
  onGuestAccess: () => void;
  theme: ThemeSettings;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin, onGuestAccess, theme }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isDark = theme.mode === 'dark';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (isSignUp && !name) {
      setError('Please enter your name');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const users = JSON.parse(localStorage.getItem('gencode_users') || '[]');
    
    if (isSignUp) {
      if (users.find((u: any) => u.email === email)) {
        setError('Email already registered. Please sign in.');
        return;
      }
      const newUser = { name, email, password };
      users.push(newUser);
      localStorage.setItem('gencode_users', JSON.stringify(users));
      onLogin({ name, email, isGuest: false });
    } else {
      const user = users.find((u: any) => u.email === email && u.password === password);
      if (!user) {
        setError('Invalid email or password');
        return;
      }
      onLogin({ name: user.name, email: user.email, isGuest: false });
    }
  };

  return (
    <div className={`min-h-screen flex ${isDark ? 'mesh-bg' : 'bg-gradient-to-br from-slate-50 via-white to-indigo-50'}`}>
      {/* Left Panel - Animated Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500"></div>
        
        {/* Animated Shapes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-20 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-blob"></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-blob" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-blob" style={{ animationDelay: '4s' }}></div>
        </div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 dot-pattern opacity-20"></div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center p-16 text-white">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-bold">
              &lt;/&gt;
            </div>
            <span className="text-3xl font-black">GenCode</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
            Code with<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">AI Power</span>
          </h1>
          
          <p className="text-xl opacity-90 mb-12 leading-relaxed max-w-md">
            The world's most intelligent online compiler. Write, compile, and run code in 16+ programming languages with AI assistance.
          </p>
          
          {/* Feature Pills */}
          <div className="flex flex-wrap gap-3">
            {[
              { icon: '✨', text: 'AI Code Suggestions' },
              { icon: '🚀', text: 'Instant Execution' },
              { icon: '🔒', text: 'Secure & Private' },
              { icon: '🎨', text: '16+ Languages' },
            ].map((feature, i) => (
              <div 
                key={i}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20"
              >
                <span>{feature.icon}</span>
                <span className="text-sm font-medium">{feature.text}</span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="mt-16 flex gap-12">
            {[
              { value: '12.8M+', label: 'Active Users' },
              { value: '50M+', label: 'Code Runs' },
              { value: '99.9%', label: 'Uptime' },
            ].map((stat, i) => (
              <div key={i}>
                <div className="text-3xl font-black">{stat.value}</div>
                <div className="text-sm text-white/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative Code Lines */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/20 to-transparent"></div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className={`flex-1 flex items-center justify-center p-8 ${isDark ? 'text-white' : 'text-gray-800'}`}>
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                &lt;/&gt;
              </div>
              <span className="text-3xl font-black gradient-text">GenCode</span>
            </div>
          </div>

          <div className={`p-10 rounded-3xl animate-fade-in-up ${
            isDark 
              ? 'glass-dark border border-white/10' 
              : 'bg-white shadow-2xl shadow-indigo-500/10 border border-gray-100'
          }`}>
            <h2 className="text-3xl font-black mb-2">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className={`mb-8 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {isSignUp ? 'Join millions of developers worldwide' : 'Sign in to continue your coding journey'}
            </p>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-3 animate-scale-in">
                <span className="text-lg">⚠️</span>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {isSignUp && (
                <div className="animate-fade-in-up">
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`input-modern w-full ${isDark ? '' : 'bg-gray-50 border-gray-200 text-gray-800'}`}
                    placeholder="John Doe"
                  />
                </div>
              )}

              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`input-modern w-full ${isDark ? '' : 'bg-gray-50 border-gray-200 text-gray-800'}`}
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`input-modern w-full ${isDark ? '' : 'bg-gray-50 border-gray-200 text-gray-800'}`}
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="btn-primary w-full py-4 text-lg"
              >
                {isSignUp ? '🚀 Create Account' : '✨ Sign In'}
              </button>
            </form>

            <div className="mt-8 relative">
              <div className="absolute inset-0 flex items-center">
                <div className={`w-full border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className={`px-4 ${isDark ? 'bg-[#12121a] text-gray-500' : 'bg-white text-gray-500'}`}>or continue with</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <button
                onClick={onGuestAccess}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-semibold border transition-all hover-glow ${
                  isDark 
                    ? 'border-white/10 text-gray-300 hover:bg-white/5' 
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                🎭 Guest Mode
              </button>
              <button
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-semibold border transition-all hover-glow ${
                  isDark 
                    ? 'border-white/10 text-gray-300 hover:bg-white/5' 
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Google
              </button>
            </div>

            <p className={`mt-8 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
                className="font-bold gradient-text hover:underline"
              >
                {isSignUp ? 'Sign In' : 'Sign Up Free'}
              </button>
            </p>
          </div>

          <p className={`mt-8 text-center text-xs ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
            By continuing, you agree to our{' '}
            <a href="#" className="underline">Terms of Service</a> and{' '}
            <a href="#" className="underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
