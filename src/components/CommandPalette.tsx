import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/store';
import { Search, File, Eye, Terminal, Zap, Sparkles, Settings, Keyboard, Download } from 'lucide-react';

interface Command {
  id: string;
  label: string;
  category: string;
  shortcut?: string;
  action: () => void;
  icon: React.ReactNode;
}

export default function CommandPalette() {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const store = useStore();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const commands: Command[] = [
    { id: 'new-file', label: 'New File', category: 'File', shortcut: 'Ctrl+N', action: () => store.openNewFile(), icon: <File size={16} /> },
    { id: 'save', label: 'Save', category: 'File', shortcut: 'Ctrl+S', action: () => store.saveActiveFile(), icon: <File size={16} /> },
    { id: 'save-as', label: 'Save As...', category: 'File', shortcut: 'Ctrl+Shift+S', action: () => store.saveAs(), icon: <File size={16} /> },
    { id: 'toggle-sidebar', label: 'Toggle Sidebar', category: 'View', shortcut: 'Ctrl+B', action: () => store.toggleSidebar(), icon: <Eye size={16} /> },
    { id: 'toggle-terminal', label: 'Toggle Terminal', category: 'View', shortcut: 'Ctrl+`', action: () => { store.setActivePanelTab('terminal'); store.togglePanel(); }, icon: <Terminal size={16} /> },
    { id: 'toggle-panel', label: 'Toggle Panel', category: 'View', shortcut: 'Ctrl+J', action: () => store.togglePanel(), icon: <Eye size={16} /> },
    { id: 'open-palette', label: 'Command Palette', category: 'View', shortcut: 'Ctrl+Shift+P', action: () => {}, icon: <Zap size={16} /> },
    { id: 'debug', label: 'Start Debugging', category: 'Run', shortcut: 'F5', action: () => { store.setActivePanelTab('debug-console'); store.togglePanel(); }, icon: <Zap size={16} /> },
    { id: 'new-terminal', label: 'New Terminal', category: 'Terminal', action: () => store.addTerminal(), icon: <Terminal size={16} /> },
    { id: 'theme-dark', label: 'Dark+ Theme', category: 'Preferences', action: () => store.setTheme('dark'), icon: <Eye size={16} /> },
    { id: 'theme-light', label: 'Light+ Theme', category: 'Preferences', action: () => store.setTheme('light'), icon: <Eye size={16} /> },
    { id: 'theme-monokai', label: 'Monokai Theme', category: 'Preferences', action: () => store.setTheme('monokai'), icon: <Eye size={16} /> },
    { id: 'theme-solarized', label: 'Solarized Theme', category: 'Preferences', action: () => store.setTheme('solarized'), icon: <Eye size={16} /> },
    { id: 'theme-github', label: 'GitHub Theme', category: 'Preferences', action: () => store.setTheme('github'), icon: <Eye size={16} /> },
    { id: 'ai-panel', label: 'Toggle AI Panel', category: 'View', shortcut: 'Ctrl+Shift+A', action: () => store.toggleAIPanel(), icon: <Sparkles size={16} /> },
    { id: 'explorer', label: 'Show Explorer', category: 'View', action: () => store.setSidebarView('explorer'), icon: <File size={16} /> },
    { id: 'search', label: 'Show Search', category: 'View', action: () => store.setSidebarView('search'), icon: <Search size={16} /> },
    { id: 'scm', label: 'Show Source Control', category: 'View', action: () => store.setSidebarView('scm'), icon: <File size={16} /> },
    { id: 'debug-view', label: 'Show Run and Debug', category: 'View', action: () => store.setSidebarView('debug'), icon: <Zap size={16} /> },
    { id: 'extensions', label: 'Show Extensions', category: 'View', action: () => store.setSidebarView('extensions'), icon: <Sparkles size={16} /> },
    { id: 'settings', label: 'Open Settings', category: 'Preferences', action: () => store.setSettingsModalOpen(true), icon: <Settings size={16} /> },
    { id: 'shortcuts', label: 'Keyboard Shortcuts', category: 'Preferences', action: () => store.setShortcutsModalOpen(true), icon: <Keyboard size={16} /> },
    { id: 'export-workspace', label: 'Export Workspace', category: 'File', action: () => store.exportWorkspace(), icon: <Download size={16} /> },
  ];

  const filtered = query
    ? commands.filter(c =>
        c.label.toLowerCase().includes(query.toLowerCase()) ||
        c.category.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  const grouped = filtered.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {} as Record<string, Command[]>);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const flat = filtered;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, flat.length - 1));
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    }
    if (e.key === 'Enter') {
      const cmd = flat[selectedIndex];
      if (cmd) {
        cmd.action();
        store.closeCommandPalette();
      }
    }
    if (e.key === 'Escape') {
      store.closeCommandPalette();
    }
  };

  let globalIdx = 0;

  return (
    <div
      className="fixed inset-0 flex items-start justify-center pt-[15vh]"
      style={{ background: 'rgba(0,0,0,0.4)', zIndex: 9998 }}
      onClick={() => store.closeCommandPalette()}
    >
      <div
        className="w-[600px] max-h-[60vh] flex flex-col rounded-lg vscode-dropdown animate-fade-in"
        style={{ background: 'var(--bg-dropdown)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-2 px-3 py-2 border-b" style={{ borderColor: 'var(--border-default)' }}>
          <Search size={16} style={{ color: 'var(--text-secondary)' }} />
          <input
            ref={inputRef}
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: 'var(--text-primary)' }}
            placeholder="Type the name of a command to run"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto py-1">
          {Object.entries(grouped).map(([category, cmds]) => (
            <div key={category}>
              <div
                className="px-3 py-0.5 text-xs font-semibold uppercase tracking-wide"
                style={{ color: 'var(--text-muted)', fontSize: 10 }}
              >
                {category}
              </div>
              {cmds.map(cmd => {
                const isSelected = globalIdx === selectedIndex;
                const idx = globalIdx++;
                return (
                  <div
                    key={cmd.id}
                    className="flex items-center gap-3 px-3 py-1.5 cursor-pointer"
                    style={{
                      background: isSelected ? 'var(--accent-hover)' : 'transparent',
                      color: 'var(--text-primary)',
                    }}
                    onClick={() => { cmd.action(); store.closeCommandPalette(); }}
                    onMouseEnter={() => setSelectedIndex(idx)}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>{cmd.icon}</span>
                    <span className="flex-1 text-sm">{cmd.label}</span>
                    {cmd.shortcut && (
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{cmd.shortcut}</span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="px-3 py-4 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
              No commands found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
