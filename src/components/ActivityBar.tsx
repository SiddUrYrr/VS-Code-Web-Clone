import { useStore } from '@/store';
import type { SidebarView } from '@/types';
import {
  Files, Search, GitBranch, BugPlay, Blocks,
  User, Settings
} from 'lucide-react';

const icons: Array<{ view: SidebarView; Icon: typeof Files; label: string }> = [
  { view: 'explorer', Icon: Files, label: 'Explorer' },
  { view: 'search', Icon: Search, label: 'Search' },
  { view: 'scm', Icon: GitBranch, label: 'Source Control' },
  { view: 'debug', Icon: BugPlay, label: 'Run and Debug' },
  { view: 'extensions', Icon: Blocks, label: 'Extensions' },
];

export default function ActivityBar() {
  const sidebarView = useStore(s => s.sidebarView);
  const sidebarVisible = useStore(s => s.sidebarVisible);
  const setSidebarView = useStore(s => s.setSidebarView);
  const unstagedChanges = useStore(s => s.unstagedChanges);
  const stagedChanges = useStore(s => s.stagedChanges);

  const gitCount = unstagedChanges.length + stagedChanges.length;

  return (
    <div
      className="flex flex-col items-center py-2 gap-1"
      style={{
        width: 'var(--activitybar-width)',
        background: 'var(--bg-activitybar)',
        borderRight: '1px solid var(--border-default)',
      }}
    >
      {/* Top icons */}
      {icons.map(({ view, Icon, label }) => {
        const isActive = sidebarVisible && sidebarView === view;
        return (
          <button
            key={view}
            className="relative flex items-center justify-center"
            style={{
              width: 48,
              height: 48,
              color: isActive ? 'var(--text-active)' : 'var(--text-secondary)',
              borderLeft: isActive ? '2px solid var(--accent-blue)' : '2px solid transparent',
            }}
            onClick={() => setSidebarView(view)}
            title={label}
            onMouseEnter={(e) => {
              if (!isActive) e.currentTarget.style.color = 'var(--text-active)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            }}
            onMouseLeave={(e) => {
              if (!isActive) e.currentTarget.style.color = 'var(--text-secondary)';
              e.currentTarget.style.background = 'transparent';
            }}
          >
            <Icon size={24} strokeWidth={isActive ? 2 : 1.5} />
            {view === 'scm' && gitCount > 0 && (
              <span
                className="absolute top-1 right-1 flex items-center justify-center text-white font-bold"
                style={{
                  background: 'var(--warning-orange)',
                  fontSize: 10,
                  minWidth: 16,
                  height: 16,
                  borderRadius: 8,
                  padding: '0 4px',
                }}
              >
                {gitCount}
              </span>
            )}
          </button>
        );
      })}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom icons */}
      <button
        className="flex items-center justify-center"
        style={{ width: 48, height: 48, color: 'var(--text-secondary)' }}
        title="Accounts"
        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-active)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
      >
        <User size={22} />
      </button>
      <button
        className="flex items-center justify-center"
        style={{ width: 48, height: 48, color: 'var(--text-secondary)' }}
        title="Settings"
        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-active)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
      >
        <Settings size={22} />
      </button>
    </div>
  );
}
