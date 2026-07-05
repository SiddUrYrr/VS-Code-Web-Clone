import { useState, useRef, useEffect } from 'react';
import { useStore } from '@/store';
import type { MenuItem } from '@/types';
import {
  Minus, Square, X
} from 'lucide-react';

export default function TitleBar() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const store = useStore();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const execute = (action?: () => void) => {
    action?.();
    setOpenMenu(null);
  };

  const menus: Record<string, MenuItem[]> = {
    File: [
      { label: 'New File...', shortcut: 'Ctrl+N', action: () => store.openNewFile() },
      { label: 'New Window', disabled: true },
      { separator: true, label: '' },
      { label: 'Open Folder...', shortcut: 'Ctrl+O' },
      { label: 'Open Recent', submenu: [{ label: 'my-project' }, { label: 'another-project' }] },
      { separator: true, label: '' },
      { label: 'Save', shortcut: 'Ctrl+S', action: () => store.saveActiveFile() },
      { label: 'Save As...', shortcut: 'Ctrl+Shift+S', action: () => store.saveAs() },
      { separator: true, label: '' },
      { label: 'Exit', action: () => { /* noop */ } },
    ],
    Edit: [
      { label: 'Undo', shortcut: 'Ctrl+Z' },
      { label: 'Redo', shortcut: 'Ctrl+Y' },
      { separator: true, label: '' },
      { label: 'Cut', shortcut: 'Ctrl+X' },
      { label: 'Copy', shortcut: 'Ctrl+C' },
      { label: 'Paste', shortcut: 'Ctrl+V' },
      { separator: true, label: '' },
      { label: 'Find', shortcut: 'Ctrl+F' },
      { label: 'Replace', shortcut: 'Ctrl+H' },
    ],
    Selection: [
      { label: 'Select All', shortcut: 'Ctrl+A' },
      { label: 'Copy Line Down', shortcut: 'Shift+Alt+Down' },
      { label: 'Expand Selection', shortcut: 'Shift+Alt+Right' },
    ],
    View: [
      { label: 'Command Palette...', shortcut: 'Ctrl+Shift+P', action: () => store.openCommandPalette() },
      { separator: true, label: '' },
      { label: 'Toggle Sidebar', shortcut: 'Ctrl+B', action: () => store.toggleSidebar() },
      { label: 'Toggle Terminal', shortcut: 'Ctrl+`', action: () => { store.setActivePanelTab('terminal'); store.togglePanel(); } },
      { label: 'Toggle Panel', shortcut: 'Ctrl+J', action: () => store.togglePanel() },
      { separator: true, label: '' },
      {
        label: 'Appearance',
        submenu: [
          { label: 'Dark+', action: () => store.setTheme('dark') },
          { label: 'Light+', action: () => store.setTheme('light') },
          { label: 'Solarized', action: () => store.setTheme('solarized') },
          { label: 'Monokai', action: () => store.setTheme('monokai') },
          { label: 'GitHub', action: () => store.setTheme('github') },
        ],
      },
    ],
    Go: [
      { label: 'Go to File...', shortcut: 'Ctrl+P', action: () => store.openCommandPalette() },
      { label: 'Go to Symbol in Workspace...', shortcut: 'Ctrl+T' },
    ],
    Run: [
      { label: 'Start Debugging', shortcut: 'F5', action: () => { store.setActivePanelTab('debug-console'); store.togglePanel(); } },
      { label: 'Run Without Debugging', shortcut: 'Ctrl+F5' },
    ],
    Terminal: [
      { label: 'New Terminal', action: () => store.addTerminal() },
      { label: 'Split Terminal' },
      { separator: true, label: '' },
      { label: 'Run Task', submenu: [{ label: 'npm: dev' }, { label: 'npm: build' }, { label: 'npm: test' }] },
    ],
    Help: [
      { label: 'Welcome' },
      { label: 'Keyboard Shortcuts Reference' },
      { separator: true, label: '' },
      { label: 'About VS Code Web Clone' },
    ],
  };

  const renderMenuItems = (items: MenuItem[]) => {
    return items.map((item, i) => {
      if (item.separator) {
        return <div key={i} className="my-1 border-t" style={{ borderColor: 'var(--border-default)' }} />;
      }
      return (
        <div
          key={i}
          className="flex items-center justify-between px-3 py-1 cursor-pointer text-sm"
          style={{
            color: item.disabled ? 'var(--text-muted)' : 'var(--text-primary)',
            pointerEvents: item.disabled ? 'none' : 'auto',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--accent-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
          onClick={() => execute(item.action)}
        >
          <span>{item.label}</span>
          {item.shortcut && (
            <span className="ml-6 text-xs" style={{ color: 'var(--text-secondary)' }}>{item.shortcut}</span>
          )}
          {item.submenu && (
            <span className="ml-4 text-xs">▶</span>
          )}
        </div>
      );
    });
  };

  return (
    <div className="flex flex-col select-none" style={{ height: 'auto' }}>
      {/* Title Bar */}
      <div
        className="flex items-center justify-between px-2"
        style={{ height: 'var(--titlebar-height)', background: 'var(--bg-titlebar)' }}
      >
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
            <div className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
            <div className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
          </div>
          <span className="ml-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            VS Code Web Clone
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1 hover:bg-white/10 rounded"><Minus size={14} /></button>
          <button className="p-1 hover:bg-white/10 rounded"><Square size={12} /></button>
          <button className="p-1 hover:bg-red-600 rounded"><X size={14} /></button>
        </div>
      </div>

      {/* Menu Bar */}
      <div
        ref={menuRef}
        className="flex items-center px-2 gap-0.5"
        style={{ height: 'var(--menubar-height)', background: 'var(--bg-titlebar)', borderBottom: '1px solid var(--border-default)' }}
      >
        {Object.keys(menus).map((name) => (
          <div key={name} className="relative">
            <button
              className="px-2 py-1 text-xs rounded"
              style={{
                background: openMenu === name ? 'var(--accent-hover)' : 'transparent',
                color: 'var(--text-primary)',
              }}
              onClick={() => setOpenMenu(openMenu === name ? null : name)}
              onMouseEnter={() => { if (openMenu) setOpenMenu(name); }}
            >
              {name}
            </button>
            {openMenu === name && (
              <div
                className="absolute left-0 top-full mt-0 py-1 rounded vscode-dropdown animate-fade-in"
                style={{ minWidth: 220, background: 'var(--bg-dropdown)' }}
              >
                {renderMenuItems(menus[name])}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
