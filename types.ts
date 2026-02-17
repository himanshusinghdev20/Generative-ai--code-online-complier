
export enum Language {
  PYTHON = 'python',
  JAVASCRIPT = 'javascript',
  CPP = 'cpp',
  C = 'c',
  JAVA = 'java',
  HTML = 'html',
  MYSQL = 'mysql',
  POSTGRESQL = 'postgresql',
  MONGODB = 'mongodb',
  SQLITE = 'sqlite',
  REDIS = 'redis',
  ORACLE = 'oracle',
  GO = 'go',
  RUST = 'rust',
  TYPESCRIPT = 'typescript',
  PHP = 'php'
}

export type View = 'home' | 'editor';
export type ThemeMode = 'dark' | 'light';

export interface ThemeSettings {
  mode: ThemeMode;
  accent: string;
}

export interface CodeError {
  line: number;
  message: string;
  severity: 'error' | 'warning';
}

export interface ProjectFile {
  id: string;
  name: string;
  language: Language;
  content: string;
  isOpen: boolean;
  errors?: CodeError[];
}

export interface Collaborator {
  id: string;
  name: string;
  color: string;
  cursor: { line: number; ch: number };
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export interface DebugState {
  currentLine: number;
  variables: Record<string, any>;
  callStack: string[];
  output: string;
  status: 'paused' | 'running' | 'terminated';
}

export interface Snippet {
  id: string;
  title: string;
  code: string;
  language: Language;
}
