import { useState } from 'react';
import { useStore } from '@/store';
import { GitBranch, Check, ChevronDown, Plus, Minus, History } from 'lucide-react';

export default function SCMView() {
  const store = useStore();
  const currentBranch = useStore(s => s.currentBranch);
  const branches = useStore(s => s.branches);
  const stagedChanges = useStore(s => s.stagedChanges);
  const unstagedChanges = useStore(s => s.unstagedChanges);
  const gitCommits = useStore(s => s.gitCommits);
  const [commitMessage, setCommitMessage] = useState('');
  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const handleCommit = () => {
    if (!commitMessage.trim() || stagedChanges.length === 0) return;
    store.commit(commitMessage.trim());
    setCommitMessage('');
  };

  const statusIcons: Record<string, { char: string; color: string }> = {
    modified: { char: 'M', color: 'var(--git-modified)' },
    added: { char: 'A', color: 'var(--git-added)' },
    deleted: { char: 'D', color: 'var(--git-deleted)' },
    untracked: { char: 'U', color: 'var(--git-untracked)' },
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="sidebar-header justify-between">
        <span>Source Control</span>
      </div>

      {/* Branch selector */}
      <div className="px-3 py-2">
        <button
          className="flex items-center gap-1 vscode-input w-full text-xs cursor-pointer"
          onClick={() => setShowBranchMenu(!showBranchMenu)}
        >
          <GitBranch size={14} />
          <span className="flex-1 text-left">{currentBranch}</span>
          <ChevronDown size={12} />
        </button>
        {showBranchMenu && (
          <div className="mt-1 vscode-dropdown rounded py-1" style={{ background: 'var(--bg-dropdown)' }}>
            {branches.map(b => (
              <div
                key={b}
                className="flex items-center gap-2 px-3 py-1 cursor-pointer text-xs"
                onClick={() => { store.setCurrentBranch(b); setShowBranchMenu(false); }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <GitBranch size={12} />
                <span>{b}</span>
                {b === currentBranch && <Check size={12} className="ml-auto" />}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Message + Commit */}
      <div className="px-3 py-2 space-y-2">
        <textarea
          className="vscode-input w-full text-xs resize-none"
          style={{ minHeight: 36 }}
          placeholder="Message (Ctrl+Enter to commit)"
          value={commitMessage}
          onChange={(e) => setCommitMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.ctrlKey && e.key === 'Enter') handleCommit();
          }}
        />
        <button
          className="vscode-button w-full text-xs flex items-center justify-center gap-1"
          disabled={!commitMessage.trim() || stagedChanges.length === 0}
          style={{ opacity: (!commitMessage.trim() || stagedChanges.length === 0) ? 0.5 : 1 }}
          onClick={handleCommit}
        >
          <Check size={12} /> Commit
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Staged Changes */}
        {stagedChanges.length > 0 && (
          <div className="mt-2">
            <div className="flex items-center gap-1 px-3 py-1 text-xs font-semibold" style={{ color: 'var(--text-secondary)', fontSize: 11, textTransform: 'uppercase' }}>
              <ChevronDown size={12} />
              Staged Changes ({stagedChanges.length})
            </div>
            {stagedChanges.map(c => (
              <div
                key={c.path}
                className="flex items-center gap-2 px-3 py-0.5 cursor-pointer text-xs"
                onClick={() => store.unstageChange(c.path)}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <Minus size={12} style={{ color: 'var(--success-green)', cursor: 'pointer' }} />
                <span style={{ color: statusIcons[c.status]?.color || 'var(--text-primary)', fontWeight: 'bold', fontSize: 10 }}>
                  {statusIcons[c.status]?.char}
                </span>
                <span className="truncate flex-1">{c.path}</span>
              </div>
            ))}
          </div>
        )}

        {/* Changes */}
        {unstagedChanges.length > 0 && (
          <div className="mt-2">
            <div className="flex items-center gap-1 px-3 py-1 text-xs font-semibold" style={{ color: 'var(--text-secondary)', fontSize: 11, textTransform: 'uppercase' }}>
              <ChevronDown size={12} />
              Changes ({unstagedChanges.length})
            </div>
            {unstagedChanges.map(c => (
              <div
                key={c.path}
                className="flex items-center gap-2 px-3 py-0.5 cursor-pointer text-xs"
                onClick={() => store.stageChange(c.path)}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <Plus size={12} style={{ color: 'var(--text-secondary)', cursor: 'pointer' }} />
                <span style={{ color: statusIcons[c.status]?.color || 'var(--text-primary)', fontWeight: 'bold', fontSize: 10 }}>
                  {statusIcons[c.status]?.char}
                </span>
                <span className="truncate flex-1">{c.path}</span>
              </div>
            ))}
          </div>
        )}

        {/* History */}
        <div className="mt-4">
          <div
            className="flex items-center gap-1 px-3 py-1 cursor-pointer text-xs font-semibold"
            style={{ color: 'var(--text-secondary)', fontSize: 11, textTransform: 'uppercase' }}
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? <ChevronDown size={12} /> : <ChevronDown size={12} className="-rotate-90" />}
            <History size={12} />
            History ({gitCommits.length})
          </div>
          {showHistory && gitCommits.map(c => (
            <div
              key={c.hash}
              className="flex items-start gap-2 px-3 py-1 text-xs"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span className="font-mono shrink-0" style={{ color: 'var(--accent-blue)', fontSize: 10 }}>{c.hash}</span>
              <div className="flex-1 min-w-0">
                <div className="truncate" style={{ color: 'var(--text-primary)' }}>{c.message}</div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.author} · {c.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
