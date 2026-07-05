// ============================================
// VS Code Web Clone — Core Types
// ============================================

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  content?: string;
  language?: string;
  isDirty?: boolean;
  children?: FileNode[];
  collapsed?: boolean;
}

export interface Tab {
  id: string;
  path: string;
  name: string;
  isDirty: boolean;
  isPinned?: boolean;
  language?: string;
}

export interface EditorSplit {
  id: string;
  activeTabId: string | null;
  tabs: string[]; // tab ids
}

export interface Terminal {
  id: string;
  name: string;
  history: TerminalLine[];
  currentInput: string;
  cursorPosition: number;
  commandHistory: string[];
  commandHistoryIndex: number;
  currentDirectory: string;
  isClaudeMode: boolean;
  claudeConversation: ClaudeMessage[];
  claudeStreaming: boolean;
  claudeStreamText: string;
}

export interface TerminalLine {
  type: 'prompt' | 'output' | 'error' | 'claude' | 'tool';
  text: string;
  toolCall?: ToolCall;
  toolExpanded?: boolean;
}

export interface ToolCall {
  type: 'read' | 'bash' | 'edit';
  params: string;
  result?: string;
}

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolCall[];
}

export interface GitCommit {
  hash: string;
  message: string;
  author: string;
  date: string;
  branch: string;
}

export interface GitChange {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'untracked';
  staged: boolean;
  diff?: string;
}

export interface Problem {
  file: string;
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'info';
  message: string;
  code: string;
}

export interface Extension {
  id: string;
  name: string;
  publisher: string;
  description: string;
  icon: string;
  rating: number;
  downloads: string;
  functional: boolean;
  installed: boolean;
  installing: boolean;
  categories: string[];
}

export type SidebarView = 'explorer' | 'search' | 'scm' | 'debug' | 'extensions';
export type PanelTab = 'terminal' | 'problems' | 'output' | 'debug-console';
export type Theme = 'dark' | 'light' | 'solarized' | 'monokai' | 'github';

export interface MenuItem {
  label: string;
  shortcut?: string;
  action?: () => void;
  separator?: boolean;
  disabled?: boolean;
  submenu?: MenuItem[];
}

export interface Command {
  id: string;
  label: string;
  category?: string;
  shortcut?: string;
  action: () => void;
}

// Output channel log entries
export interface OutputLog {
  channel: string;
  lines: string[];
}
