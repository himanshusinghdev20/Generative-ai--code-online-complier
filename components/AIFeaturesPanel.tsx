import React, { useState } from 'react';
import { gemini, CodeExplanation, CodeOptimization, TestCase, SecurityIssue, Documentation } from '../services/geminiService';
import { Language, LANGUAGES } from '../constants';

interface AIFeaturesPanelProps {
  code: string;
  language: Language;
  onCodeUpdate: (code: string) => void;
  onLanguageChange?: (language: Language) => void;
}

type AIFeature = 
  | 'explain' | 'optimize' | 'tests' | 'security' | 'docs' 
  | 'translate' | 'refactor' | 'comments' | 'review' | 'rename'
  | 'generate' | 'fix';

interface FeatureResult {
  type: AIFeature;
  data: any;
  timestamp: Date;
}

export const AIFeaturesPanel: React.FC<AIFeaturesPanelProps> = ({ 
  code, 
  language, 
  onCodeUpdate,
  onLanguageChange 
}) => {
  const [loading, setLoading] = useState<AIFeature | null>(null);
  const [result, setResult] = useState<FeatureResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [targetLang, setTargetLang] = useState<Language>('python');
  const [refactorType, setRefactorType] = useState<string>('clean');
  const [prompt, setPrompt] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'features' | 'results'>('features');

  const handleFeature = async (feature: AIFeature) => {
    if (!code.trim()) {
      setError('Please write some code first');
      return;
    }

    setLoading(feature);
    setError(null);

    try {
      let data: any;
      
      switch (feature) {
        case 'explain':
          data = await gemini.explainCode(code, language);
          break;
        case 'optimize':
          data = await gemini.optimizeCode(code, language);
          break;
        case 'tests':
          data = await gemini.generateTests(code, language);
          break;
        case 'security':
          data = await gemini.scanSecurity(code, language);
          break;
        case 'docs':
          data = await gemini.generateDocs(code, language);
          break;
        case 'translate':
          data = await gemini.translateCode(code, language, targetLang);
          break;
        case 'refactor':
          data = await gemini.refactorCode(code, language, refactorType);
          break;
        case 'comments':
          data = await gemini.addComments(code, language);
          break;
        case 'review':
          data = await gemini.reviewCode(code, language);
          break;
        case 'rename':
          data = await gemini.suggestRenames(code, language);
          break;
        case 'fix':
          data = await gemini.fixBugs(code, language);
          break;
        case 'generate':
          if (!prompt.trim()) {
            setError('Please enter a prompt');
            setLoading(null);
            return;
          }
          data = await gemini.naturalLanguageToCode(prompt, language);
          break;
      }

      setResult({ type: feature, data, timestamp: new Date() });
      setActiveTab('results');
    } catch (err: any) {
      setError(err.message || 'AI feature failed');
    } finally {
      setLoading(null);
    }
  };

  const applyCodeResult = (newCode: string) => {
    onCodeUpdate(newCode);
    setActiveTab('features');
  };

  const renderFeatureButtons = () => (
    <div className="space-y-6">
      {/* Code Understanding */}
      <div className="animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-xs">🧠</div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Understanding</h4>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FeatureButton 
            icon="💡" 
            label="Explain Code" 
            loading={loading === 'explain'}
            onClick={() => handleFeature('explain')}
            gradient="from-blue-500/20 to-cyan-500/20"
          />
          <FeatureButton 
            icon="📝" 
            label="Code Review" 
            loading={loading === 'review'}
            onClick={() => handleFeature('review')}
            gradient="from-blue-500/20 to-cyan-500/20"
          />
        </div>
      </div>

      {/* Code Improvement */}
      <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-xs">⚡</div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Improvement</h4>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FeatureButton 
            icon="🐛" 
            label="Fix Bugs" 
            loading={loading === 'fix'}
            onClick={() => handleFeature('fix')}
            gradient="from-green-500/20 to-emerald-500/20"
          />
          <FeatureButton 
            icon="⚡" 
            label="Optimize" 
            loading={loading === 'optimize'}
            onClick={() => handleFeature('optimize')}
            gradient="from-green-500/20 to-emerald-500/20"
          />
          <FeatureButton 
            icon="🔄" 
            label="Refactor" 
            loading={loading === 'refactor'}
            onClick={() => handleFeature('refactor')}
            gradient="from-green-500/20 to-emerald-500/20"
            dropdown={
              <select 
                value={refactorType} 
                onChange={(e) => setRefactorType(e.target.value)}
                className="mt-2 w-full text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-2 focus:border-indigo-500 outline-none transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <option value="clean">Clean Code</option>
                <option value="solid">SOLID Principles</option>
                <option value="dry">DRY (Remove Duplication)</option>
                <option value="modular">Modularize</option>
                <option value="readable">Improve Readability</option>
              </select>
            }
          />
          <FeatureButton 
            icon="✏️" 
            label="Rename Vars" 
            loading={loading === 'rename'}
            onClick={() => handleFeature('rename')}
            gradient="from-green-500/20 to-emerald-500/20"
          />
        </div>
      </div>

      {/* Code Generation */}
      <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-xs">✨</div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Generation</h4>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FeatureButton 
            icon="📚" 
            label="Generate Docs" 
            loading={loading === 'docs'}
            onClick={() => handleFeature('docs')}
            gradient="from-purple-500/20 to-pink-500/20"
          />
          <FeatureButton 
            icon="💬" 
            label="Add Comments" 
            loading={loading === 'comments'}
            onClick={() => handleFeature('comments')}
            gradient="from-purple-500/20 to-pink-500/20"
          />
          <FeatureButton 
            icon="🧪" 
            label="Generate Tests" 
            loading={loading === 'tests'}
            onClick={() => handleFeature('tests')}
            gradient="from-purple-500/20 to-pink-500/20"
          />
          <FeatureButton 
            icon="🔒" 
            label="Security Scan" 
            loading={loading === 'security'}
            onClick={() => handleFeature('security')}
            gradient="from-red-500/20 to-orange-500/20"
          />
        </div>
      </div>

      {/* Code Translation */}
      <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center text-xs">🌐</div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Translation</h4>
        </div>
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <label className="text-xs text-gray-400 mb-1 block">Target Language</label>
              <select 
                value={targetLang} 
                onChange={(e) => setTargetLang(e.target.value as Language)}
                className="w-full text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 focus:border-indigo-500 outline-none transition-colors"
              >
                {LANGUAGES.map(lang => (
                  <option key={lang.id} value={lang.id}>{lang.icon} {lang.name}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => handleFeature('translate')}
              disabled={loading === 'translate' || targetLang === language}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 disabled:from-gray-600 disabled:to-gray-600 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-indigo-500/30 disabled:shadow-none"
            >
              {loading === 'translate' ? '⏳' : '🌐'} Translate
            </button>
          </div>
        </div>
      </div>

      {/* Generate from Prompt */}
      <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-xs">🪄</div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Generate Code</h4>
        </div>
        <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what you want to create... (e.g., 'A function to sort an array')"
            className="w-full h-24 text-sm bg-white/5 border border-white/10 rounded-xl px-4 py-3 resize-none focus:border-amber-500 outline-none transition-colors placeholder-gray-500"
          />
          <button
            onClick={() => handleFeature('generate')}
            disabled={loading === 'generate' || !prompt.trim()}
            className="mt-3 w-full px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:from-gray-600 disabled:to-gray-600 rounded-xl text-sm font-bold transition-all shadow-lg shadow-amber-500/30 disabled:shadow-none"
          >
            {loading === 'generate' ? '⏳ Generating...' : '✨ Generate Code'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderResults = () => {
    if (!result) return <p className="text-gray-400 text-center py-8">No results yet</p>;

    switch (result.type) {
      case 'explain':
        return <ExplanationResult data={result.data as CodeExplanation} />;
      case 'optimize':
        return <OptimizationResult data={result.data as CodeOptimization} onApply={applyCodeResult} />;
      case 'tests':
        return <TestsResult data={result.data as TestCase[]} />;
      case 'security':
        return <SecurityResult data={result.data as SecurityIssue[]} />;
      case 'docs':
        return <DocsResult data={result.data as Documentation} onApply={applyCodeResult} code={code} />;
      case 'translate':
        return <CodeResult title="Translated Code" code={result.data as string} onApply={() => {
          applyCodeResult(result.data as string);
          onLanguageChange?.(targetLang);
        }} applyLabel="Apply & Switch Language" />;
      case 'refactor':
        return <CodeResult title="Refactored Code" code={result.data as string} onApply={applyCodeResult} />;
      case 'comments':
        return <CodeResult title="Commented Code" code={result.data as string} onApply={applyCodeResult} />;
      case 'review':
        return <ReviewResult data={result.data as string} />;
      case 'rename':
        return <RenameResult data={result.data as { original: string; suggested: string; reason: string }[]} />;
      case 'fix':
        return <CodeResult title="Fixed Code" code={result.data as string} onApply={applyCodeResult} />;
      case 'generate':
        return <CodeResult title="Generated Code" code={result.data as string} onApply={applyCodeResult} />;
      default:
        return <pre className="text-sm whitespace-pre-wrap">{JSON.stringify(result.data, null, 2)}</pre>;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#0a0a0f] text-white overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-lg shadow-lg shadow-indigo-500/30">
            🤖
          </div>
          <div>
            <h3 className="font-bold text-lg">AI Assistant</h3>
            <p className="text-xs text-gray-500">Powered by Gemini AI</p>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
          <button
            onClick={() => setActiveTab('features')}
            className={`flex-1 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              activeTab === 'features' 
                ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            ⚡ Features
          </button>
          <button
            onClick={() => setActiveTab('results')}
            className={`flex-1 px-4 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              activeTab === 'results' 
                ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            📊 Results {result && <span className="ml-1 w-2 h-2 bg-green-400 rounded-full inline-block animate-pulse"></span>}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3 animate-scale-in">
            <span className="text-lg">⚠️</span>
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-300">✕</button>
          </div>
        )}

        {activeTab === 'features' ? renderFeatureButtons() : renderResults()}
      </div>
    </div>
  );
};

// Helper Components
const FeatureButton: React.FC<{
  icon: string;
  label: string;
  loading: boolean;
  onClick: () => void;
  dropdown?: React.ReactNode;
  gradient?: string;
}> = ({ icon, label, loading, onClick, dropdown, gradient = 'from-white/5 to-white/5' }) => (
  <div className="flex flex-col">
    <button
      onClick={onClick}
      disabled={loading}
      className={`group flex items-center gap-2 px-4 py-3 bg-gradient-to-r ${gradient} hover:from-white/10 hover:to-white/10 border border-white/10 hover:border-white/20 disabled:opacity-50 rounded-xl text-sm font-medium transition-all duration-200`}
    >
      <span className="text-lg transition-transform group-hover:scale-110">{loading ? '⏳' : icon}</span>
      <span className="truncate">{label}</span>
    </button>
    {dropdown}
  </div>
);

const ExplanationResult: React.FC<{ data: CodeExplanation }> = ({ data }) => (
  <div className="space-y-4 animate-fade-in-up">
    <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
      <h4 className="font-bold text-blue-400 mb-2 flex items-center gap-2">
        <span>📖</span> Summary
      </h4>
      <p className="text-sm text-gray-300 leading-relaxed">{data.summary}</p>
    </div>
    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
      <h4 className="font-bold text-purple-400 mb-2 flex items-center gap-2">
        <span>📊</span> Complexity
      </h4>
      <p className="text-sm text-gray-300">{data.complexity}</p>
    </div>
    {data.lineByLine.length > 0 && (
      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
        <h4 className="font-bold text-yellow-400 mb-3 flex items-center gap-2">
          <span>📝</span> Line by Line
        </h4>
        <div className="space-y-2 text-sm max-h-48 overflow-y-auto">
          {data.lineByLine.map((item, i) => (
            <div key={i} className="flex gap-3 p-2 rounded-lg bg-white/5">
              <span className="text-yellow-400 font-mono font-bold min-w-[40px]">L{item.line}</span>
              <span className="text-gray-300">{item.explanation}</span>
            </div>
          ))}
        </div>
      </div>
    )}
    {data.suggestions.length > 0 && (
      <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
        <h4 className="font-bold text-green-400 mb-2 flex items-center gap-2">
          <span>💡</span> Suggestions
        </h4>
        <ul className="space-y-2 text-sm text-gray-300">
          {data.suggestions.map((s, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-green-400">•</span>
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

const OptimizationResult: React.FC<{ data: CodeOptimization; onApply: (code: string) => void }> = ({ data, onApply }) => (
  <div className="space-y-4">
    <div>
      <h4 className="font-semibold text-green-400 mb-1">Performance Gain</h4>
      <p className="text-sm text-gray-300">{data.performanceGain}</p>
    </div>
    {data.improvements.length > 0 && (
      <div>
        <h4 className="font-semibold text-green-400 mb-1">Improvements</h4>
        <ul className="list-disc list-inside text-sm text-gray-300">
          {data.improvements.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </div>
    )}
    <CodeResult title="Optimized Code" code={data.optimizedCode} onApply={onApply} />
  </div>
);

const TestsResult: React.FC<{ data: TestCase[] }> = ({ data }) => (
  <div className="space-y-4">
    <h4 className="font-semibold text-purple-400">Generated Test Cases ({data.length})</h4>
    {data.map((test, i) => (
      <div key={i} className="bg-gray-900 rounded p-3">
        <h5 className="font-medium text-yellow-400 mb-2">{test.name}</h5>
        <div className="text-xs space-y-1">
          <p><span className="text-gray-500">Input:</span> {test.input}</p>
          <p><span className="text-gray-500">Expected:</span> {test.expectedOutput}</p>
        </div>
        <pre className="mt-2 text-xs bg-gray-800 p-2 rounded overflow-x-auto">{test.code}</pre>
      </div>
    ))}
    {data.length === 0 && <p className="text-gray-400">No test cases generated</p>}
  </div>
);

const SecurityResult: React.FC<{ data: SecurityIssue[] }> = ({ data }) => {
  const severityColors = {
    critical: 'text-red-500 bg-red-900/30',
    high: 'text-orange-500 bg-orange-900/30',
    medium: 'text-yellow-500 bg-yellow-900/30',
    low: 'text-blue-400 bg-blue-900/30'
  };

  return (
    <div className="space-y-4">
      <h4 className="font-semibold text-red-400">Security Issues ({data.length})</h4>
      {data.length === 0 ? (
        <div className="text-green-400 flex items-center gap-2">
          ✅ No security issues found
        </div>
      ) : (
        data.map((issue, i) => (
          <div key={i} className={`rounded p-3 ${severityColors[issue.severity]}`}>
            <div className="flex justify-between items-start">
              <span className="font-medium">{issue.vulnerability}</span>
              <span className="text-xs uppercase font-bold">{issue.severity}</span>
            </div>
            <p className="text-xs mt-1 text-gray-400">Line {issue.line}</p>
            <p className="text-sm mt-2"><span className="text-gray-400">Fix:</span> {issue.fix}</p>
          </div>
        ))
      )}
    </div>
  );
};

const DocsResult: React.FC<{ data: Documentation; onApply: (code: string) => void; code: string }> = ({ data, onApply, code }) => (
  <div className="space-y-4">
    <div>
      <h4 className="font-semibold text-blue-400 mb-1">Description</h4>
      <p className="text-sm text-gray-300">{data.description}</p>
    </div>
    {data.parameters.length > 0 && (
      <div>
        <h4 className="font-semibold text-blue-400 mb-1">Parameters</h4>
        <div className="space-y-1">
          {data.parameters.map((p, i) => (
            <div key={i} className="text-sm">
              <span className="text-yellow-400">{p.name}</span>
              <span className="text-gray-500"> ({p.type})</span>
              <span className="text-gray-300">: {p.description}</span>
            </div>
          ))}
        </div>
      </div>
    )}
    {data.returns && (
      <div>
        <h4 className="font-semibold text-blue-400 mb-1">Returns</h4>
        <p className="text-sm text-gray-300">{data.returns}</p>
      </div>
    )}
    {data.examples.length > 0 && (
      <div>
        <h4 className="font-semibold text-blue-400 mb-1">Examples</h4>
        {data.examples.map((ex, i) => (
          <pre key={i} className="text-xs bg-gray-900 p-2 rounded mb-1">{ex}</pre>
        ))}
      </div>
    )}
    {data.fullDocstring && (
      <div>
        <h4 className="font-semibold text-blue-400 mb-1">Docstring</h4>
        <pre className="text-xs bg-gray-900 p-2 rounded overflow-x-auto">{data.fullDocstring}</pre>
        <button
          onClick={() => onApply(data.fullDocstring + '\n' + code)}
          className="mt-2 px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm"
        >
          Prepend to Code
        </button>
      </div>
    )}
  </div>
);

const CodeResult: React.FC<{ 
  title: string; 
  code: string; 
  onApply: (code: string) => void;
  applyLabel?: string;
}> = ({ title, code, onApply, applyLabel = 'Apply to Editor' }) => (
  <div className="space-y-3 animate-fade-in-up">
    <div className="flex justify-between items-center">
      <h4 className="font-bold text-green-400 flex items-center gap-2">
        <span>✨</span> {title}
      </h4>
      <button
        onClick={() => onApply(code)}
        className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-lg text-sm font-semibold transition-all shadow-lg shadow-green-500/30"
      >
        {applyLabel}
      </button>
    </div>
    <pre className="text-xs bg-[#0a0a0f] p-4 rounded-xl overflow-x-auto max-h-72 border border-white/10 font-mono">{code}</pre>
  </div>
);

const ReviewResult: React.FC<{ data: string }> = ({ data }) => (
  <div className="animate-fade-in-up">
    <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20">
      <h4 className="font-bold text-blue-400 mb-3 flex items-center gap-2">
        <span>📋</span> Code Review
      </h4>
      <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">{data}</div>
    </div>
  </div>
);

const RenameResult: React.FC<{ data: { original: string; suggested: string; reason: string }[] }> = ({ data }) => (
  <div className="space-y-3 animate-fade-in-up">
    <h4 className="font-bold text-yellow-400 flex items-center gap-2">
      <span>✏️</span> Rename Suggestions ({data.length})
    </h4>
    {data.length === 0 ? (
      <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 flex items-center gap-2">
        <span>✅</span> All variable names look good!
      </div>
    ) : (
      data.map((item, i) => (
        <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-3 text-sm">
            <code className="px-2 py-1 rounded bg-red-500/20 text-red-400 line-through font-mono">{item.original}</code>
            <span className="text-gray-500">→</span>
            <code className="px-2 py-1 rounded bg-green-500/20 text-green-400 font-mono">{item.suggested}</code>
          </div>
          <p className="text-xs text-gray-400 mt-2">{item.reason}</p>
        </div>
      ))
    )}
  </div>
);

export default AIFeaturesPanel;
