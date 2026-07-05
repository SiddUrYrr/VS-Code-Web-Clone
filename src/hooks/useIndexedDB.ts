import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { FileNode, GitCommit, Tab, Terminal } from '@/types';

interface VSCodeDB extends DBSchema {
  files: {
    key: string;
    value: FileNode;
  };
  settings: {
    key: string;
    value: Record<string, unknown>;
  };
  editor: {
    key: string;
    value: { openTabs: Tab[]; activeTabId: string | null; openFiles: string[] };
  };
  terminal: {
    key: string;
    value: { history: string[]; currentDirectory: string; terminals: Terminal[] };
  };
  git: {
    key: string;
    value: { commits: GitCommit[]; branches: string[]; currentBranch: string };
  };
  extensions: {
    key: string;
    value: string[];
  };
  claude: {
    key: string;
    value: { conversation: Array<{ role: string; content: string }> };
  };
}

let db: IDBPDatabase<VSCodeDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<VSCodeDB>> {
  if (db) return db;
  db = await openDB<VSCodeDB>('vscode-web-db', 1, {
    upgrade(db) {
      db.createObjectStore('files', { keyPath: 'path' });
      db.createObjectStore('settings');
      db.createObjectStore('editor');
      db.createObjectStore('terminal');
      db.createObjectStore('git');
      db.createObjectStore('extensions');
      db.createObjectStore('claude');
    },
  });
  return db;
}

export async function loadSettings(): Promise<Record<string, unknown> | undefined> {
  const db = await getDB();
  return db.get('settings', 'preferences');
}

export async function saveSettings(settings: Record<string, unknown>): Promise<void> {
  const db = await getDB();
  await db.put('settings', settings, 'preferences');
}

export async function saveFileSystem(root: FileNode): Promise<void> {
  const db = await getDB();
  await db.put('files', root, 'workspace');
}

export async function loadFileSystem(): Promise<FileNode | undefined> {
  const db = await getDB();
  return db.get('files', 'workspace');
}

export async function saveEditorState(state: { openTabs: Tab[]; activeTabId: string | null; openFiles: string[] }): Promise<void> {
  const db = await getDB();
  await db.put('editor', state, 'state');
}

export async function loadEditorState(): Promise<{ openTabs: Tab[]; activeTabId: string | null; openFiles: string[] } | undefined> {
  const db = await getDB();
  return db.get('editor', 'state');
}

export async function saveTerminalState(state: { history: string[]; currentDirectory: string; terminals: Terminal[] }): Promise<void> {
  const db = await getDB();
  await db.put('terminal', state, 'state');
}

export async function loadTerminalState(): Promise<{ history: string[]; currentDirectory: string; terminals: Terminal[] } | undefined> {
  const db = await getDB();
  return db.get('terminal', 'state');
}

export async function saveGitState(state: { commits: GitCommit[]; branches: string[]; currentBranch: string }): Promise<void> {
  const db = await getDB();
  await db.put('git', state, 'state');
}

export async function loadGitState(): Promise<{ commits: GitCommit[]; branches: string[]; currentBranch: string } | undefined> {
  const db = await getDB();
  return db.get('git', 'state');
}

export async function saveInstalledExtensions(ids: string[]): Promise<void> {
  const db = await getDB();
  await db.put('extensions', ids, 'installed');
}

export async function loadInstalledExtensions(): Promise<string[] | undefined> {
  const db = await getDB();
  return db.get('extensions', 'installed');
}

export async function saveClaudeState(state: { conversation: Array<{ role: string; content: string }> }): Promise<void> {
  const db = await getDB();
  await db.put('claude', state, 'state');
}

export async function loadClaudeState(): Promise<{ conversation: Array<{ role: string; content: string }> } | undefined> {
  const db = await getDB();
  return db.get('claude', 'state');
}
