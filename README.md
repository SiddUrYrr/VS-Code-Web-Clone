# 🖥️ VS Code Web Clone

A **pixel-perfect**, fully functional **Visual Studio Code clone** built entirely for the web using **React**, **TypeScript**, and **Monaco Editor**. This project replicates the core VS Code experience in the browser — including a file explorer, multi-tab code editor, integrated terminal, Git source control, extensions marketplace, AI assistant panel, and much more.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Monaco Editor](https://img.shields.io/badge/Monaco_Editor-✓-007ACC)

---

## ✨ Features

### 🗂️ File Explorer
- Full file tree with folder expand/collapse
- Create, rename, and delete files and folders
- File type icons with language-specific colors
- Open editors section for quick navigation

### 📝 Multi-Tab Code Editor (Monaco)
- Powered by **Monaco Editor** — the same editor engine as VS Code
- Syntax highlighting for 20+ languages (TypeScript, JavaScript, Python, Go, Rust, etc.)
- IntelliSense, bracket pair colorization, code folding, minimap
- Dirty file indicators and save functionality (Ctrl+S)
- Format on paste/type support

### 🎨 5 Built-in Themes
- **Dark+** (default) — the classic VS Code dark theme
- **Light+** — clean light theme
- **Monokai** — vibrant Monokai color scheme
- **Solarized Dark** — easy-on-the-eyes solarized palette
- **GitHub** — GitHub's signature light theme

### 💻 Integrated Terminal
- Simulated bash terminal with working commands:
  - `ls`, `cd`, `pwd`, `cat`, `echo`, `clear`
  - `git status`, `git log`, `git branch`
  - `npm run dev`, `npm install`
- Multiple terminal tabs with add/remove support
- Command history with arrow key navigation
- **Claude Code REPL** — simulated AI coding assistant with streaming responses and tool call visualization

### 🔀 Git Source Control
- Branch selector with multiple branches (`main`, `develop`, `feature/user-auth`)
- Stage/unstage changes workflow
- Commit with message input
- Commit history timeline
- Git change indicators (Modified, Added, Deleted, Untracked)

### 🧩 Extensions Marketplace
- Browse 30+ extensions with ratings, download counts, and categories
- Install/uninstall extensions with loading animations
- 5 functional extensions (Prettier, ESLint, GitLens, Live Server, REST Client)
- Search and filter by name or category

### 🤖 AI Assistant Panel
- Chat-style interface with streaming text responses
- Context-aware — uses the currently open file
- Simulated AI code analysis and recommendations

### 🔍 Search Across Files
- Regex and case-sensitive search options
- Search and replace functionality
- Results grouped by file

### 🐛 Run & Debug Panel
- Debug configuration management
- Variable watches
- Call stack visualization
- Breakpoint management

### ⌨️ Command Palette
- `Ctrl+Shift+P` to open
- Fuzzy search across all commands
- Keyboard shortcuts displayed
- Grouped by category

### 📊 Bottom Panel
- **Terminal** — Full integrated terminal
- **Problems** — Lint warnings and errors table
- **Output** — Multi-channel output logs (Vite, TypeScript, ESLint, Git)
- **Debug Console** — Live JavaScript expression evaluator

### 🔧 Additional Features
- **Status Bar** — Branch, problems count, cursor position, encoding, language selector
- **Activity Bar** — Quick sidebar navigation with badge notifications
- **Responsive Layout** — Resizable sidebar and panels
- **Keyboard Shortcuts** — Ctrl+S, Ctrl+P, Ctrl+B, Ctrl+J, Ctrl+N, and more
- **Context Menus** — Right-click context menus throughout
- **Toast Notifications** — Non-intrusive feedback messages
- **IndexedDB Persistence** — Your files, settings, and state persist across sessions

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| [React 19](https://react.dev/) | UI framework |
| [TypeScript 5.9](https://www.typescriptlang.org/) | Type safety |
| [Vite 7](https://vite.dev/) | Build tool & dev server |
| [Monaco Editor](https://microsoft.github.io/monaco-editor/) | Code editor engine |
| [Zustand](https://zustand.docs.pmnd.rs/) | State management |
| [Tailwind CSS 3](https://tailwindcss.com/) | Utility-first styling |
| [Lucide React](https://lucide.dev/) | Icon library |
| [IndexedDB (idb)](https://github.com/nicholasg/idb) | Client-side persistence |
| [React Router](https://reactrouter.com/) | Routing |

---

## 📁 Project Structure

```
├── index.html                 # Entry point
├── package.json               # Dependencies & scripts
├── vite.config.ts             # Vite configuration
├── tailwind.config.js         # Tailwind CSS configuration
├── tsconfig.json              # TypeScript configuration
└── src/
    ├── App.tsx                # Root component — assembles the full IDE layout
    ├── App.css                # App-specific styles
    ├── index.css              # Global styles, themes, CSS variables
    ├── main.tsx               # React entry point
    ├── components/
    │   ├── TitleBar.tsx       # Window title bar + menu bar
    │   ├── ActivityBar.tsx    # Left-side icon navigation
    │   ├── Sidebar.tsx        # Sidebar container
    │   ├── EditorArea.tsx     # Tab bar + Monaco editor
    │   ├── BottomPanel.tsx    # Terminal, problems, output, debug console
    │   ├── StatusBar.tsx      # Bottom status bar
    │   ├── CommandPalette.tsx # Ctrl+Shift+P command search
    │   ├── AIPanel.tsx        # AI assistant chat panel
    │   ├── ContextMenu.tsx    # Right-click context menu
    │   ├── sidebar/           # Explorer, Search, SCM, Debug, Extensions views
    │   └── terminal/          # Terminal component with Claude REPL
    ├── store/
    │   └── index.ts           # Zustand global state store
    ├── hooks/                 # Custom React hooks
    │   ├── useKeyboard.ts     # Global keyboard shortcuts
    │   ├── useContextMenu.ts  # Context menu logic
    │   └── useIndexedDB.ts    # IndexedDB persistence
    ├── types/
    │   └── index.ts           # TypeScript type definitions
    ├── utils/
    │   └── demoData.ts        # Initial file system, git history, extensions
    └── lib/
        └── utils.ts           # Utility functions (cn)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20+ 
- **npm** 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/SiddUrYrr/vscode-web-clone.git

# Navigate to the project
cd vscode-web-clone

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Build for Production

```bash
npm run build
npm run preview
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + Shift + P` | Command Palette |
| `Ctrl + P` | Quick Open File |
| `Ctrl + S` | Save File |
| `Ctrl + N` | New File |
| `Ctrl + B` | Toggle Sidebar |
| `Ctrl + J` | Toggle Bottom Panel |
| `` Ctrl + ` `` | Toggle Terminal |
| `Ctrl + Shift + A` | Toggle AI Panel |
| `F5` | Start Debugging |

---

## 📸 Screenshots

> Run `npm run dev` and open http://localhost:3000 to see the app in action!

---

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [Visual Studio Code](https://code.visualstudio.com/) — for the design inspiration
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) — for the incredible editor engine
- [Lucide Icons](https://lucide.dev/) — for the beautiful icon set
- [shadcn/ui](https://ui.shadcn.com/) — for the UI component primitives

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/SiddUrYrr">SiddUrYrr</a>
</p>
