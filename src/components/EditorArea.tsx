import React, { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useStore } from '@/store';
import type { Monaco } from '@monaco-editor/react';
import type { EditorSplit } from '@/types';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';

function getLanguageFromName(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript',
    py: 'python', go: 'go', rs: 'rust', java: 'java', cpp: 'cpp', c: 'c',
    h: 'cpp', html: 'html', htm: 'html', css: 'css', scss: 'scss',
    sass: 'sass', less: 'less', md: 'markdown', json: 'json', yaml: 'yaml',
    yml: 'yaml', sql: 'sql', sh: 'shell', bash: 'shell', dockerfile: 'dockerfile',
    vue: 'html', svelte: 'html', astro: 'html', php: 'php', rb: 'ruby',
    xml: 'xml', svg: 'xml',ini: 'ini',toml: 'toml',
  };
  return map[ext] || ext || 'plaintext';
}

function getMonacoTheme(theme: string): string {
  switch (theme) {
    case 'dark': return 'vs-dark';
    case 'light': return 'vs';
    case 'monokai': return 'monokai';
    case 'solarized': return 'solarized-dark';
    case 'github': return 'github';
    default: return 'vs-dark';
  }
}

// Register the app's custom editor themes. Must run on Monaco mount — defining
// them before the instance exists (or in an effect that never re-runs) silently
// leaves monokai/solarized/github unregistered and falls back to vs-dark.
function registerCustomThemes(monaco: Monaco) {
  monaco.editor.defineTheme('monokai', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '75715E', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'F92672' },
      { token: 'identifier', foreground: '66D9EF' },
      { token: 'string', foreground: 'E6DB74' },
      { token: 'number', foreground: 'AE81FF' },
      { token: 'type', foreground: '66D9EF', fontStyle: 'italic' },
    ],
    colors: {
      'editor.background': '#272822',
      'editor.lineHighlightBackground': '#3E3D32',
    },
  });

  monaco.editor.defineTheme('solarized-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '586E75', fontStyle: 'italic' },
      { token: 'keyword', foreground: '859900' },
      { token: 'identifier', foreground: '268BD2' },
      { token: 'string', foreground: '2AA198' },
      { token: 'number', foreground: 'D33682' },
    ],
    colors: {
      'editor.background': '#002B36',
      'editor.lineHighlightBackground': '#073642',
    },
  });

  monaco.editor.defineTheme('github', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6E7781', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'CF222E' },
      { token: 'identifier', foreground: '24292F' },
      { token: 'string', foreground: '0A3069' },
      { token: 'number', foreground: '0550AE' },
    ],
    colors: {
      'editor.background': '#FFFFFF',
      'editor.lineHighlightBackground': '#F6F8FA',
    },
  });
}

function EditorSplitView({ split, monacoRef, theme }: { split: EditorSplit; monacoRef: React.RefObject<Monaco | null>; theme: string }) {
  const openTabs = useStore(s => s.openTabs);
  const editorSettings = useStore(s => s.editorSettings);
  const editorSplits = useStore(s => s.editorSplits);
  const activeSplitId = useStore(s => s.activeSplitId);
  const findFile = useStore(s => s.findFile);
  const updateFileContent = useStore(s => s.updateFileContent);
  const setTabDirty = useStore(s => s.setTabDirty);
  const setActiveTab = useStore(s => s.setActiveTab);
  const setActiveSplit = useStore(s => s.setActiveSplit);
  const closeTab = useStore(s => s.closeTab);
  const splitEditor = useStore(s => s.splitEditor);
  const closeSplit = useStore(s => s.closeSplit);
  const showContextMenu = useStore(s => s.showContextMenu);
  const activeTabId = split.activeTabId;

  const splitTabs = openTabs.filter(t => split.tabs.includes(t.id));
  const activeTab = splitTabs.find(t => t.id === activeTabId);
  const activeFile = activeTab ? findFile(activeTab.path) : null;

  const handleEditorMount = (monaco: Monaco) => {
    monacoRef.current = monaco;
    registerCustomThemes(monaco);
  };

  const handleChange = (value: string | undefined) => {
    if (activeTab && value !== undefined) {
      updateFileContent(activeTab.path, value);
      setTabDirty(activeTab.id, true);
    }
  };

  const handleTabContextMenu = (e: React.MouseEvent, tabId: string) => {
    e.preventDefault();
    showContextMenu(e.clientX, e.clientY, [
      { label: 'Close', action: () => closeTab(tabId) },
      { label: 'Close Others', action: () => {
          splitTabs.forEach(t => { if (t.id !== tabId) closeTab(t.id); });
      }},
      { separator: true },
      { label: 'Split Right', action: () => splitEditor('right') },
      { separator: true },
      { label: 'Close Split', action: () => closeSplit(split.id), disabled: editorSplits.length <= 1 }
    ]);
  };

  return (
    <div className="flex flex-col h-full w-full" style={{ background: 'var(--bg-editor)' }} onClick={() => setActiveSplit(split.id)}>
      {/* Tab Bar */}
      <div className="flex items-center overflow-hidden" style={{ height: 'var(--tab-height)', background: 'var(--bg-tab-inactive)' }}>
        <div className="flex overflow-x-auto w-full">
          {splitTabs.length === 0 ? (
            <div className="flex items-center px-4 text-xs text-[var(--text-muted)] h-full">Empty Split</div>
          ) : splitTabs.map(tab => {
            const isActive = tab.id === activeTabId;
            return (
              <div
                key={tab.id}
                className={`editor-tab ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                onContextMenu={(e) => handleTabContextMenu(e, tab.id)}
              >
                <span className="truncate">{tab.name}</span>
                {tab.isDirty && <span className="dirty-indicator" />}
                <button
                  className="tab-close"
                  onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}
                >
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 8.707l3.646 3.647.708-.707L8.707 8l3.647-3.646-.707-.708L8 7.293 4.354 3.646l-.707.708L7.293 8l-3.646 3.646.707.708L8 8.707z"/>
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 min-h-0 relative">
        {activeTab && activeFile ? (
          <Editor
            key={activeTab.id}
            height="100%"
            language={getLanguageFromName(activeTab.name)}
            value={activeFile.content || ''}
            theme={getMonacoTheme(theme)}
            onChange={handleChange}
            onMount={(_editor, monaco) => handleEditorMount(monaco)}
            options={{
              fontFamily: "'Cascadia Code', Consolas, 'Courier New', monospace",
              fontSize: editorSettings.fontSize,
              lineNumbers: 'on',
              minimap: { enabled: editorSettings.minimap },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              wordWrap: editorSettings.wordWrap,
              tabSize: editorSettings.tabSize,
              insertSpaces: true,
              renderWhitespace: 'selection',
              bracketPairColorization: { enabled: true },
              guides: { bracketPairs: true },
              suggestOnTriggerCharacters: true,
              quickSuggestions: true,
              formatOnPaste: true,
              formatOnType: true,
              folding: true,
              foldingStrategy: 'indentation',
              autoIndent: 'advanced',
              matchBrackets: 'always',
              multiCursorModifier: 'ctrlCmd',
              readOnly: false,
              renderLineHighlight: 'all',
              lineHeight: 22,
              padding: { top: 8 },
              scrollbar: {
                useShadows: false,
                verticalHasArrows: false,
                horizontalHasArrows: false,
                vertical: 'auto',
                horizontal: 'auto',
              },
            }}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full" style={{ color: 'var(--text-secondary)' }}>
            {editorSplits.length === 1 ? (
              <>
                <svg width="120" height="120" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3">
                  <path d="M30 70L10 50L30 30" />
                  <path d="M70 30L90 50L70 70" />
                  <line x1="40" y1="80" x2="60" y2="20" />
                </svg>
                <p className="mt-4 text-sm">Select a file to start editing</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>Use Cmd+P to quickly open files</p>
              </>
            ) : (
              <button className="px-4 py-2 bg-[var(--bg-dropdown)] rounded hover:bg-[var(--bg-hover)]" onClick={() => closeSplit(split.id)}>
                Close Empty Split
              </button>
            )}
          </div>
        )}
        {/* Split focus indicator */}
        {editorSplits.length > 1 && activeSplitId === split.id && (
          <div className="absolute inset-0 pointer-events-none border-2 border-[var(--accent-blue)] opacity-20"></div>
        )}
      </div>
    </div>
  );
}

export default function EditorArea() {
  const editorSplits = useStore(s => s.editorSplits);
  const theme = useStore(s => s.theme);
  const saveActiveFile = useStore(s => s.saveActiveFile);
  const monacoRef = useRef<Monaco | null>(null);

  // Custom themes are registered on Monaco mount (see registerCustomThemes),
  // so no post-mount effect is needed here.

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        saveActiveFile();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [saveActiveFile]);

  return (
    <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
      {editorSplits.map((split, i) => (
        <React.Fragment key={split.id}>
          {i > 0 && <ResizableHandle className="bg-transparent hover:bg-[var(--accent-blue)] active:bg-[var(--accent-blue)] w-1" />}
          <ResizablePanel minSize="10%">
            <EditorSplitView split={split} monacoRef={monacoRef} theme={theme} />
          </ResizablePanel>
        </React.Fragment>
      ))}
    </ResizablePanelGroup>
  );
}
