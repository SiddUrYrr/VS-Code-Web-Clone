import { useState } from 'react';
import { useStore } from '@/store';
import type { FileNode } from '@/types';
import {
  ChevronRight, ChevronDown, File, Folder, FolderOpen,
  FileCode, FileJson, FileText, FileType, Trash2, Edit3
} from 'lucide-react';

function getFileIcon(name: string) {
  if (name.endsWith('.tsx') || name.endsWith('.ts')) return <FileCode size={16} className="shrink-0" style={{ color: '#519aba' }} />;
  if (name.endsWith('.js') || name.endsWith('.jsx')) return <FileCode size={16} className="shrink-0" style={{ color: '#cbcb41' }} />;
  if (name.endsWith('.css') || name.endsWith('.scss')) return <FileText size={16} className="shrink-0" style={{ color: '#42a5f5' }} />;
  if (name.endsWith('.json')) return <FileJson size={16} className="shrink-0" style={{ color: '#f5f5f5' }} />;
  if (name.endsWith('.md')) return <FileText size={16} className="shrink-0" style={{ color: '#519aba' }} />;
  if (name.endsWith('.html')) return <FileType size={16} className="shrink-0" style={{ color: '#e44d26' }} />;
  if (name === '.gitignore') return <FileText size={16} className="shrink-0" style={{ color: '#f5f5f5' }} />;
  return <File size={16} className="shrink-0" style={{ color: '#75beff' }} />;
}

function FileTreeNode({ node, depth = 0 }: { node: FileNode; depth?: number }) {
  const store = useStore();
  const expandedPaths = useStore(s => s.expandedPaths);
  const openTabs = useStore(s => s.openTabs);
  const activeTabId = useStore(s => s.activeTabId);

  const isExpanded = expandedPaths.has(node.path);
  const isFolder = node.type === 'directory';
  const isActive = openTabs.find(t => t.path === node.path)?.id === activeTabId;
  const isDirty = openTabs.find(t => t.path === node.path)?.isDirty;
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(node.name);

  const handleClick = () => {
    if (isFolder) {
      store.toggleExpanded(node.path);
    } else {
      store.openFile(node.path);
    }
  };

  const handleRename = () => {
    if (renameValue.trim() && renameValue !== node.name) {
      store.renameNode(node.path, renameValue.trim());
    }
    setIsRenaming(false);
  };

  const handleDelete = () => {
    if (confirm(`Delete "${node.name}"?`)) {
      store.deleteNode(node.path);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div onContextMenu={handleContextMenu}>
      <div
        className="flex items-center gap-1 cursor-pointer text-sm"
        style={{
          paddingLeft: `${depth * 8 + 8}px`,
          paddingRight: 8,
          height: 22,
          background: isActive ? 'var(--bg-active)' : 'transparent',
          color: isActive ? 'var(--text-active)' : 'var(--text-primary)',
        }}
        onClick={handleClick}
        onDoubleClick={() => !isFolder && store.openFile(node.path)}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.background = 'var(--bg-hover)';
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.background = 'transparent';
        }}
      >
        {isFolder ? (
          <>
            {isExpanded ? <ChevronDown size={14} className="shrink-0" style={{ color: 'var(--text-secondary)' }} /> : <ChevronRight size={14} className="shrink-0" style={{ color: 'var(--text-secondary)' }} />}
            {isExpanded ? <FolderOpen size={16} className="shrink-0" style={{ color: '#dcb67a' }} /> : <Folder size={16} className="shrink-0" style={{ color: '#dcb67a' }} />}
          </>
        ) : (
          <>
            <span className="w-3.5 shrink-0" />
            {getFileIcon(node.name)}
          </>
        )}
        {isRenaming ? (
          <input
            autoFocus
            className="vscode-input text-xs flex-1 min-w-0"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => { if (e.key === 'Enter') handleRename(); if (e.key === 'Escape') { setIsRenaming(false); setRenameValue(node.name); } }}
            onClick={(e) => e.stopPropagation()}
            style={{ height: 18, padding: '0 4px' }}
          />
        ) : (
          <span className="truncate flex-1 min-w-0">{node.name}</span>
        )}
        {isDirty && <span className="dirty-indicator" />}
        {!isRenaming && (
          <div className="flex items-center gap-0.5 opacity-0 hover:opacity-100 group-hover:opacity-100">
            <button
              className="p-0.5 rounded hover:bg-white/10"
              onClick={(e) => { e.stopPropagation(); setIsRenaming(true); }}
            >
              <Edit3 size={12} />
            </button>
            <button
              className="p-0.5 rounded hover:bg-white/10"
              onClick={(e) => { e.stopPropagation(); handleDelete(); }}
            >
              <Trash2 size={12} />
            </button>
          </div>
        )}
      </div>
      {isFolder && isExpanded && node.children?.map(child => (
        <FileTreeNode key={child.path} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function ExplorerView() {
  const store = useStore();
  const fileSystem = useStore(s => s.fileSystem);
  const openTabs = useStore(s => s.openTabs);
  const activeTabId = useStore(s => s.activeTabId);

  const [newFileMode, setNewFileMode] = useState<'file' | 'folder' | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [newFileTarget, setNewFileTarget] = useState('/');

  const handleNewFile = (type: 'file' | 'folder') => {
    setNewFileMode(type);
    setNewFileName('');
    setNewFileTarget('/');
  };

  const handleCreate = () => {
    if (!newFileName.trim()) { setNewFileMode(null); return; }
    if (newFileMode === 'file') {
      store.addFile(newFileTarget, newFileName.trim());
    } else {
      store.addFolder(newFileTarget, newFileName.trim());
    }
    setNewFileMode(null);
    setNewFileName('');
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="sidebar-header justify-between">
        <span>Explorer</span>
        <div className="flex items-center gap-1">
          <button className="p-1 rounded hover:bg-white/10" title="New File" onClick={() => handleNewFile('file')}>
            <File size={14} />
          </button>
          <button className="p-1 rounded hover:bg-white/10" title="New Folder" onClick={() => handleNewFile('folder')}>
            <Folder size={14} />
          </button>
          <button className="p-1 rounded hover:bg-white/10" title="Refresh">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M13.65 2.35A7.95 7.95 0 008 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8h-2c0 3.31-2.69 6-6 6S2 11.31 2 8s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L9 7h7V0l-2.35 2.35z"/></svg>
          </button>
          <button className="p-1 rounded hover:bg-white/10" title="Collapse All">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M9 9H4v1h5V9z"/><path fillRule="evenodd" clipRule="evenodd" d="M5 3l1-1h7l1 1v7l-1 1H6l-1-1V3zm1 0v7h7V3H6z"/></svg>
          </button>
        </div>
      </div>

      {/* Open Editors */}
      {openTabs.length > 0 && (
        <div className="mb-1">
          <div className="flex items-center gap-1 px-3 py-1 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
            <ChevronDown size={12} />
            <span className="font-semibold uppercase tracking-wide" style={{ fontSize: 11 }}>Open Editors</span>
          </div>
          {openTabs.map(tab => (
            <div
              key={tab.id}
              className="flex items-center gap-1 cursor-pointer text-xs"
              style={{
                paddingLeft: 24,
                paddingRight: 8,
                height: 22,
                background: tab.id === activeTabId ? 'var(--bg-active)' : 'transparent',
              }}
              onClick={() => store.setActiveTab(tab.id)}
            >
              {getFileIcon(tab.name)}
              <span className="truncate flex-1">{tab.name}</span>
              {tab.isDirty && <span className="dirty-indicator" />}
              <button
                className="opacity-0 hover:opacity-100 p-0.5 rounded hover:bg-white/10"
                onClick={(e) => { e.stopPropagation(); store.closeTab(tab.id); }}
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.707.708L7.293 8l-3.646 3.646.707.708L8 8.707z"/></svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* File Tree */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="flex items-center gap-1 px-2 py-1 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
          <ChevronDown size={12} />
          <span className="font-semibold uppercase tracking-wide" style={{ fontSize: 11 }}>{fileSystem.name}</span>
        </div>
        {fileSystem.children?.map(child => (
          <FileTreeNode key={child.path} node={child} />
        ))}
      </div>

      {/* New file/folder input */}
      {newFileMode && (
        <div className="px-3 py-2 border-t" style={{ borderColor: 'var(--border-default)' }}>
          <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
            New {newFileMode}:
          </div>
          <input
            autoFocus
            className="vscode-input w-full text-xs"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            onBlur={handleCreate}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setNewFileMode(null); }}
            placeholder={`Enter ${newFileMode} name...`}
          />
        </div>
      )}
    </div>
  );
}
