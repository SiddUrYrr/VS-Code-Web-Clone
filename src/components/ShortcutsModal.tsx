import { X } from 'lucide-react';

export default function ShortcutsModal({ onClose }: { onClose: () => void }) {
  const shortcuts = [
    { key: 'Ctrl + Shift + P', desc: 'Command Palette' },
    { key: 'Ctrl + P', desc: 'Quick Open File' },
    { key: 'Ctrl + S', desc: 'Save Active File' },
    { key: 'Ctrl + Shift + S', desc: 'Save As...' },
    { key: 'Ctrl + N', desc: 'New File' },
    { key: 'Ctrl + B', desc: 'Toggle Sidebar' },
    { key: 'Ctrl + J', desc: 'Toggle Bottom Panel' },
    { key: 'Ctrl + `', desc: 'Toggle Terminal' },
    { key: 'Ctrl + Shift + A', desc: 'Toggle AI Panel' },
    { key: 'F5', desc: 'Start Debugging' },
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 10000 }}>
      <div 
        className="w-[500px] max-w-full rounded-lg shadow-xl animate-fade-in flex flex-col"
        style={{ background: 'var(--bg-panel)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border-default)' }}>
          <h2 className="text-sm font-semibold">Keyboard Shortcuts</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[var(--bg-hover)]">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 flex-1 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            {shortcuts.map(s => (
              <div key={s.key} className="flex justify-between items-center py-2 border-b border-dashed" style={{ borderColor: 'var(--border-light)' }}>
                <span className="text-xs text-[var(--text-secondary)]">{s.desc}</span>
                <kbd className="px-2 py-1 text-[10px] font-mono rounded" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-default)' }}>
                  {s.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
