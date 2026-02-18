
import { GoogleGenAI, Type } from "@google/genai";
import Groq from "groq-sdk";
import { Language, ExecutionResult, DebugState, CodeError } from "../types";

// Helper to check for quota errors
const isQuotaError = (error: any): boolean => {
  const errorStr = String(error);
  return errorStr.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED') || errorStr.includes('quota');
};

const getQuotaErrorMessage = (): string => {
  return '⚠️ API quota exceeded. Please wait a moment or get a new API key from https://aistudio.google.com/apikey';
};

// Helper to get user-friendly error message
const getErrorMessage = (error: any): string => {
  const errorStr = String(error);
  console.error('API Error:', errorStr);
  
  if (isQuotaError(error)) {
    return getQuotaErrorMessage();
  }
  if (errorStr.includes('API_KEY_INVALID') || errorStr.includes('invalid')) {
    return '⚠️ Invalid API key. Please check your API keys in .env.local';
  }
  if (errorStr.includes('not found') || errorStr.includes('404')) {
    return '⚠️ Model not found. The AI model may be unavailable.';
  }
  return `Error: ${errorStr}`;
};

export interface CodeExplanation {
  summary: string;
  lineByLine: { line: number; explanation: string }[];
  complexity: string;
  suggestions: string[];
}

export interface CodeOptimization {
  optimizedCode: string;
  improvements: string[];
  performanceGain: string;
}

export interface TestCase {
  name: string;
  input: string;
  expectedOutput: string;
  code: string;
}

export interface SecurityIssue {
  line: number;
  vulnerability: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  fix: string;
}

export interface Documentation {
  description: string;
  parameters: { name: string; type: string; description: string }[];
  returns: string;
  examples: string[];
  fullDocstring: string;
}

export class GeminiService {
  private ai: GoogleGenAI | null = null;
  private groq: Groq | null = null;
  private useGroq: boolean = false;

  constructor() {
    const geminiKey = process.env.API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    
    if (groqKey && groqKey !== 'undefined') {
      console.log('✅ Using Groq API');
      this.groq = new Groq({ apiKey: groqKey, dangerouslyAllowBrowser: true });
      this.useGroq = true;
    } else if (geminiKey && geminiKey !== 'undefined') {
      console.log('✅ Using Gemini API');
      this.ai = new GoogleGenAI({ apiKey: geminiKey });
      this.useGroq = false;
    } else {
      console.error('❌ No API keys found!');
      throw new Error('API keys missing. Add GROQ_API_KEY or GEMINI_API_KEY to .env.local');
    }
  }

  private async callGroq(prompt: string): Promise<string> {
    if (!this.groq) throw new Error('Groq not initialized');
    const response = await this.groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
    });
    return response.choices[0]?.message?.content || '';
  }

  // ==================== EXISTING FEATURES ====================

  async scanErrors(code: string, language: string): Promise<CodeError[]> {
    try {
      if (this.useGroq) {
        const prompt = `Analyze this ${language} code for errors. Return ONLY a valid JSON array with this exact format: [{"line": 1, "message": "error description", "severity": "error"}]. No other text.\n\nCODE:\n${code}`;
        const result = await this.callGroq(prompt);
        try {
          const jsonMatch = result.match(/\[\s*\{[\s\S]*?\}\s*\]/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
          return [];
        } catch (e) {
          console.error('JSON parse error:', e);
          return [];
        }
      }
      const response = await this.ai!.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Perform a linting scan on this ${language} code. Identify logical errors, syntax errors, or major performance issues. Return a JSON list of line numbers and messages.\n\nCODE:\n${code}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                line: { type: Type.INTEGER },
                message: { type: Type.STRING },
                severity: { type: Type.STRING, enum: ["error", "warning"] }
              },
              required: ["line", "message", "severity"]
            }
          }
        }
      });
      return JSON.parse(response.text || '[]');
    } catch (error) {
      if (isQuotaError(error)) {
        return [{ line: 1, message: getQuotaErrorMessage(), severity: 'warning' as const }];
      }
      return [];
    }
  }

  async analyzeCode(code: string, language: string) {
    try {
      if (this.useGroq) {
        return await this.callGroq(`Expert ${language} code review:\n\n\`\`\`${language}\n${code}\n\`\`\``);
      }
      const response = await this.ai!.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Expert ${language} review:\n\n\`\`\`${language}\n${code}\n\`\`\``,
      });
      return response.text;
    } catch (error) {
      if (isQuotaError(error)) return getQuotaErrorMessage();
      return `Error: ${String(error)}`;
    }
  }

  async generateFromPrompt(prompt: string, language: string) {
    try {
      if (this.useGroq) {
        const result = await this.callGroq(`Create ${language} code for: "${prompt}". Output only code.`);
        const match = result.match(/```(?:\w+)?\n([\s\S]*?)```/);
        return match ? match[1] : result;
      }
      const response = await this.ai!.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Task: Create high-quality, production-ready ${language} code for: "${prompt}". Include comments. Output only the code block.`,
      });
      const text = response.text || '';
      const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
      return match ? match[1] : text;
    } catch (error) {
      if (isQuotaError(error)) return `// ${getQuotaErrorMessage()}`;
      return `// Error: ${String(error)}`;
    }
  }

  async fixBugs(code: string, language: string) {
    try {
      if (this.useGroq) {
        const result = await this.callGroq(`Fix bugs in this ${language} code. Output only fixed code.\n\n\`\`\`${language}\n${code}\n\`\`\``);
        const match = result.match(/```(?:\w+)?\n([\s\S]*?)```/);
        return match ? match[1] : result;
      }
      const response = await this.ai!.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Fix bugs in this ${language} code. Provide only the fully fixed code block.\n\n\`\`\`${language}\n${code}\n\`\`\``,
      });
      const text = response.text || '';
      const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
      return match ? match[1] : text;
    } catch (error) {
      if (isQuotaError(error)) return code;
      return code;
    }
  }

  async simulateExecution(code: string, language: Language): Promise<ExecutionResult> {
    try {
      if (this.useGroq) {
        const prompt = `Execute this ${language} code and simulate output. Return ONLY valid JSON: {"stdout": "output here", "stderr": "", "exitCode": 0}. No other text.\n\n\`\`\`${language}\n${code}\n\`\`\``;
        const result = await this.callGroq(prompt);
        try {
          const jsonMatch = result.match(/\{[\s\S]*?\}/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
          return { stdout: result, stderr: "", exitCode: 0 };
        } catch (e) {
          return { stdout: result, stderr: "", exitCode: 0 };
        }
      }
      const response = await this.ai!.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Execute this ${language} code. Output JSON {stdout, stderr, exitCode}.\n\n\`\`\`${language}\n${code}\n\`\`\``,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              stdout: { type: Type.STRING },
              stderr: { type: Type.STRING },
              exitCode: { type: Type.INTEGER }
            },
            required: ["stdout", "stderr", "exitCode"]
          }
        }
      });
      return JSON.parse(response.text || '{}') as ExecutionResult;
    } catch (error) {
      return { stdout: "", stderr: getErrorMessage(error), exitCode: 1 };
    }
  }

  async debugStep(code: string, language: Language, breakpoints: number[], currentState?: DebugState): Promise<DebugState> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Step-debug ${language} code. Breakpoints: ${breakpoints.join(', ')}.\nCode:\n${code}\nContext: ${JSON.stringify(currentState || {})}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              currentLine: { type: Type.INTEGER },
              variables: { type: Type.OBJECT },
              callStack: { type: Type.ARRAY, items: { type: Type.STRING } },
              output: { type: Type.STRING },
              status: { type: Type.STRING, enum: ["paused", "running", "terminated"] }
            },
            required: ["currentLine", "variables", "callStack", "output", "status"]
          }
        }
      });
      return JSON.parse(response.text || '{}') as DebugState;
    } catch (error) {
      if (isQuotaError(error)) {
        return { currentLine: 1, variables: {}, callStack: [], output: getQuotaErrorMessage(), status: 'terminated' };
      }
      return { currentLine: 1, variables: {}, callStack: [], output: `Error: ${String(error)}`, status: 'terminated' };
    }
  }

  async getChatResponse(messages: { role: string; content: string }[], currentCode: string, language: string) {
    try {
      if (this.useGroq && this.groq) {
        const systemMsg = `You are GenCode AI Assistant. Help with ${language} coding. Current code:\n${currentCode}`;
        const chatMessages = [
          { role: 'system' as const, content: systemMsg },
          ...messages.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content }))
        ];
        const response = await this.groq.chat.completions.create({
          messages: chatMessages,
          model: 'llama-3.3-70b-versatile',
          temperature: 0.7,
        });
        return response.choices[0]?.message?.content || 'No response';
      }
      if (!this.ai) throw new Error('No AI service available');
      const chat = this.ai.chats.create({
        model: 'gemini-2.0-flash',
        config: {
          systemInstruction: `You are GenCode AI Assistant. Coding in ${language}.\nCode:\n${currentCode}`,
        },
      });
      const response = await chat.sendMessage({ message: messages[messages.length - 1].content });
      return response.text;
    } catch (error) {
      if (isQuotaError(error)) return getQuotaErrorMessage();
      return `Error: ${String(error)}`;
    }
  }

  // ==================== NEW AI FEATURES ====================

  // 1. Explain Code - Line by line explanation
  async explainCode(code: string, language: string): Promise<CodeExplanation> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Explain this ${language} code in detail. Provide:
1. A brief summary of what the code does
2. Line-by-line explanation for important lines
3. Time/Space complexity analysis
4. Suggestions for improvement

CODE:
\`\`\`${language}
${code}
\`\`\`

Return JSON with format: {summary, lineByLine: [{line, explanation}], complexity, suggestions: []}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              lineByLine: { 
                type: Type.ARRAY, 
                items: {
                  type: Type.OBJECT,
                  properties: {
                    line: { type: Type.INTEGER },
                    explanation: { type: Type.STRING }
                  }
                }
              },
              complexity: { type: Type.STRING },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["summary", "lineByLine", "complexity", "suggestions"]
          }
        }
      });
      try {
        return JSON.parse(response.text || '{}') as CodeExplanation;
      } catch {
        return { summary: 'Failed to explain code', lineByLine: [], complexity: 'Unknown', suggestions: [] };
      }
    } catch (error) {
      if (isQuotaError(error)) {
        return { summary: getQuotaErrorMessage(), lineByLine: [], complexity: 'N/A', suggestions: [] };
      }
      return { summary: `Error: ${String(error)}`, lineByLine: [], complexity: 'Unknown', suggestions: [] };
    }
  }

  // 2. Optimize Code - Performance optimization
  async optimizeCode(code: string, language: string): Promise<CodeOptimization> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Optimize this ${language} code for better performance. Focus on:
- Time complexity improvements
- Memory efficiency
- Best practices
- Clean code principles

CODE:
\`\`\`${language}
${code}
\`\`\`

Return JSON: {optimizedCode, improvements: [], performanceGain}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              optimizedCode: { type: Type.STRING },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
              performanceGain: { type: Type.STRING }
            },
            required: ["optimizedCode", "improvements", "performanceGain"]
          }
        }
      });
      try {
        return JSON.parse(response.text || '{}') as CodeOptimization;
      } catch {
        return { optimizedCode: code, improvements: [], performanceGain: 'N/A' };
      }
    } catch (error) {
      if (isQuotaError(error)) {
        return { optimizedCode: code, improvements: [getQuotaErrorMessage()], performanceGain: 'N/A' };
      }
      return { optimizedCode: code, improvements: [`Error: ${String(error)}`], performanceGain: 'N/A' };
    }
  }

  // 3. Generate Test Cases
  async generateTests(code: string, language: string): Promise<TestCase[]> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Generate comprehensive test cases for this ${language} code. Include:
- Unit tests
- Edge cases
- Boundary conditions

CODE:
\`\`\`${language}
${code}
\`\`\`

Return JSON array: [{name, input, expectedOutput, code}]`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                input: { type: Type.STRING },
                expectedOutput: { type: Type.STRING },
                code: { type: Type.STRING }
              },
              required: ["name", "input", "expectedOutput", "code"]
            }
          }
        }
      });
      try {
        return JSON.parse(response.text || '[]') as TestCase[];
      } catch {
        return [];
      }
    } catch (error) {
      if (isQuotaError(error)) {
        return [{ name: 'Error', input: '', expectedOutput: '', code: `// ${getQuotaErrorMessage()}` }];
      }
      return [];
    }
  }

  // 4. Security Scanner
  async scanSecurity(code: string, language: string): Promise<SecurityIssue[]> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Perform a security vulnerability scan on this ${language} code. Check for:
- SQL Injection
- XSS vulnerabilities
- Buffer overflows
- Insecure data handling
- Authentication issues
- Hardcoded secrets

CODE:
\`\`\`${language}
${code}
\`\`\`

Return JSON array: [{line, vulnerability, severity, fix}]`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                line: { type: Type.INTEGER },
                vulnerability: { type: Type.STRING },
                severity: { type: Type.STRING, enum: ["critical", "high", "medium", "low"] },
                fix: { type: Type.STRING }
              },
              required: ["line", "vulnerability", "severity", "fix"]
            }
          }
        }
      });
      try {
        return JSON.parse(response.text || '[]') as SecurityIssue[];
      } catch {
        return [];
      }
    } catch (error) {
      if (isQuotaError(error)) {
        return [{ line: 1, vulnerability: getQuotaErrorMessage(), severity: 'low' as const, fix: 'Get a new API key' }];
      }
      return [];
    }
  }

  // 5. Generate Documentation
  async generateDocs(code: string, language: string): Promise<Documentation> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Generate comprehensive documentation for this ${language} code. Include:
- Description of what the code does
- Parameters with types and descriptions
- Return value description
- Usage examples
- A complete docstring/JSDoc comment

CODE:
\`\`\`${language}
${code}
\`\`\`

Return JSON: {description, parameters: [{name, type, description}], returns, examples: [], fullDocstring}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              parameters: { 
                type: Type.ARRAY, 
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    type: { type: Type.STRING },
                    description: { type: Type.STRING }
                  }
                }
              },
              returns: { type: Type.STRING },
              examples: { type: Type.ARRAY, items: { type: Type.STRING } },
              fullDocstring: { type: Type.STRING }
            },
            required: ["description", "parameters", "returns", "examples", "fullDocstring"]
          }
        }
      });
      try {
        return JSON.parse(response.text || '{}') as Documentation;
      } catch {
        return { description: '', parameters: [], returns: '', examples: [], fullDocstring: '' };
      }
    } catch (error) {
      if (isQuotaError(error)) {
        return { description: getQuotaErrorMessage(), parameters: [], returns: '', examples: [], fullDocstring: '' };
      }
      return { description: `Error: ${String(error)}`, parameters: [], returns: '', examples: [], fullDocstring: '' };
    }
  }

  // 6. Translate Code to Another Language
  async translateCode(code: string, fromLang: string, toLang: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Translate this ${fromLang} code to ${toLang}. Maintain the same functionality and logic. Use idiomatic ${toLang} patterns and best practices.

${fromLang} CODE:
\`\`\`${fromLang}
${code}
\`\`\`

Provide only the translated ${toLang} code block.`,
      });
      const text = response.text || '';
      const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
      return match ? match[1] : text;
    } catch (error) {
      if (isQuotaError(error)) return `// ${getQuotaErrorMessage()}`;
      return `// Error: ${String(error)}`;
    }
  }

  // 7. Refactor Code
  async refactorCode(code: string, language: string, refactorType: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Refactor this ${language} code using the "${refactorType}" pattern/principle. 

Refactoring types:
- "clean": Apply clean code principles
- "solid": Apply SOLID principles
- "dry": Remove code duplication
- "modular": Break into smaller functions/modules
- "readable": Improve readability with better naming and structure

CODE:
\`\`\`${language}
${code}
\`\`\`

Provide only the refactored code block.`,
      });
      const text = response.text || '';
      const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
      return match ? match[1] : text;
    } catch (error) {
      if (isQuotaError(error)) return `// ${getQuotaErrorMessage()}`;
      return `// Error: ${String(error)}`;
    }
  }

  // 8. Auto-Complete / Suggest Code
  async suggestCompletion(code: string, language: string, cursorPosition: number): Promise<string[]> {
    try {
      const beforeCursor = code.substring(0, cursorPosition);
      const afterCursor = code.substring(cursorPosition);
      
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Suggest code completions for this ${language} code at the cursor position marked with |CURSOR|.

CODE:
\`\`\`${language}
${beforeCursor}|CURSOR|${afterCursor}
\`\`\`

Return JSON array of 5 completion suggestions: ["suggestion1", "suggestion2", ...]`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        }
      });
      try {
        return JSON.parse(response.text || '[]') as string[];
      } catch {
        return [];
      }
    } catch (error) {
      if (isQuotaError(error)) return [getQuotaErrorMessage()];
      return [];
    }
  }

  // 9. Add Comments to Code
  async addComments(code: string, language: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Add comprehensive comments to this ${language} code. Include:
- Function/class documentation
- Inline comments explaining complex logic
- TODO comments for potential improvements

CODE:
\`\`\`${language}
${code}
\`\`\`

Provide only the commented code block.`,
      });
      const text = response.text || '';
      const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
      return match ? match[1] : text;
    } catch (error) {
      if (isQuotaError(error)) return `// ${getQuotaErrorMessage()}\n${code}`;
      return code;
    }
  }

  // 10. Generate Code from Natural Language
  async naturalLanguageToCode(description: string, language: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Convert this natural language description into ${language} code:

"${description}"

Requirements:
- Write clean, production-ready code
- Include error handling
- Add comments explaining the logic
- Follow ${language} best practices

Provide only the code block.`,
      });
      const text = response.text || '';
      const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
      return match ? match[1] : text;
    } catch (error) {
      if (isQuotaError(error)) return `// ${getQuotaErrorMessage()}`;
      return `// Error: ${String(error)}`;
    }
  }

  // 11. Code Review
  async reviewCode(code: string, language: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Perform a thorough code review of this ${language} code. Analyze:

1. **Code Quality**: Readability, naming conventions, structure
2. **Performance**: Time/space complexity, optimization opportunities
3. **Security**: Potential vulnerabilities
4. **Best Practices**: Design patterns, SOLID principles
5. **Bugs**: Potential issues or edge cases
6. **Documentation**: Comments and documentation quality

CODE:
\`\`\`${language}
${code}
\`\`\`

Provide a detailed markdown-formatted review with ratings (1-10) for each category.`,
      });
      return response.text || 'Unable to generate review';
    } catch (error) {
      if (isQuotaError(error)) return getQuotaErrorMessage();
      return `Error: ${String(error)}`;
    }
  }

  // 12. Smart Rename - Suggest better variable/function names
  async suggestRenames(code: string, language: string): Promise<{ original: string; suggested: string; reason: string }[]> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: `Analyze variable and function names in this ${language} code and suggest better, more descriptive names.

CODE:
\`\`\`${language}
${code}
\`\`\`

Return JSON array: [{original, suggested, reason}]`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                suggested: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ["original", "suggested", "reason"]
            }
          }
        }
      });
      try {
        return JSON.parse(response.text || '[]');
      } catch {
        return [];
      }
    } catch (error) {
      if (isQuotaError(error)) {
        return [{ original: 'N/A', suggested: 'N/A', reason: getQuotaErrorMessage() }];
      }
      return [];
    }
  }
}

export const gemini = new GeminiService();
