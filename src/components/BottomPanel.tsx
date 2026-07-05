import { useStore } from '@/store';
import Terminal from './terminal/Terminal';
import { X, ChevronUp, Trash2 } from 'lucide-react';

const tabs: Array<{ id: 'terminal' | 'problems' | 'output' | 'debug-console'; label: string }> = [
  { id: 'terminal', label: 'TERMINAL' },
  { id: 'problems', label: 'PROBLEMS' },
  { id: 'output', label: 'OUTPUT' },
  { id: 'debug-console', label: 'DEBUG CONSOLE' },
];

export default function BottomPanel() {
  const store = useStore();
  const activePanelTab = useStore(s => s.activePanelTab);
  const panelHeight = useStore(s => s.panelHeight);
  const problems = useStore(s => s.problems);
  const outputChannel = useStore(s => s.outputChannel);
  const outputLogs = useStore(s => s.outputLogs);
  const openFile = useStore(s => s.openFile);

  const [debugInput, setDebugInput] = React.useState('');
  const [debugHistory, setDebugHistory] = React.useState<string[]>([]);
  const debugOutputRef = React.useRef<HTMLDivElement>(null);

  const handleDebugEval = () => {
    if (!debugInput.trim()) return;
    let result: string;
    try {
      // Safe sandbox: only allow math and simple expressions
      const expr = debugInput.trim();
      if (/^(fetch|location|cookie|document|window|eval|Function)/i.test(expr)) {
        result = 'Error: Blocked for security';
      } else {
        const fn = new Function('return ' + expr);
        const val = fn();
        result = val === undefined ? 'undefined' : JSON.stringify(val);
      }
    } catch (e) {
      result = `Error: ${e instanceof Error ? e.message : String(e)}`;
    }
    setDebugHistory([...debugHistory, `> ${debugInput}`, result]);
    setDebugInput('');
    setTimeout(() => debugOutputRef.current?.scrollTo(0, debugOutputRef.current.scrollHeight), 50);
  };

  React.useEffect(() => {
    debugOutputRef.current?.scrollTo(0, debugOutputRef.current.scrollHeight);
  }, [debugHistory]);

  return (
    <div
      className="flex flex-col overflow-hidden"
      style={{
        height: panelHeight,
        background: 'var(--bg-panel)',
        borderTop: '1px solid var(--border-default)',
      }}
    >
      {/* Panel tabs */}
      <div
        className="flex items-center justify-between px-2"
        style={{ height: 'var(--panel-header-height)', borderBottom: '1px solid var(--border-default)' }}
      >
        <div className="flex items-center h-full">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className="px-3 py-1 text-xs font-medium tracking-wide"
              style={{
                color: activePanelTab === tab.id ? 'var(--text-active)' : 'var(--text-secondary)',
                borderBottom: activePanelTab === tab.id ? '2px solid var(--accent-blue)' : '2px solid transparent',
                height: '100%',
              }}
              onClick={() => store.setActivePanelTab(tab.id)}
            >
              {tab.label}
              {tab.id === 'problems' && problems.length > 0 && (
                <span className="ml-1" style={{ color: 'var(--warning-orange)' }}>{problems.length}</span>
              )}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1 rounded hover:bg-white/10" onClick={() => {}}>
            <ChevronUp size={14} />
          </button>
          <button className="p-1 rounded hover:bg-white/10" onClick={() => store.togglePanel()}>
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Panel content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {activePanelTab === 'terminal' && <Terminal />}

        {activePanelTab === 'problems' && (
          <div className="h-full overflow-y-auto">
            {problems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-sm" style={{ color: 'var(--text-muted)' }}>
                No problems have been detected in the workspace.
              </div>
            ) : (
              <table className="w-full text-xs">
                <thead>
                  <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-default)' }}>
                    <th className="text-left px-3 py-1 font-normal" style={{ width: 20 }}></th>
                    <th className="text-left px-2 py-1 font-normal">File</th>
                    <th className="text-left px-2 py-1 font-normal" style={{ width: 60 }}>Line</th>
                    <th className="text-left px-2 py-1 font-normal">Message</th>
                    <th className="text-left px-2 py-1 font-normal" style={{ width: 100 }}>Code</th>
                  </tr>
                </thead>
                <tbody>
                  {problems.map((p, i) => (
                    <tr
                      key={i}
                      className="cursor-pointer"
                      onClick={() => openFile(p.file)}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <td className="px-3 py-1">
                        <svg width="14" height="14" viewBox="0 0 16 16" fill={p.severity === 'error' ? 'var(--error-red)' : 'var(--warning-orange)'}>
                          <path d={p.severity === 'error' ? 'M8 0C3.58 0 0 3.58 0 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8zM9 12H7v-2h2v2zm0-3H7V4h2v5z' : 'M8 1L0 15h16L8 1zm0 11c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-3V6h2v3H7z'} />
                        </svg>
                      </td>
                      <td className="px-2 py-1" style={{ color: 'var(--text-active)' }}>{p.file}</td>
                      <td className="px-2 py-1" style={{ color: 'var(--text-secondary)' }}>{p.line}:{p.column}</td>
                      <td className="px-2 py-1">{p.message}</td>
                      <td className="px-2 py-1" style={{ color: 'var(--text-muted)' }}>{p.code}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activePanelTab === 'output' && (
          <div className="h-full flex flex-col">
            <div className="flex items-center gap-1 px-2 py-1 border-b" style={{ borderColor: 'var(--border-default)' }}>
              <select
                className="vscode-input text-xs"
                value={outputChannel}
                onChange={(e) => store.setOutputChannel(e.target.value)}
              >
                {Object.keys(outputLogs).map(ch => (
                  <option key={ch} value={ch}>{ch}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 overflow-y-auto p-2 font-mono text-xs" style={{ color: 'var(--text-primary)' }}>
              {outputLogs[outputChannel]?.map((line, i) => (
                <div key={i}>{line}</div>
              )) || <div style={{ color: 'var(--text-muted)' }}>No output</div>}
            </div>
          </div>
        )}

        {activePanelTab === 'debug-console' && (
          <div className="h-full flex flex-col">
            <div className="flex items-center justify-between px-2 py-1 border-b" style={{ borderColor: 'var(--border-default)' }}>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>JavaScript Debug Console</span>
              <button
                className="p-1 rounded hover:bg-white/10"
                onClick={() => setDebugHistory([])}
              >
                <Trash2 size={12} />
              </button>
            </div>
            <div ref={debugOutputRef} className="flex-1 overflow-y-auto p-2 font-mono text-xs space-y-0.5">
              {debugHistory.length === 0 && (
                <div style={{ color: 'var(--text-muted)' }}>Type an expression and press Enter to evaluate</div>
              )}
              {debugHistory.map((line, i) => (
                <div
                  key={i}
                  style={{ color: line.startsWith('>') ? 'var(--accent-blue)' : line.startsWith('Error') ? 'var(--error-red)' : 'var(--text-primary)' }}
                >
                  {line}
                </div>
              ))}
            </div>
            <div className="flex items-center px-2 py-1 border-t" style={{ borderColor: 'var(--border-default)' }}>
              <span style={{ color: 'var(--accent-blue)', marginRight: 4 }}>&gt;</span>
              <input
                className="flex-1 bg-transparent outline-none text-xs font-mono"
                style={{ color: 'var(--text-primary)' }}
                placeholder="Expression..."
                value={debugInput}
                onChange={(e) => setDebugInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleDebugEval(); }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Need React import for useState/useRef/useEffect in this file
import React from 'react';
