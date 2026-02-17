
import { Language } from './types';

export const ACCENT_COLORS = [
  { name: 'Blue', value: '#3b82f6', class: 'bg-blue-600', text: 'text-blue-400' },
  { name: 'Emerald', value: '#10b981', class: 'bg-emerald-600', text: 'text-emerald-400' },
  { name: 'Purple', value: '#a855f7', class: 'bg-purple-600', text: 'text-purple-400' },
  { name: 'Rose', value: '#f43f5e', class: 'bg-rose-600', text: 'text-rose-400' },
  { name: 'Amber', value: '#f59e0b', class: 'bg-amber-600', text: 'text-amber-400' },
];

export const LANGUAGE_METADATA: Record<Language, { name: string; icon: string; category: string; defaultCode: string }> = {
  [Language.PYTHON]: {
    name: 'Python',
    icon: '🐍',
    category: 'Programming',
    defaultCode: `def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("GenCode User"))`
  },
  [Language.JAVASCRIPT]: {
    name: 'JavaScript',
    icon: 'JS',
    category: 'Web',
    defaultCode: `console.log("Hello, JavaScript World!");`
  },
  [Language.TYPESCRIPT]: {
    name: 'TypeScript',
    icon: 'TS',
    category: 'Web',
    defaultCode: `const greet = (name: string): string => \`Hello, \${name}\`;\nconsole.log(greet("TypeScript"));`
  },
  [Language.CPP]: {
    name: 'C++',
    icon: 'C++',
    category: 'Programming',
    defaultCode: `#include <iostream>\n\nint main() {\n    std::cout << "Hello from C++!" << std::endl;\n    return 0;\n}`
  },
  [Language.C]: {
    name: 'C',
    icon: 'C',
    category: 'Programming',
    defaultCode: `#include <stdio.h>\n\nint main() {\n    printf("Hello from C!\\n");\n    return 0;\n}`
  },
  [Language.JAVA]: {
    name: 'Java',
    icon: '☕',
    category: 'Programming',
    defaultCode: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from Java!");\n    }\n}`
  },
  [Language.GO]: {
    name: 'Go',
    icon: '🐹',
    category: 'Programming',
    defaultCode: `package main\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, Go!")\n}`
  },
  [Language.RUST]: {
    name: 'Rust',
    icon: '🦀',
    category: 'Programming',
    defaultCode: `fn main() {\n    println!("Hello, Rust!");\n}`
  },
  [Language.PHP]: {
    name: 'PHP',
    icon: '🐘',
    category: 'Web',
    defaultCode: `<?php\necho "Hello from PHP!";\n?>`
  },
  [Language.HTML]: {
    name: 'HTML/CSS',
    icon: '🌐',
    category: 'Web',
    defaultCode: `<!DOCTYPE html>\n<html>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>`
  },
  [Language.MYSQL]: {
    name: 'MySQL',
    icon: '🐬',
    category: 'Databases',
    defaultCode: `CREATE TABLE users (id INT, name VARCHAR(255));\nINSERT INTO users VALUES (1, 'Alice');\nSELECT * FROM users;`
  },
  [Language.POSTGRESQL]: {
    name: 'PostgreSQL',
    icon: '🐘',
    category: 'Databases',
    defaultCode: `SELECT version();`
  },
  [Language.MONGODB]: {
    name: 'MongoDB',
    icon: '🍃',
    category: 'Databases',
    defaultCode: `db.collection.find({});`
  },
  [Language.SQLITE]: {
    name: 'SQLite',
    icon: '🪶',
    category: 'Databases',
    defaultCode: `SELECT 'Hello SQLite';`
  },
  [Language.REDIS]: {
    name: 'Redis',
    icon: '📦',
    category: 'Databases',
    defaultCode: `SET key "value"\nGET key`
  },
  [Language.ORACLE]: {
    name: 'Oracle',
    icon: '⭕',
    category: 'Databases',
    defaultCode: `SELECT * FROM dual;`
  }
};

// Export a list of languages for dropdown/selection
export const LANGUAGES = Object.entries(LANGUAGE_METADATA).map(([id, meta]) => ({
  id: id as Language,
  name: meta.name,
  icon: meta.icon,
  category: meta.category
}));

// Re-export Language enum for convenience
export { Language };
