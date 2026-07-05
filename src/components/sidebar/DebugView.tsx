import { useState } from 'react';
import { useStore } from '@/store';
import { Play, ChevronDown, ChevronRight, Bug, Settings, Square, SkipForward } from 'lucide-react';

const mockVariables = [
  { scope: 'Local', vars: [
    { name: 'count', type: 'number', value: '0' },
    { name: 'name', type: 'string', value: '"App"' },
    { name: 'items', type: 'Array', value: '[]' },
  ]},
  { scope: 'Global', vars: [
    { name: 'window', type: 'Window', value: '{...}' },
    { name: 'document', type: 'Document', value: '{...}' },
  ]},
];

const mockLaunchConfigs = [
  { name: 'Launch Chrome', type: 'chrome' },
  { name: 'Launch Node.js', type: 'node' },
  { name: 'Attach to Process', type: 'node' },
];

export default function DebugView() {
  const [selectedConfig, setSelectedConfig] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['variables', 'watch', 'callstack']));
  const [watchExpressions, setWatchExpressions] = useState<string[]>(['count * 2', 'name.length']);
  const [watchInput, setWatchInput] = useState('');

  const toggleSection = (name: string) => {
    const s = new Set(expandedSections);
    if (s.has(name)) s.delete(name); else s.add(name);
    setExpandedSections(s);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="sidebar-header justify-between">
        <span>Run and Debug</span>
      </div>

      {/* Launch config + Run button */}
      <div className="px-3 py-2 flex items-center gap-2">
        <select
          className="vscode-input flex-1 text-xs"
          value={selectedConfig}
          onChange={(e) => setSelectedConfig(Number(e.target.value))}
        >
          {mockLaunchConfigs.map((c, i) => (
            <option key={i} value={i}>{c.name}</option>
          ))}
        </select>
        {!isRunning ? (
          <button
            className="p-1.5 rounded"
            style={{ background: 'var(--success-green)', color: 'white' }}
            onClick={() => { setIsRunning(true); useStore.getState().setActivePanelTab('debug-console'); useStore.getState().togglePanel(); }}
          >
            <Play size={14} fill="white" />
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded" style={{ background: 'var(--error-red)', color: 'white' }} onClick={() => setIsRunning(false)}>
              <Square size={14} fill="white" />
            </button>
            <button className="p-1.5 rounded" style={{ background: 'var(--bg-input)', color: 'var(--text-primary)' }}>
              <SkipForward size={14} />
            </button>
          </div>
        )}
        <button className="p-1 rounded hover:bg-white/10">
          <Settings size={14} />
        </button>
      </div>

      {isRunning && (
        <div className="px-3 py-1 text-xs flex items-center gap-1" style={{ color: 'var(--success-green)' }}>
          <span className="w-2 h-2 rounded-full inline-block" style={{ background: 'var(--success-green)', animation: 'pulse 1.5s infinite' }} />
          Debugging active
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {/* Variables */}
        <div>
          <button
            className="flex items-center gap-1 w-full px-3 py-1 text-xs"
            style={{ color: 'var(--text-secondary)', fontSize: 11, textTransform: 'uppercase', fontWeight: 600 }}
            onClick={() => toggleSection('variables')}
          >
            {expandedSections.has('variables') ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            Variables
          </button>
          {expandedSections.has('variables') && mockVariables.map(scope => (
            <div key={scope.scope}>
              <div className="px-6 py-0.5 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>{scope.scope}</div>
              {scope.vars.map(v => (
                <div
                  key={v.name}
                  className="flex items-center gap-2 px-6 py-0.5 text-xs cursor-pointer"
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <span style={{ color: 'var(--accent-blue)' }}>{v.name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>({v.type})</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{v.value}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Watch */}
        <div className="mt-2">
          <button
            className="flex items-center gap-1 w-full px-3 py-1 text-xs"
            style={{ color: 'var(--text-secondary)', fontSize: 11, textTransform: 'uppercase', fontWeight: 600 }}
            onClick={() => toggleSection('watch')}
          >
            {expandedSections.has('watch') ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            Watch
          </button>
          {expandedSections.has('watch') && (
            <div className="px-3">
              {watchExpressions.map((expr, i) => (
                <div key={i} className="flex items-center gap-2 py-0.5 text-xs">
                  <span style={{ color: 'var(--text-secondary)' }}>{expr}</span>
                  <span style={{ color: 'var(--text-muted)' }}>—</span>
                </div>
              ))}
              <input
                className="vscode-input w-full text-xs mt-1"
                placeholder="+ Add expression"
                value={watchInput}
                onChange={(e) => setWatchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && watchInput.trim()) {
                    setWatchExpressions([...watchExpressions, watchInput.trim()]);
                    setWatchInput('');
                  }
                }}
              />
            </div>
          )}
        </div>

        {/* Call Stack */}
        <div className="mt-2">
          <button
            className="flex items-center gap-1 w-full px-3 py-1 text-xs"
            style={{ color: 'var(--text-secondary)', fontSize: 11, textTransform: 'uppercase', fontWeight: 600 }}
            onClick={() => toggleSection('callstack')}
          >
            {expandedSections.has('callstack') ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
            Call Stack
          </button>
          {expandedSections.has('callstack') && (
            <div className="px-3">
              {['App (src/App.tsx:6)', 'render (react-dom:1234)', '(anonymous) (src/main.tsx:7)'].map((frame, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 py-0.5 text-xs cursor-pointer"
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  {i === 0 ? <Bug size={12} style={{ color: 'var(--accent-blue)' }} /> : <span className="w-3" />}
                  <span className="truncate">{frame}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
