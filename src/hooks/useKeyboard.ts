import { useEffect, useCallback } from 'react';
import { useStore } from '@/store';

export function useKeyboard() {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const meta = e.metaKey || e.ctrlKey;
    const shift = e.shiftKey;
    const key = e.key.toLowerCase();

    // Don't intercept if typing in input/textarea or monaco editor
    const target = e.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.classList.contains('monaco-editor')) {
      // Still allow shortcuts like Cmd+S even in inputs
      if (!(meta && (key === 's' || key === 'f' || key === 'p' || key === 'w'))) {
        return;
      }
    }

    const store = useStore.getState();

    // Cmd+P / Ctrl+P — Go to File
    if (meta && key === 'p' && !shift) {
      e.preventDefault();
      store.openCommandPalette();
      return;
    }

    // Cmd+Shift+P — Command Palette
    if (meta && shift && key === 'p') {
      e.preventDefault();
      store.openCommandPalette();
      return;
    }

    // Cmd+B — Toggle Sidebar
    if (meta && key === 'b' && !shift) {
      e.preventDefault();
      store.toggleSidebar();
      return;
    }

    // Cmd+J — Toggle Panel
    if (meta && key === 'j' && !shift) {
      e.preventDefault();
      store.togglePanel();
      return;
    }

    // Cmd+` — Toggle Terminal
    if (meta && key === '`') {
      e.preventDefault();
      store.setActivePanelTab('terminal');
      store.togglePanel();
      return;
    }

    // Cmd+/ — Toggle comment (handled by Monaco)
    // Cmd+D — Add selection to next match (handled by Monaco)
    // Cmd+Shift+L — Select all matches (handled by Monaco)

    // F2 — Rename (handled by Monaco)

    // Cmd+W — Close active tab
    if (meta && key === 'w' && !shift) {
      e.preventDefault();
      if (store.activeTabId) {
        store.closeTab(store.activeTabId);
      }
      return;
    }

    // Cmd+T — New tab
    if (meta && key === 't' && !shift) {
      e.preventDefault();
      store.openNewFile();
      return;
    }

    // Cmd+, — Open Settings
    if (meta && key === ',' && !shift) {
      e.preventDefault();
      // Could open settings tab
      return;
    }

    // Cmd+\ — Split editor
    if (meta && key === '\\') {
      e.preventDefault();
      return;
    }

    // Cmd+1/2/3 — Focus split
    if (meta && ['1', '2', '3'].includes(key) && !shift) {
      e.preventDefault();
      return;
    }

    // Cmd+N — New File
    if (meta && key === 'n' && !shift) {
      e.preventDefault();
      store.openNewFile();
      return;
    }

    // Cmd+S — Save
    if (meta && key === 's' && !shift) {
      e.preventDefault();
      store.saveActiveFile();
      return;
    }

    // Cmd+Shift+S — Save As
    if (meta && shift && key === 's') {
      e.preventDefault();
      store.saveAs();
      return;
    }

    // Cmd+Z — Undo (Monaco handles)
    // Cmd+Y — Redo (Monaco handles)

    // Cmd+F — Find (Monaco handles)
    // Cmd+H — Replace (Monaco handles)

    // Cmd+A — Select All (Monaco handles)

    // F5 — Start Debugging
    if (key === 'f5') {
      e.preventDefault();
      store.setActivePanelTab('debug-console');
      store.togglePanel();
      return;
    }

    // Cmd+Shift+A — Toggle AI Panel
    if (meta && shift && key === 'a') {
      e.preventDefault();
      store.toggleAIPanel();
      return;
    }

    // Escape — Close panels
    if (key === 'escape') {
      if (store.commandPaletteOpen) {
        store.closeCommandPalette();
      }
      if (store.menuOpen) {
        store.setMenuOpen(null);
      }
    }

    // Alt+Up/Down — Move line (Monaco handles)
    // Alt+Shift+Up/Down — Copy line (Monaco handles)
    // Cmd+]/[ — Indent/Outdent (Monaco handles)

    // Cmd+Enter — Insert line below
    // Cmd+Shift+Enter — Insert line above

  }, []);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
