import { create } from 'zustand';
import { toast } from 'sonner';
import JSZip from 'jszip';
import type {
  FileNode, Tab, Terminal, GitCommit, GitChange,
  Problem, Extension, SidebarView, PanelTab, Theme, ClaudeMessage,
} from '@/types';
import {
  initialFileSystem, initialCommits, initialBranches,
  initialProblems, initialExtensions, initialOutputLogs,
} from '@/utils/demoData';
import {
  saveFileSystem, saveEditorState, saveSettings,
  saveGitState, saveInstalledExtensions,
  loadFileSystem, loadEditorState,
  loadSettings, loadTerminalState, loadGitState,
  loadInstalledExtensions,
} from '@/hooks/useIndexedDB';

// ============================================
// VS Code Web Clone — Zustand Store
// ============================================

interface ContextMenuItem {
  label?: string;
  action?: () => void;
  separator?: boolean;
  disabled?: boolean;
}

interface AppState {
  // --- Theme ---
  theme: Theme;
  setTheme: (t: Theme) => void;

  // --- Layout ---
  sidebarVisible: boolean;
  sidebarView: SidebarView;
  sidebarWidth: number;
  panelVisible: boolean;
  activePanelTab: PanelTab;
  panelHeight: number;
  commandPaletteOpen: boolean;
  aiPanelOpen: boolean;
  aiPanelWidth: number;
  menuOpen: string | null;
  // --- Context Menu ---
  contextMenu: { x: number; y: number; items: ContextMenuItem[] } | null;
  showContextMenu: (x: number, y: number, items: ContextMenuItem[]) => void;
  closeContextMenu: () => void;

  // --- Settings ---
  editorSettings: { fontSize: number; wordWrap: 'on' | 'off'; tabSize: number; minimap: boolean };
  updateEditorSettings: (settings: Partial<{ fontSize: number; wordWrap: 'on' | 'off'; tabSize: number; minimap: boolean }>) => void;

  // --- Modals ---
  settingsModalOpen: boolean;
  shortcutsModalOpen: boolean;
  setSettingsModalOpen: (v: boolean) => void;
  setShortcutsModalOpen: (v: boolean) => void;

  toggleSidebar: () => void;
  setSidebarView: (v: SidebarView) => void;
  setSidebarWidth: (w: number) => void;
  togglePanel: () => void;
  setActivePanelTab: (t: PanelTab) => void;
  setPanelHeight: (h: number) => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleAIPanel: () => void;
  setMenuOpen: (m: string | null) => void;
  showToast: (msg: string) => void;
  hideToast: () => void;

  // --- Editor ---
  openTabs: Tab[];
  activeTabId: string | null;
  untitledCount: number;
  editorSplits: Array<{ id: string; activeTabId: string | null; tabs: string[] }>;
  activeSplitId: string;

  openFile: (path: string) => void;
  openNewFile: () => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  setTabDirty: (id: string, dirty: boolean) => void;
  saveActiveFile: () => void;
  saveAs: () => void;
  updateFileContent: (path: string, content: string) => void;
  setUntitledCount: (c: number) => void;

  splitEditor: (direction: 'right' | 'down') => void;
  closeSplit: (id: string) => void;
  setActiveSplit: (id: string) => void;
  moveTabToSplit: (tabId: string, targetSplitId: string) => void;
  exportWorkspace: () => Promise<void>;
  importWorkspace: (file: File) => Promise<void>;

  // --- File System ---
  fileSystem: FileNode;
  expandedPaths: Set<string>;

  setFileSystem: (fs: FileNode) => void;
  toggleExpanded: (path: string) => void;
  addFile: (path: string, name: string) => void;
  addFolder: (path: string, name: string) => void;
  renameNode: (path: string, newName: string) => void;
  deleteNode: (path: string) => void;
  findFile: (path: string) => FileNode | null;

  // --- Terminal ---
  terminals: Terminal[];
  activeTerminalId: string;
  terminalCounter: number;

  addTerminal: () => void;
  removeTerminal: (id: string) => void;
  setActiveTerminal: (id: string) => void;
  updateTerminal: (id: string, updates: Partial<Terminal>) => void;

  // --- Git ---
  gitCommits: GitCommit[];
  stagedChanges: GitChange[];
  unstagedChanges: GitChange[];
  currentBranch: string;
  branches: string[];

  setCurrentBranch: (b: string) => void;
  stageChange: (path: string) => void;
  unstageChange: (path: string) => void;
  commit: (message: string) => void;

  // --- Extensions ---
  extensions: Extension[];

  toggleExtension: (id: string) => void;
  setExtensionInstalling: (id: string, installing: boolean) => void;

  // --- Problems ---
  problems: Problem[];

  // --- Output ---
  outputChannel: string;
  outputLogs: Record<string, string[]>;
  setOutputChannel: (ch: string) => void;

  // --- AI Agent ---
  aiMessages: ClaudeMessage[];
  aiStreaming: boolean;
  aiStreamText: string;

  sendAIMessage: (content: string) => void;
  setAIStreaming: (v: boolean) => void;
  setAIStreamText: (t: string) => void;

  // --- Persistence init ---
  _initialized: boolean;
  initStore: () => Promise<void>;
}

// Flatten file tree to find a node
function findNode(root: FileNode, path: string): FileNode | null {
  if (root.path === path) return root;
  if (root.children) {
    for (const child of root.children) {
      const found = findNode(child, path);
      if (found) return found;
    }
  }
  return null;
}

// Get language from filename
function getLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript',
    py: 'python', go: 'go', rs: 'rust', java: 'java', cpp: 'cpp', c: 'c',
    h: 'cpp', html: 'html', htm: 'html', css: 'css', scss: 'scss',
    sass: 'sass', less: 'less', md: 'markdown', json: 'json', yaml: 'yaml',
    yml: 'yaml', sql: 'sql', sh: 'shell', bash: 'shell', dockerfile: 'dockerfile',
    vue: 'html', svelte: 'html', astro: 'html', php: 'php', rb: 'ruby',
  };
  return map[ext] || ext || 'plaintext';
}

export const useStore = create<AppState>((set, get) => ({
  // --- Theme ---
  theme: 'dark',
  setTheme: (t) => {
    set({ theme: t });
    const s = get();
    saveSettings({ theme: t, sidebarView: s.sidebarView, sidebarVisible: s.sidebarVisible });
  },

  // --- Layout ---
  sidebarVisible: true,
  sidebarView: 'explorer',
  sidebarWidth: 260,
  panelVisible: false,
  activePanelTab: 'terminal',
  panelHeight: 200,
  commandPaletteOpen: false,
  aiPanelOpen: false,
  aiPanelWidth: 300,
  menuOpen: null,

  // --- Context Menu ---
  contextMenu: null,
  showContextMenu: (x, y, items) => set({ contextMenu: { x, y, items } }),
  closeContextMenu: () => set({ contextMenu: null }),

  // --- Settings ---
  editorSettings: { fontSize: 14, wordWrap: 'off', tabSize: 2, minimap: true },
  updateEditorSettings: (updates) => {
    set(state => ({ editorSettings: { ...state.editorSettings, ...updates } }));
  },

  // --- Modals ---
  settingsModalOpen: false,
  shortcutsModalOpen: false,
  setSettingsModalOpen: (v) => set({ settingsModalOpen: v }),
  setShortcutsModalOpen: (v) => set({ shortcutsModalOpen: v }),

  toggleSidebar: () => {
    const v = !get().sidebarVisible;
    set({ sidebarVisible: v });
    saveSettings({ ...get(), sidebarVisible: v });
  },
  setSidebarView: (v) => {
    set({ sidebarView: v, sidebarVisible: true });
    saveSettings({ ...get(), sidebarView: v });
  },
  setSidebarWidth: (w) => set({ sidebarWidth: Math.max(170, Math.min(600, w)) }),
  togglePanel: () => set({ panelVisible: !get().panelVisible }),
  setActivePanelTab: (t) => set({ activePanelTab: t, panelVisible: true }),
  setPanelHeight: (h) => set({ panelHeight: Math.max(100, Math.min(window.innerHeight * 0.8, h)) }),
  openCommandPalette: () => set({ commandPaletteOpen: true }),
  closeCommandPalette: () => set({ commandPaletteOpen: false }),
  toggleAIPanel: () => set({ aiPanelOpen: !get().aiPanelOpen }),
  setMenuOpen: (m) => set({ menuOpen: m }),
  showToast: (msg) => toast(msg),
  hideToast: () => {},

  // --- Editor ---
  openTabs: [],
  activeTabId: null,
  untitledCount: 0,
  editorSplits: [{ id: 'split-1', activeTabId: null, tabs: [] }],
  activeSplitId: 'split-1',

  openFile: (path) => {
    const s = get();
    const node = findNode(s.fileSystem, path);
    if (!node || node.type !== 'file') return;
    const existing = s.openTabs.find(t => t.path === path);
    if (existing) {
      set({ activeTabId: existing.id });
      const split = s.editorSplits.find(sp => sp.id === s.activeSplitId);
      if (split && !split.tabs.includes(existing.id)) {
         get().moveTabToSplit(existing.id, s.activeSplitId);
      }
      return;
    }
    const id = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newTab: Tab = {
      id, path, name: node.name,
      isDirty: false, language: getLanguage(node.name),
    };
    const tabs = [...s.openTabs, newTab];
    const splits = s.editorSplits.map(sp => 
      sp.id === s.activeSplitId ? { ...sp, activeTabId: id, tabs: [...sp.tabs, id] } : sp
    );
    set({ openTabs: tabs, activeTabId: id, editorSplits: splits });
    saveEditorState({ openTabs: tabs, activeTabId: id, openFiles: tabs.map(t => t.path) });
  },

  openNewFile: () => {
    const s = get();
    const count = s.untitledCount + 1;
    const id = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const name = `untitled-${count}`;
    const newTab: Tab = {
      id, path: `/${name}`, name,
      isDirty: true, language: 'plaintext',
    };
    const tabs = [...s.openTabs, newTab];
    // Add to file system
    const fs = { ...s.fileSystem };
    if (!fs.children) fs.children = [];
    fs.children.push({ name, path: `/${name}`, type: 'file', content: '', language: 'plaintext' });

    const splits = s.editorSplits.map(sp => 
      sp.id === s.activeSplitId ? { ...sp, activeTabId: id, tabs: [...sp.tabs, id] } : sp
    );
    set({ openTabs: tabs, activeTabId: id, untitledCount: count, fileSystem: fs, editorSplits: splits });
    saveEditorState({ openTabs: tabs, activeTabId: id, openFiles: tabs.map(t => t.path) });
    saveFileSystem(fs);
  },

  closeTab: (id) => {
    const s = get();
    const tabs = s.openTabs.filter(t => t.id !== id);
    let newSplits = s.editorSplits.map(sp => {
      if (sp.tabs.includes(id)) {
        const remainingTabs = sp.tabs.filter(tid => tid !== id);
        const newActiveId = sp.activeTabId === id ? (remainingTabs.length > 0 ? remainingTabs[remainingTabs.length - 1] : null) : sp.activeTabId;
        return { ...sp, tabs: remainingTabs, activeTabId: newActiveId };
      }
      return sp;
    });
    if (newSplits.length > 1) {
      newSplits = newSplits.filter(sp => sp.tabs.length > 0 || sp.id === s.activeSplitId);
      if (newSplits.length === 0) newSplits = [{ id: 'split-1', activeTabId: null, tabs: [] }];
    }
    const activeId = s.activeTabId === id
      ? (tabs.length > 0 ? tabs[tabs.length - 1].id : null)
      : s.activeTabId;
    set({ openTabs: tabs, activeTabId: activeId, editorSplits: newSplits });
    saveEditorState({ openTabs: tabs, activeTabId: activeId, openFiles: tabs.map(t => t.path) });
  },

  setActiveTab: (id) => {
    const s = get();
    const split = s.editorSplits.find(sp => sp.tabs.includes(id));
    if (split) {
      const splits = s.editorSplits.map(sp => sp.id === split.id ? { ...sp, activeTabId: id } : sp);
      set({ activeTabId: id, activeSplitId: split.id, editorSplits: splits });
    } else {
      set({ activeTabId: id });
    }
  },

  setTabDirty: (id, dirty) => {
    const tabs = get().openTabs.map(t => t.id === id ? { ...t, isDirty: dirty } : t);
    set({ openTabs: tabs });
  },

  saveActiveFile: () => {
    const s = get();
    if (!s.activeTabId) return;
    const tab = s.openTabs.find(t => t.id === s.activeTabId);
    if (!tab) return;
    // Mark clean
    const tabs = s.openTabs.map(t => t.id === s.activeTabId ? { ...t, isDirty: false } : t);
    set({ openTabs: tabs });
    saveEditorState({ openTabs: tabs, activeTabId: s.activeTabId, openFiles: tabs.map(t => t.path) });
  },

  saveAs: () => {
    const s = get();
    if (!s.activeTabId) return;
    const name = prompt('Save as:', s.openTabs.find(t => t.id === s.activeTabId)?.name || '');
    if (!name) return;
    const tabs = s.openTabs.map(t => t.id === s.activeTabId ? { ...t, name, path: `/${name}` } : t);
    set({ openTabs: tabs });
  },

  updateFileContent: (path, content) => {
    const fs = { ...get().fileSystem };
    const node = findNode(fs, path);
    if (node) {
      node.content = content;
      node.isDirty = true;
      set({ fileSystem: fs });
      saveFileSystem(fs);
    }
  },

  setUntitledCount: (c) => set({ untitledCount: c }),

  splitEditor: (_direction) => {
    const s = get();
    const newSplitId = `split-${Date.now()}`;
    const activeTab = s.activeTabId;
    set({
      editorSplits: [...s.editorSplits, { id: newSplitId, activeTabId: activeTab, tabs: activeTab ? [activeTab] : [] }],
      activeSplitId: newSplitId
    });
  },
  closeSplit: (id) => {
    const s = get();
    if (s.editorSplits.length <= 1) return;
    const splits = s.editorSplits.filter(sp => sp.id !== id);
    const nextActive = splits[splits.length - 1].id;
    set({ editorSplits: splits, activeSplitId: nextActive });
  },
  setActiveSplit: (id) => set({ activeSplitId: id }),
  moveTabToSplit: (tabId, targetSplitId) => {
    const s = get();
    const newSplits = s.editorSplits.map(sp => {
      if (sp.tabs.includes(tabId) && sp.id !== targetSplitId) {
        const remaining = sp.tabs.filter(t => t !== tabId);
        return { ...sp, tabs: remaining, activeTabId: sp.activeTabId === tabId ? (remaining[0] || null) : sp.activeTabId };
      }
      if (sp.id === targetSplitId && !sp.tabs.includes(tabId)) {
        return { ...sp, tabs: [...sp.tabs, tabId], activeTabId: tabId };
      }
      return sp;
    });
    set({ editorSplits: newSplits, activeSplitId: targetSplitId, activeTabId: tabId });
  },

  exportWorkspace: async () => {
    const s = get();
    const zip = new JSZip();
    const addNodeToZip = (node: FileNode, currentZip: JSZip) => {
      if (node.type === 'file') {
        currentZip.file(node.name, node.content || '');
      } else if (node.type === 'directory' && node.children) {
        const folder = currentZip.folder(node.name);
        if (folder) {
          for (const child of node.children) {
            addNodeToZip(child, folder);
          }
        }
      }
    };
    if (s.fileSystem.children) {
      for (const child of s.fileSystem.children) {
        addNodeToZip(child, zip);
      }
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workspace.zip';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Workspace exported successfully');
  },

  importWorkspace: async (file: File) => {
    try {
      const zip = await JSZip.loadAsync(file);
      const fs: FileNode = { name: 'root', path: '/', type: 'directory', children: [], collapsed: false };
      
      const promises: Promise<void>[] = [];
      zip.forEach((relativePath, zipEntry) => {
        if (zipEntry.dir) return; 
        promises.push(
          zipEntry.async('string').then(content => {
            const parts = relativePath.split('/');
            let current = fs;
            let currentPath = '';
            for (let i = 0; i < parts.length - 1; i++) {
              const part = parts[i];
              currentPath += `/${part}`;
              let next = current.children?.find(c => c.name === part);
              if (!next) {
                next = { name: part, path: currentPath, type: 'directory', children: [], collapsed: false };
                current.children = current.children || [];
                current.children.push(next);
              }
              current = next;
            }
            const fileName = parts[parts.length - 1];
            current.children = current.children || [];
            current.children.push({
              name: fileName,
              path: `${currentPath}/${fileName}`,
              type: 'file',
              content,
              language: getLanguage(fileName)
            });
          })
        );
      });
      await Promise.all(promises);
      set({ fileSystem: fs, openTabs: [], editorSplits: [{ id: 'split-1', activeTabId: null, tabs: [] }] });
      saveFileSystem(fs);
      toast.success('Workspace imported successfully');
    } catch {
      toast.error('Failed to import workspace');
    }
  },

  // --- File System ---
  fileSystem: initialFileSystem,
  expandedPaths: new Set(['/', '/src', '/src/components']),

  setFileSystem: (fs) => {
    set({ fileSystem: fs });
    saveFileSystem(fs);
  },

  toggleExpanded: (path) => {
    const eps = new Set(get().expandedPaths);
    if (eps.has(path)) eps.delete(path);
    else eps.add(path);
    set({ expandedPaths: eps });
  },

  addFile: (path, name) => {
    const s = get();
    const fs = { ...s.fileSystem };
    const parent = findNode(fs, path);
    if (parent && parent.type === 'directory') {
      if (!parent.children) parent.children = [];
      parent.children.push({
        name, path: `${path === '/' ? '' : path}/${name}`,
        type: 'file', content: '', language: getLanguage(name),
      });
      set({ fileSystem: fs, expandedPaths: new Set(s.expandedPaths).add(path) });
      saveFileSystem(fs);
    }
  },

  addFolder: (path, name) => {
    const s = get();
    const fs = { ...s.fileSystem };
    const parent = findNode(fs, path);
    if (parent && parent.type === 'directory') {
      if (!parent.children) parent.children = [];
      parent.children.push({
        name, path: `${path === '/' ? '' : path}/${name}`,
        type: 'directory', children: [], collapsed: false,
      });
      set({ fileSystem: fs, expandedPaths: new Set(s.expandedPaths).add(path) });
      saveFileSystem(fs);
    }
  },

  renameNode: (path, newName) => {
    const fs = { ...get().fileSystem };
    const node = findNode(fs, path);
    if (node) {
      node.name = newName;
      const parentPath = path.substring(0, path.lastIndexOf('/')) || '/';
      node.path = `${parentPath === '/' ? '' : parentPath}/${newName}`;
      set({ fileSystem: fs });
      saveFileSystem(fs);
    }
  },

  deleteNode: (path) => {
    const fs = { ...get().fileSystem };
    function remove(parent: FileNode, targetPath: string): boolean {
      if (!parent.children) return false;
      const idx = parent.children.findIndex(c => c.path === targetPath);
      if (idx >= 0) { parent.children.splice(idx, 1); return true; }
      for (const child of parent.children) {
        if (remove(child, targetPath)) return true;
      }
      return false;
    }
    remove(fs, path);
    set({ fileSystem: fs });
    saveFileSystem(fs);
  },

  findFile: (path) => findNode(get().fileSystem, path),

  // --- Terminal ---
  terminals: [{
    id: 'term-1', name: 'bash',
    history: [],
    currentInput: '',
    cursorPosition: 0,
    commandHistory: [],
    commandHistoryIndex: -1,
    currentDirectory: '/',
    isClaudeMode: false,
    claudeConversation: [],
    claudeStreaming: false,
    claudeStreamText: '',
  }],
  activeTerminalId: 'term-1',
  terminalCounter: 1,

  addTerminal: () => {
    const s = get();
    const count = s.terminalCounter + 1;
    const newTerm: Terminal = {
      id: `term-${count}`,
      name: `bash (${count})`,
      history: [],
      currentInput: '',
      cursorPosition: 0,
      commandHistory: [],
      commandHistoryIndex: -1,
      currentDirectory: '/',
      isClaudeMode: false,
      claudeConversation: [],
      claudeStreaming: false,
      claudeStreamText: '',
    };
    set({ terminals: [...s.terminals, newTerm], activeTerminalId: newTerm.id, terminalCounter: count });
  },

  removeTerminal: (id) => {
    const s = get();
    if (s.terminals.length <= 1) return;
    const terms = s.terminals.filter(t => t.id !== id);
    set({
      terminals: terms,
      activeTerminalId: terms[0].id,
    });
  },

  setActiveTerminal: (id) => set({ activeTerminalId: id }),

  updateTerminal: (id, updates) => {
    const terms = get().terminals.map(t => t.id === id ? { ...t, ...updates } : t);
    set({ terminals: terms });
  },

  // --- Git ---
  gitCommits: initialCommits,
  stagedChanges: [],
  unstagedChanges: [
    { path: 'src/App.tsx', status: 'modified', staged: false },
    { path: 'src/utils.ts', status: 'modified', staged: false },
  ],
  currentBranch: 'main',
  branches: initialBranches,

  setCurrentBranch: (b) => {
    set({ currentBranch: b });
    saveGitState({ commits: get().gitCommits, branches: get().branches, currentBranch: b });
  },

  stageChange: (path) => {
    const s = get();
    const unstaged = s.unstagedChanges.filter(c => c.path !== path);
    const change = s.unstagedChanges.find(c => c.path === path);
    if (change) {
      const staged = [...s.stagedChanges, { ...change, staged: true }];
      set({ stagedChanges: staged, unstagedChanges: unstaged });
    }
  },

  unstageChange: (path) => {
    const s = get();
    const staged = s.stagedChanges.filter(c => c.path !== path);
    const change = s.stagedChanges.find(c => c.path === path);
    if (change) {
      const unstaged = [...s.unstagedChanges, { ...change, staged: false }];
      set({ stagedChanges: staged, unstagedChanges: unstaged });
    }
  },

  commit: (message) => {
    const s = get();
    const newCommit: GitCommit = {
      hash: Math.random().toString(36).slice(2, 9),
      message,
      author: 'SiddUrYrr',
      date: new Date().toISOString().split('T')[0],
      branch: s.currentBranch,
    };
    set({
      gitCommits: [newCommit, ...s.gitCommits],
      stagedChanges: [],
    });
    saveGitState({
      commits: [newCommit, ...s.gitCommits],
      branches: s.branches,
      currentBranch: s.currentBranch,
    });
  },

  // --- Extensions ---
  extensions: initialExtensions,

  toggleExtension: (id) => {
    const exts = get().extensions.map(e => {
      if (e.id !== id) return e;
      return { ...e, installed: !e.installed, installing: false };
    });
    set({ extensions: exts });
    const installed = exts.filter(e => e.installed).map(e => e.id);
    saveInstalledExtensions(installed);
  },

  setExtensionInstalling: (id, installing) => {
    const exts = get().extensions.map(e =>
      e.id === id ? { ...e, installing } : e
    );
    set({ extensions: exts });
  },

  // --- Problems ---
  problems: initialProblems,

  // --- Output ---
  outputChannel: 'Vite',
  outputLogs: initialOutputLogs,
  setOutputChannel: (ch) => set({ outputChannel: ch }),

  // --- AI Agent ---
  aiMessages: [],
  aiStreaming: false,
  aiStreamText: '',

  sendAIMessage: (content) => {
    const msgs = [...get().aiMessages, { role: 'user' as const, content }];
    set({ aiMessages: msgs, aiStreaming: true, aiStreamText: '' });

    // Simulate streaming response
    const responses = [
      "I'll analyze the code for you. ",
      "Let me look at the current file structure and identify any issues. ",
      "Based on my analysis, I recommend the following changes:\n\n",
      "1. Consider adding type annotations to improve code clarity\n",
      "2. The unused variable on line 6 should be removed or utilized\n",
      "3. Add proper error handling for async operations\n\n",
      "Would you like me to implement any of these fixes?",
    ];

    let idx = 0;
    let fullText = '';
    const stream = () => {
      if (idx < responses.length) {
        fullText += responses[idx];
        set({ aiStreamText: fullText });
        idx++;
        setTimeout(stream, 300 + Math.random() * 200);
      } else {
        set({
          aiMessages: [...get().aiMessages, { role: 'assistant', content: fullText }],
          aiStreaming: false,
          aiStreamText: '',
        });
      }
    };
    setTimeout(stream, 500);
  },

  setAIStreaming: (v) => set({ aiStreaming: v }),
  setAIStreamText: (t) => set({ aiStreamText: t }),

  // --- Init ---
  _initialized: false,

  initStore: async () => {
    const s = get();
    if (s._initialized) return;

    // Load persisted data
    const [fsData, editorData, settingsData, gitData, extData] = await Promise.all([
      loadFileSystem(),
      loadEditorState(),
      loadSettings(),
      loadGitState(),
      loadInstalledExtensions(),
      loadTerminalState(),
    ]);

    const updates: Partial<AppState> = { _initialized: true };

    if (fsData) updates.fileSystem = fsData;
    if (editorData) {
      updates.openTabs = editorData.openTabs;
      updates.activeTabId = editorData.activeTabId;
    }
    if (settingsData) {
      if (settingsData.theme) updates.theme = settingsData.theme as Theme;
      if (settingsData.sidebarView) updates.sidebarView = settingsData.sidebarView as SidebarView;
      if (settingsData.sidebarVisible !== undefined) updates.sidebarVisible = settingsData.sidebarVisible as boolean;
    }
    if (gitData) {
      updates.gitCommits = gitData.commits;
      updates.currentBranch = gitData.currentBranch;
      updates.branches = gitData.branches;
    }
    if (extData) {
      updates.extensions = s.extensions.map(e => ({
        ...e,
        installed: extData.includes(e.id),
      }));
    }

    set(updates);
  },
}));
