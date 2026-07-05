import { X } from 'lucide-react';
import { useStore } from '@/store';

export default function SettingsModal({ onClose }: { onClose: () => void }) {
  const settings = useStore(s => s.editorSettings);
  const updateSettings = useStore(s => s.updateEditorSettings);

  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 10000 }}>
      <div 
        className="w-[400px] max-w-full rounded-lg shadow-xl animate-fade-in flex flex-col"
        style={{ background: 'var(--bg-panel)', color: 'var(--text-primary)', border: '1px solid var(--border-default)' }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border-default)' }}>
          <h2 className="text-sm font-semibold">Editor Settings</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[var(--bg-hover)]">
            <X size={16} />
          </button>
        </div>
        <div className="p-4 flex-1 overflow-y-auto flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-[var(--text-secondary)]">Font Size</label>
            <input 
              type="number" 
              className="px-2 py-1 bg-[var(--bg-input)] border border-[var(--border-default)] rounded outline-none"
              value={settings.fontSize}
              onChange={e => updateSettings({ fontSize: parseInt(e.target.value) || 14 })}
            />
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-xs text-[var(--text-secondary)]">Tab Size</label>
            <input 
              type="number" 
              className="px-2 py-1 bg-[var(--bg-input)] border border-[var(--border-default)] rounded outline-none"
              value={settings.tabSize}
              onChange={e => updateSettings({ tabSize: parseInt(e.target.value) || 2 })}
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-xs text-[var(--text-secondary)]">Word Wrap</label>
            <select 
              className="px-2 py-1 bg-[var(--bg-input)] border border-[var(--border-default)] rounded outline-none"
              value={settings.wordWrap}
              onChange={e => updateSettings({ wordWrap: e.target.value as 'on' | 'off' })}
            >
              <option value="off">Off</option>
              <option value="on">On</option>
            </select>
          </div>

          <div className="flex items-center justify-between mt-2">
            <label className="text-xs text-[var(--text-secondary)]">Minimap Enabled</label>
            <input 
              type="checkbox"
              checked={settings.minimap}
              onChange={e => updateSettings({ minimap: e.target.checked })}
              className="w-4 h-4"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
