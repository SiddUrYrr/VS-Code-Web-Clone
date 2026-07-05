import type { FileNode, GitCommit, Problem, Extension } from '@/types';

// ============================================
// Initial workspace demo files
// ============================================

export const initialFileSystem: FileNode = {
  name: 'my-project',
  path: '/',
  type: 'directory',
  collapsed: false,
  children: [
    {
      name: 'src',
      path: '/src',
      type: 'directory',
      collapsed: false,
      children: [
        {
          name: 'App.tsx',
          path: '/src/App.tsx',
          type: 'file',
          language: 'typescript',
          content: `import { useState } from 'react';
import './App.css';

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Welcome to my project</h1>
        <p>Count: {count}</p>
        <button onClick={() => setCount(c => c + 1)}>
          Increment
        </button>
      </header>
    </div>
  );
}

export default App;`,
        },
        {
          name: 'main.tsx',
          path: '/src/main.tsx',
          type: 'file',
          language: 'typescript',
          content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);`,
        },
        {
          name: 'index.css',
          path: '/src/index.css',
          type: 'file',
          language: 'css',
          content: `:root {
  font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;
  line-height: 1.5;
  font-weight: 400;
  color-scheme: light dark;
}

body {
  margin: 0;
  display: flex;
  place-items: center;
  min-width: 320px;
  min-height: 100vh;
}

#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}`,
        },
        {
          name: 'utils.ts',
          path: '/src/utils.ts',
          type: 'file',
          language: 'typescript',
          content: `export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export const API_BASE = 'https://api.example.com/v1';`,
        },
        {
          name: 'components',
          path: '/src/components',
          type: 'directory',
          collapsed: true,
          children: [
            {
              name: 'Button.tsx',
              path: '/src/components/Button.tsx',
              type: 'file',
              language: 'typescript',
              content: `import React from 'react';

interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export const Button: React.FC<ButtonProps> = ({ label, onClick, variant = 'primary' }) => {
  return (
    <button className={\`btn btn-\${variant}\`} onClick={onClick}>
      {label}
    </button>
  );
};`,
            },
          ],
        },
      ],
    },
    {
      name: 'package.json',
      path: '/package.json',
      type: 'file',
      language: 'json',
      content: `{
  "name": "my-project",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "lint": "eslint . --ext ts,tsx"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.2.2",
    "vite": "^5.0.8",
    "vitest": "^1.1.0",
    "eslint": "^8.56.0"
  }
}`,
    },
    {
      name: 'tsconfig.json',
      path: '/tsconfig.json',
      type: 'file',
      language: 'json',
      content: `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}`,
    },
    {
      name: 'README.md',
      path: '/README.md',
      type: 'file',
      language: 'markdown',
      content: `# My Project

A modern React application built with Vite and TypeScript.

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

## Scripts

- \`npm run dev\` - Start development server
- \`npm run build\` - Build for production
- \`npm run test\` - Run tests
- \`npm run lint\` - Run ESLint

## Features

- React 18 with TypeScript
- Vite for fast development
- ESLint for code quality
- Vitest for testing
`,
    },
    {
      name: '.gitignore',
      path: '/.gitignore',
      type: 'file',
      language: 'ignore',
      content: `node_modules
dist
dist-ssr
*.local
.env
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store`,
    },
    {
      name: 'vite.config.ts',
      path: '/vite.config.ts',
      type: 'file',
      language: 'typescript',
      content: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
});`,
    },
    {
      name: 'index.html',
      path: '/index.html',
      type: 'file',
      language: 'html',
      content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Project</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`,
    },
  ],
};

// ============================================
// Git data
// ============================================

export const initialCommits: GitCommit[] = [
  {
    hash: 'a1b2c3d',
    message: 'Initial commit',
    author: 'SiddUrYrr',
    date: '2025-01-15',
    branch: 'main',
  },
  {
    hash: 'e4f5g6h',
    message: 'Add React components',
    author: 'SiddUrYrr',
    date: '2025-01-16',
    branch: 'main',
  },
  {
    hash: 'i7j8k9l',
    message: 'Configure TypeScript',
    author: 'SiddUrYrr',
    date: '2025-01-17',
    branch: 'main',
  },
  {
    hash: 'm0n1o2p',
    message: 'Add styling',
    author: 'SiddUrYrr',
    date: '2025-01-18',
    branch: 'main',
  },
];

export const initialBranches = ['main', 'develop', 'feature/user-auth'];

// ============================================
// Problems (mock warnings)
// ============================================

export const initialProblems: Problem[] = [
  {
    file: 'src/App.tsx',
    line: 6,
    column: 10,
    severity: 'warning',
    message: "Unused variable 'count'",
    code: 'no-unused-vars',
  },
  {
    file: 'src/utils.ts',
    line: 8,
    column: 14,
    severity: 'warning',
    message: "Missing return type annotation",
    code: 'explicit-function-return-type',
  },
];

// ============================================
// Extensions (30 total, 5 functional)
// ============================================

export const initialExtensions: Extension[] = [
  {
    id: 'esbenp.prettier-vscode',
    name: 'Prettier - Code formatter',
    publisher: 'Prettier',
    description: 'Code formatter using prettier',
    icon: 'sparkles',
    rating: 4.8,
    downloads: '46.2M',
    functional: true,
    installed: true,
    installing: false,
    categories: ['Formatters'],
  },
  {
    id: 'dbaeumer.vscode-eslint',
    name: 'ESLint',
    publisher: 'Microsoft',
    description: 'Integrates ESLint JavaScript',
    icon: 'shield',
    rating: 4.5,
    downloads: '38.1M',
    functional: true,
    installed: true,
    installing: false,
    categories: ['Linters'],
  },
  {
    id: 'eamodio.gitlens',
    name: 'GitLens',
    publisher: 'GitKraken',
    description: 'Supercharge Git within VS Code',
    icon: 'git-branch',
    rating: 4.9,
    downloads: '34.5M',
    functional: true,
    installed: true,
    installing: false,
    categories: ['SCM Providers'],
  },
  {
    id: 'ritwickdey.liveserver',
    name: 'Live Server',
    publisher: 'Ritwick Dey',
    description: 'Launch a local dev server with live reload',
    icon: 'globe',
    rating: 4.4,
    downloads: '45.3M',
    functional: true,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'humao.rest-client',
    name: 'REST Client',
    publisher: 'Huachao Mao',
    description: 'REST Client for Visual Studio Code',
    icon: 'send',
    rating: 4.7,
    downloads: '2.8M',
    functional: true,
    installed: false,
    installing: false,
    categories: ['Debuggers'],
  },
  // Mock extensions (25 more)
  {
    id: 'ms-python.python',
    name: 'Python',
    publisher: 'Microsoft',
    description: 'Python language support with IntelliSense',
    icon: 'code',
    rating: 4.6,
    downloads: '102M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Programming Languages'],
  },
  {
    id: 'dsznajder.es7-react-js-snippets',
    name: 'ES7+ React/Redux/React-Native snippets',
    publisher: 'dsznajder',
    description: 'Extensions for React, React-Native and Redux',
    icon: 'zap',
    rating: 4.8,
    downloads: '12.1M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Snippets'],
  },
  {
    id: 'formulahendry.auto-rename-tag',
    name: 'Auto Rename Tag',
    publisher: 'Jun Han',
    description: 'Auto rename paired HTML/XML tag',
    icon: 'tags',
    rating: 4.2,
    downloads: '14.3M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'coenraads.bracket-pair-colorizer',
    name: 'Bracket Pair Colorizer',
    publisher: 'Coenraads',
    description: 'A customizable extension for colorizing matching brackets',
    icon: 'palette',
    rating: 4.6,
    downloads: '10.2M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'oderwat.indent-rainbow',
    name: 'indent-rainbow',
    publisher: 'oderwat',
    description: 'Makes indentation easier to read',
    icon: 'rainbow',
    rating: 4.6,
    downloads: '8.5M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'christian-kohler.path-intellisense',
    name: 'Path Intellisense',
    publisher: 'Christian Kohler',
    description: 'Visual Studio Code plugin that autocompletes filenames',
    icon: 'file-path',
    rating: 4.5,
    downloads: '15.7M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'visualstudioexptteam.vscodeintellicode',
    name: 'IntelliCode',
    publisher: 'Microsoft',
    description: 'AI-assisted development',
    icon: 'brain',
    rating: 4.3,
    downloads: '22.1M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Machine Learning'],
  },
  {
    id: 'github.copilot',
    name: 'GitHub Copilot',
    publisher: 'GitHub',
    description: 'Your AI pair programmer',
    icon: 'copilot',
    rating: 4.5,
    downloads: '8.2M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Machine Learning'],
  },
  {
    id: 'ms-azuretools.vscode-docker',
    name: 'Docker',
    publisher: 'Microsoft',
    description: 'Makes it easy to create, manage, and debug containers',
    icon: 'container',
    rating: 4.6,
    downloads: '28.4M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Debuggers'],
  },
  {
    id: 'vscodevim.vim',
    name: 'Vim',
    publisher: 'vscodevim',
    description: 'Vim emulation for Visual Studio Code',
    icon: 'keyboard',
    rating: 4.7,
    downloads: '4.1M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Keymaps'],
  },
  {
    id: 'ms-toolsai.jupyter',
    name: 'Jupyter',
    publisher: 'Microsoft',
    description: 'Jupyter notebook support',
    icon: 'book-open',
    rating: 4.5,
    downloads: '62.3M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Notebooks'],
  },
  {
    id: 'mtxr.sqltools',
    name: 'SQLTools',
    publisher: 'Matheus Teixeira',
    description: 'Database management done right',
    icon: 'database',
    rating: 4.4,
    downloads: '1.8M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Database'],
  },
  {
    id: 'rangav.vscode-thunder-client',
    name: 'Thunder Client',
    publisher: 'Ranga Vadhineni',
    description: 'Lightweight REST API Client for VS Code',
    icon: 'cloud-lightning',
    rating: 4.6,
    downloads: '3.2M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Testing'],
  },
  {
    id: 'wayou.vscode-todo-highlight',
    name: 'TODO Highlight',
    publisher: 'Wayou Liu',
    description: 'Highlight TODO, FIXME and other annotations',
    icon: 'check-circle',
    rating: 4.2,
    downloads: '3.8M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'aaron-bond.better-comments',
    name: 'Better Comments',
    publisher: 'Aaron Bond',
    description: 'Improve your code commenting',
    icon: 'message-square',
    rating: 4.5,
    downloads: '7.1M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'pkief.material-icon-theme',
    name: 'Material Icon Theme',
    publisher: 'Philipp Kief',
    description: 'Material Design Icons for Visual Studio Code',
    icon: 'image',
    rating: 4.9,
    downloads: '32.5M',
    functional: false,
    installed: true,
    installing: false,
    categories: ['Themes'],
  },
  {
    id: 'akamud.vscode-theme-onedark',
    name: 'Atom One Dark Theme',
    publisher: 'Mahmoud Ali',
    description: 'One Dark Theme based on Atom',
    icon: 'moon',
    rating: 4.5,
    downloads: '5.6M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Themes'],
  },
  {
    id: 'dracula-theme.theme-dracula',
    name: 'Dracula Official',
    publisher: 'Dracula Theme',
    description: 'Official Dracula Theme. A dark theme for many editors',
    icon: 'droplet',
    rating: 4.8,
    downloads: '5.9M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Themes'],
  },
  {
    id: 'sdras.night-owl',
    name: 'Night Owl',
    publisher: 'Sarah Drasner',
    description: 'A VS Code theme for the night owls',
    icon: 'eye',
    rating: 4.7,
    downloads: '2.1M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Themes'],
  },
  {
    id: 'streetsidesoftware.code-spell-checker',
    name: 'Code Spell Checker',
    publisher: 'Street Side Software',
    description: 'Spelling checker for source code',
    icon: 'spell-check',
    rating: 4.3,
    downloads: '9.2M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Linters'],
  },
  {
    id: 'usernamehw.errorlens',
    name: 'Error Lens',
    publisher: 'Alexander',
    description: 'Improve highlighting of errors, warnings',
    icon: 'alert-triangle',
    rating: 4.8,
    downloads: '4.5M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'vincaslt.highlight-matching-tag',
    name: 'Highlight Matching Tag',
    publisher: 'vincaslt',
    description: 'Highlights matching closing or opening tag',
    icon: 'code-2',
    rating: 4.1,
    downloads: '3.3M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'wix.vscode-import-cost',
    name: 'Import Cost',
    publisher: 'Wix',
    description: 'Display import/require package sizes',
    icon: 'package',
    rating: 4.2,
    downloads: '3.1M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'christian-kohler.npm-intellisense',
    name: 'npm Intellisense',
    publisher: 'Christian Kohler',
    description: 'Autocompletes npm modules in import statements',
    icon: 'box',
    rating: 4.3,
    downloads: '6.7M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'chakrounanas.turbo-console-log',
    name: 'Turbo Console Log',
    publisher: 'Chakroun Anas',
    description: 'Automating the process of writing meaningful log messages',
    icon: 'terminal',
    rating: 4.5,
    downloads: '1.9M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Debuggers'],
  },
  {
    id: 'bradlc.vscode-tailwindcss',
    name: 'Tailwind CSS IntelliSense',
    publisher: 'Tailwind Labs',
    description: 'Intelligent Tailwind CSS tooling',
    icon: 'wind',
    rating: 4.8,
    downloads: '8.4M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Other'],
  },
  {
    id: 'astro-build.astro-vscode',
    name: 'Astro',
    publisher: 'Astro',
    description: 'Language support for Astro',
    icon: 'rocket',
    rating: 4.6,
    downloads: '892K',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Programming Languages'],
  },
  {
    id: 'svelte.svelte-vscode',
    name: 'Svelte for VS Code',
    publisher: 'Svelte',
    description: 'Svelte language support',
    icon: 'layers',
    rating: 4.5,
    downloads: '1.7M',
    functional: false,
    installed: false,
    installing: false,
    categories: ['Programming Languages'],
  },
];

// Output channel logs
export const initialOutputLogs: Record<string, string[]> = {
  Vite: [
    '[vite] connected.',
    '[vite] server ready in 312ms',
    '[vite] hmr update /src/App.tsx',
    '[vite] page reload src/index.css',
    '[vite] hmr update /src/main.tsx',
  ],
  TypeScript: [
    '[ts] Starting compilation in watch mode...',
    '[ts] Found 0 errors. Watching for file changes.',
  ],
  ESLint: [
    '[eslint] Linting complete: 2 warnings found',
    '[eslint] src/App.tsx(6,10): warning no-unused-vars',
    '[eslint] src/utils.ts(8,14): warning explicit-function-return-type',
  ],
  Git: [
    '[git] On branch main',
    '[git] Your branch is up to date with "origin/main".',
    '[git] Changes not staged for commit:',
    '[git] modified: src/App.tsx',
    '[git] modified: src/utils.ts',
  ],
};
