import { useState } from 'react';
import { useStore } from '@/store';
import { GitBranch, AlertTriangle, Info, Bell } from 'lucide-react';

const languages = [
  'TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'Java',
  'C++', 'HTML', 'CSS', 'Markdown', 'JSON', 'YAML',
  'SQL', 'Shell', 'Dockerfile', 'Ruby', 'PHP',
];

const encodings = ['UTF-8', 'UTF-16', 'ISO-8859-1', 'Windows-1252'];
const lineEndings = ['LF', 'CRLF'];

export default function StatusBar() {
  const store = useStore();
  const currentBranch = useStore(s => s.currentBranch);
  const branches = useStore(s => s.branches);
  const problems = useStore(s => s.problems);
  const openTabs = useStore(s => s.openTabs);
  const activeTabId = useStore(s => s.activeTabId);
  const activePanelTab = useStore(s => s.activePanelTab);
  const panelVisible = useStore(s => s.panelVisible);

  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showEncodingMenu, setShowEncodingMenu] = useState(false);
  const [showLineEndingMenu, setShowLineEndingMenu] = useState(false);

  const warnings = problems.filter(p => p.severity === 'warning').length;
  const errors = problems.filter(p => p.severity === 'error').length;

  const activeTab = openTabs.find(t => t.id === activeTabId);
  const activeLang = activeTab?.language
    ? activeTab.language.charAt(0).toUpperCase() + activeTab.language.slice(1)
    : 'TypeScript';

  return (
    <div
      className="flex items-center justify-between select-none"
      style={{
        height: 'var(--statusbar-height)',
        background: 'var(--bg-statusbar)',
        color: 'white',
      }}
    >
      {/* Left */}
      <div className="flex items-center h-full">
        {/* Branch */}
        <div
          className="statusbar-item relative"
          onClick={() => setShowBranchMenu(!showBranchMenu)}
        >
          <GitBranch size={14} />
          <span>{currentBranch}</span>
          {showBranchMenu && (
            <div
              className="absolute left-0 bottom-full mb-1 vscode-dropdown rounded py-1"
              style={{ minWidth: 180, background: 'var(--bg-dropdown)' }}
              onMouseLeave={() => setShowBranchMenu(false)}
            >
              {branches.map(b => (
                <div
                  key={b}
                  className="flex items-center gap-2 px-3 py-1 cursor-pointer text-xs"
                  style={{ color: 'var(--text-primary)' }}
                  onClick={() => { store.setCurrentBranch(b); setShowBranchMenu(false); }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <GitBranch size={12} />
                  <span>{b}</span>
                  {b === currentBranch && (
                    <svg className="ml-auto" width="12" height="12" viewBox="0 0 16 16" fill="var(--accent-blue)">
                      <path d="M6 12l-4-4 1.41-1.41L6 9.17l7.59-7.59L15 3l-9 9z"/>
                    </svg>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Problems indicator */}
        <div
          className="statusbar-item"
          onClick={() => {
            if (panelVisible && activePanelTab === 'problems') {
              store.togglePanel();
            } else {
              store.setActivePanelTab('problems');
            }
          }}
        >
          <AlertTriangle size={14} />
          <span>{warnings}</span>
          <Info size={14} className="ml-2" />
          <span>{errors}</span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center h-full">
        {/* Cursor position (placeholder) */}
        <div className="statusbar-item">
          <span>Ln 1, Col 1</span>
        </div>

        {/* Encoding */}
        <div
          className="statusbar-item relative"
          onClick={() => setShowEncodingMenu(!showEncodingMenu)}
        >
          <span>UTF-8</span>
          {showEncodingMenu && (
            <div
              className="absolute right-0 bottom-full mb-1 vscode-dropdown rounded py-1"
              style={{ minWidth: 120 }}
              onMouseLeave={() => setShowEncodingMenu(false)}
            >
              {encodings.map(e => (
                <div
                  key={e}
                  className="px-3 py-1 cursor-pointer text-xs"
                  style={{ color: 'var(--text-primary)' }}
                  onClick={() => setShowEncodingMenu(false)}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  {e}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Line ending */}
        <div
          className="statusbar-item relative"
          onClick={() => setShowLineEndingMenu(!showLineEndingMenu)}
        >
          <span>LF</span>
          {showLineEndingMenu && (
            <div
              className="absolute right-0 bottom-full mb-1 vscode-dropdown rounded py-1"
              style={{ minWidth: 80 }}
              onMouseLeave={() => setShowLineEndingMenu(false)}
            >
              {lineEndings.map(le => (
                <div
                  key={le}
                  className="px-3 py-1 cursor-pointer text-xs"
                  style={{ color: 'var(--text-primary)' }}
                  onClick={() => setShowLineEndingMenu(false)}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  {le}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Language */}
        <div
          className="statusbar-item relative"
          onClick={() => setShowLangMenu(!showLangMenu)}
        >
          <span>{activeLang}</span>
          {showLangMenu && (
            <div
              className="absolute right-0 bottom-full mb-1 vscode-dropdown rounded py-1"
              style={{ minWidth: 160, maxHeight: 300, overflowY: 'auto' }}
              onMouseLeave={() => setShowLangMenu(false)}
            >
              {languages.map(lang => (
                <div
                  key={lang}
                  className="px-3 py-1 cursor-pointer text-xs"
                  style={{ color: 'var(--text-primary)' }}
                  onClick={() => setShowLangMenu(false)}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  {lang}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Prettier */}
        <div
          className="statusbar-item"
          onClick={() => store.showToast('Formatted with Prettier')}
        >
          <span>Prettier</span>
        </div>

        {/* Bell */}
        <div className="statusbar-item">
          <Bell size={14} />
        </div>
      </div>
    </div>
  );
}
