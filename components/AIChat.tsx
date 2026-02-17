
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Language, ThemeSettings } from '../types';
import { gemini } from '../services/geminiService';

interface AIChatProps {
  messages: ChatMessage[];
  onSendMessage: (msg: ChatMessage) => void;
  onClearChat: () => void;
  currentCode: string;
  currentLang: Language;
  onClose: () => void;
  theme: ThemeSettings;
  onApplySuggestion?: (suggestion: string) => void;
}

// Extend Window interface for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const AIChat: React.FC<AIChatProps> = ({ messages, onSendMessage, onClearChat, currentCode, currentLang, onClose, theme, onApplySuggestion }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const isDark = theme.mode === 'dark';
  const bgColor = isDark ? 'bg-[#161b22]' : 'bg-white';
  const borderColor = isDark ? 'border-gray-800' : 'border-gray-200';
  const headerBg = isDark ? 'bg-[#0d1117]' : 'bg-gray-50';
  const textColor = isDark ? 'text-gray-200' : 'text-gray-800';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev ? `${prev} ${transcript}` : transcript));
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: input, timestamp: Date.now() };
    onSendMessage(userMsg);
    setInput('');
    setIsLoading(true);

    try {
      const response = await gemini.getChatResponse([...messages, userMsg], currentCode, currentLang);
      onSendMessage({ role: 'assistant', content: response || 'No response.', timestamp: Date.now() });
    } catch (err) {
      onSendMessage({ role: 'assistant', content: 'Sorry, I encountered an error processing your request.', timestamp: Date.now() });
    } finally {
      setIsLoading(false);
    }
  };

  // Simple helper to render parts of the message with "Apply" button for code blocks
  const renderContent = (content: string) => {
    const codeBlockRegex = /```(?:\w+)?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Text before code block
      if (match.index > lastIndex) {
        parts.push(<span key={`text-${lastIndex}`}>{content.substring(lastIndex, match.index)}</span>);
      }
      
      const codeSnippet = match[1];
      // Code block with action button
      parts.push(
        <div key={`code-${match.index}`} className="my-3 relative group">
          <div className={`p-3 rounded-lg font-mono text-xs overflow-x-auto ${isDark ? 'bg-black/40' : 'bg-black/5'}`}>
            <pre>{codeSnippet}</pre>
          </div>
          {onApplySuggestion && (
            <button 
              onClick={() => onApplySuggestion(codeSnippet)}
              className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-lg flex items-center gap-1"
            >
              <span>+ Insert</span>
            </button>
          )}
        </div>
      );
      
      lastIndex = codeBlockRegex.lastIndex;
    }

    // Remaining text
    if (lastIndex < content.length) {
      parts.push(<span key={`text-end`}>{content.substring(lastIndex)}</span>);
    }

    return parts.length > 0 ? parts : content;
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0f]">
      {/* Header */}
      <div className="glass-dark p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center ${isLoading ? 'animate-pulse' : ''}`}>
            <span className="text-lg">🤖</span>
          </div>
          <div>
            <h3 className="font-bold text-sm text-white">AI Assistant</h3>
            <p className="text-[10px] text-gray-500">Powered by Gemini</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {messages.length > 0 && (
            <button 
              onClick={onClearChat}
              className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white transition-all"
            >
              Clear
            </button>
          )}
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/5 text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-all flex items-center justify-center">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-10">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center">
              <span className="text-4xl">✨</span>
            </div>
            <p className="text-sm font-medium text-gray-400">Ask me anything about your code!</p>
            <p className="text-xs text-gray-600 mt-2">I can explain, debug, optimize, and more</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} animate-fade-in-up`}>
            <div 
              className={`max-w-[85%] p-4 rounded-2xl text-sm shadow-lg ${
                m.role === 'user' 
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white' 
                  : 'glass-dark border border-white/10 text-gray-200'
              }`}
            >
              <div className="whitespace-pre-wrap leading-relaxed">
                {m.role === 'assistant' ? renderContent(m.content) : m.content}
              </div>
            </div>
            <span className="text-[10px] mt-2 uppercase font-bold tracking-wider text-gray-600">
              {m.role === 'user' ? '👤' : '🤖'} {m.role} • {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        ))}
        {isLoading && (
          <div className="flex flex-col items-start animate-fade-in-up">
            <div className="glass-dark border border-white/10 p-4 rounded-2xl">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="glass-dark p-4 border-t border-white/10">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-3">
          <div className="relative flex-1">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? "Listening..." : "Ask AI anything..."}
              className={`w-full bg-white/5 border border-white/10 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500/50 pr-12 transition-all placeholder:text-gray-500 ${isListening ? 'border-red-500/50 bg-red-500/5' : ''}`}
            />
            <button
              type="button"
              onClick={toggleListening}
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${isListening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'}`}
              title={isListening ? "Stop listening" : "Start voice input"}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
          </div>
          <button 
            type="submit"
            disabled={!input.trim() || isLoading}
            className="w-12 h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-white flex-shrink-0 shadow-lg shadow-indigo-500/25"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
        {isListening && (
          <div className="mt-3 flex items-center justify-center gap-2 text-red-400">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Recording audio...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIChat;
