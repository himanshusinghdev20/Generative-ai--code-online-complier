
import { GoogleGenAI, Type } from "@google/genai";
import { Language, ExecutionResult, DebugState, CodeError } from "../types";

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
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  // ==================== EXISTING FEATURES ====================

  async scanErrors(code: string, language: string): Promise<CodeError[]> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
    try {
      return JSON.parse(response.text || '[]');
    } catch {
      return [];
    }
  }

  async analyzeCode(code: string, language: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Expert ${language} review:\n\n\`\`\`${language}\n${code}\n\`\`\``,
    });
    return response.text;
  }

  async generateFromPrompt(prompt: string, language: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Task: Create high-quality, production-ready ${language} code for: "${prompt}". Include comments. Output only the code block.`,
    });
    const text = response.text || '';
    const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
    return match ? match[1] : text;
  }

  async fixBugs(code: string, language: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Fix bugs in this ${language} code. Provide only the fully fixed code block.\n\n\`\`\`${language}\n${code}\n\`\`\``,
    });
    const text = response.text || '';
    const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
    return match ? match[1] : text;
  }

  async simulateExecution(code: string, language: Language): Promise<ExecutionResult> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
    try {
      return JSON.parse(response.text || '{}') as ExecutionResult;
    } catch {
      return { stdout: "Execution failed.", stderr: "Parse error", exitCode: 1 };
    }
  }

  async debugStep(code: string, language: Language, breakpoints: number[], currentState?: DebugState): Promise<DebugState> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }

  async getChatResponse(messages: { role: string; content: string }[], currentCode: string, language: string) {
    const chat = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are GenCode AI Assistant. Coding in ${language}.\nCode:\n${currentCode}`,
      },
    });
    const response = await chat.sendMessage({ message: messages[messages.length - 1].content });
    return response.text;
  }

  // ==================== NEW AI FEATURES ====================

  // 1. Explain Code - Line by line explanation
  async explainCode(code: string, language: string): Promise<CodeExplanation> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }

  // 2. Optimize Code - Performance optimization
  async optimizeCode(code: string, language: string): Promise<CodeOptimization> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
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
  }

  // 3. Generate Test Cases
  async generateTests(code: string, language: string): Promise<TestCase[]> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }

  // 4. Security Scanner
  async scanSecurity(code: string, language: string): Promise<SecurityIssue[]> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }

  // 5. Generate Documentation
  async generateDocs(code: string, language: string): Promise<Documentation> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }

  // 6. Translate Code to Another Language
  async translateCode(code: string, fromLang: string, toLang: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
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
  }

  // 7. Refactor Code
  async refactorCode(code: string, language: string, refactorType: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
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
  }

  // 8. Auto-Complete / Suggest Code
  async suggestCompletion(code: string, language: string, cursorPosition: number): Promise<string[]> {
    const beforeCursor = code.substring(0, cursorPosition);
    const afterCursor = code.substring(cursorPosition);
    
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }

  // 9. Add Comments to Code
  async addComments(code: string, language: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }

  // 10. Generate Code from Natural Language
  async naturalLanguageToCode(description: string, language: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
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
  }

  // 11. Code Review
  async reviewCode(code: string, language: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }

  // 12. Smart Rename - Suggest better variable/function names
  async suggestRenames(code: string, language: string): Promise<{ original: string; suggested: string; reason: string }[]> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
  }
}

export const gemini = new GeminiService();
