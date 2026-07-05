import { useEffect } from 'react';
import { useStore } from '@/store';
import type { FileNode } from '@/types';
import TitleBar from '@/components/TitleBar';
import ActivityBar from '@/components/ActivityBar';
import Sidebar from '@/components/Sidebar';
import EditorArea from '@/components/EditorArea';
import StatusBar from '@/components/StatusBar';
import BottomPanel from '@/components/BottomPanel';
import CommandPalette from '@/components/CommandPalette';
import ContextMenu from '@/components/ContextMenu';
import AIPanel from '@/components/AIPanel';
import SettingsModal from '@/components/SettingsModal';
import ShortcutsModal from '@/components/ShortcutsModal';
import { useKeyboard } from '@/hooks/useKeyboard';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { Toaster } from 'sonner';

function App() {
  const theme = useStore(s => s.theme);
  const sidebarVisible = useStore(s => s.sidebarVisible);
  const panelVisible = useStore(s => s.panelVisible);
  const aiPanelOpen = useStore(s => s.aiPanelOpen);
  const initStore = useStore(s => s.initStore);
  const commandPaletteOpen = useStore(s => s.commandPaletteOpen);
  const settingsModalOpen = useStore(s => s.settingsModalOpen);
  const shortcutsModalOpen = useStore(s => s.shortcutsModalOpen);
  const setSettingsModalOpen = useStore(s => s.setSettingsModalOpen);
  const setShortcutsModalOpen = useStore(s => s.setShortcutsModalOpen);
  
  const contextMenu = useStore(s => s.contextMenu);
  const closeContextMenu = useStore(s => s.closeContextMenu);

  // Initialize from IndexedDB
  useEffect(() => {
    initStore();
  }, [initStore]);

  // Set theme on body
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  // Close context menu on click anywhere
  useEffect(() => {
    if (contextMenu) {
      const handler = () => closeContextMenu();
      document.addEventListener('click', handler);
      document.addEventListener('scroll', handler, true);
      return () => {
        document.removeEventListener('click', handler);
        document.removeEventListener('scroll', handler, true);
      };
    }
  }, [contextMenu, closeContextMenu]);

  useKeyboard();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const items = e.dataTransfer.items;
    if (!items) return;
    
    // Convert a FileSystemEntry to a virtual file/folder structure
    const parseEntry = async (entry: FileSystemEntry, basePath: string = ''): Promise<FileNode> => {
      return new Promise((resolve) => {
        if (entry.isFile) {
          (entry as FileSystemFileEntry).file((file: File) => {
            const reader = new FileReader();
            reader.onload = (e) => {
              const content = e.target?.result as string;
              resolve({
                name: entry.name,
                path: `${basePath}/${entry.name}`,
                type: 'file',
                content,
                language: entry.name.split('.').pop() || 'plaintext'
              });
            };
            reader.readAsText(file);
          });
        } else {
          const dirReader = (entry as FileSystemDirectoryEntry).createReader();
          dirReader.readEntries(async (entries: FileSystemEntry[]) => {
            const children = await Promise.all(entries.map(e => parseEntry(e, `${basePath}/${entry.name}`)));
            resolve({
              name: entry.name,
              path: `${basePath}/${entry.name}`,
              type: 'directory',
              children,
              collapsed: false
            });
          });
        }
      });
    };

    const s = useStore.getState();
    const fs = { ...s.fileSystem };
    fs.children = fs.children || [];
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        const entry = item.webkitGetAsEntry();
        if (entry) {
          const node = await parseEntry(entry, '');
          // Merge node into root
          const existingIdx = fs.children.findIndex(c => c.name === node.name);
          if (existingIdx >= 0) {
            fs.children[existingIdx] = node;
          } else {
            fs.children.push(node);
          }
        }
      }
    }
    useStore.setState({ fileSystem: fs });
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden" style={{ background: 'var(--bg-editor)', color: 'var(--text-primary)' }}>
      {/* Title Bar + Menu Bar */}
      <TitleBar />

      <div 
        className="flex flex-1 overflow-hidden"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        {/* Activity Bar */}
        <ActivityBar />

        <ResizablePanelGroup orientation="horizontal">
          {/* Sidebar */}
          {sidebarVisible && (
            <>
              <ResizablePanel defaultSize="20%" minSize="15%" maxSize="40%" className="border-r border-[var(--border-default)]">
                <Sidebar />
              </ResizablePanel>
              <ResizableHandle className="bg-transparent hover:bg-[var(--accent-blue)] active:bg-[var(--accent-blue)] w-1" />
            </>
          )}

          {/* Center: Editor + Bottom Panel */}
          <ResizablePanel>
            <ResizablePanelGroup orientation="vertical">
              <ResizablePanel>
                <ResizablePanelGroup orientation="horizontal">
                  <ResizablePanel>
                    <EditorArea />
                  </ResizablePanel>
                  
                  {/* AI Panel (right sidebar) */}
                  {aiPanelOpen && (
                    <>
                      <ResizableHandle className="bg-transparent hover:bg-[var(--accent-blue)] active:bg-[var(--accent-blue)] w-1" />
                      <ResizablePanel defaultSize="30%" minSize="20%" maxSize="50%" className="border-l border-[var(--border-default)]">
                        <AIPanel />
                      </ResizablePanel>
                    </>
                  )}
                </ResizablePanelGroup>
              </ResizablePanel>

              {/* Bottom Panel */}
              {panelVisible && (
                <>
                  <ResizableHandle className="bg-transparent hover:bg-[var(--accent-blue)] active:bg-[var(--accent-blue)] h-1" />
                  <ResizablePanel defaultSize="25%" minSize="10%" maxSize="50%" className="border-t border-[var(--border-default)]">
                    <BottomPanel />
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Status Bar */}
      <StatusBar />

      {/* Overlays */}
      {commandPaletteOpen && <CommandPalette />}
      {contextMenu && <ContextMenu {...contextMenu} onClose={closeContextMenu} />}
      {settingsModalOpen && <SettingsModal onClose={() => setSettingsModalOpen(false)} />}
      {shortcutsModalOpen && <ShortcutsModal onClose={() => setShortcutsModalOpen(false)} />}

      {/* Toast */}
      <Toaster theme={theme as 'light' | 'dark'} />
    </div>
  );
}

export default App;
