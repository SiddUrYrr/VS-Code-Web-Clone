import { useState, useCallback } from 'react';
import { useStore } from '@/store';
import { Search, Replace, CaseSensitive, WholeWord, Regex, ChevronRight, ChevronDown } from 'lucide-react';

interface SearchResult {
  file: string;
  line: number;
  text: string;
  match: string;
}

export default function SearchView() {
  const [query, setQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [showReplace, setShowReplace] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());

  const store = useStore();

  const performSearch = useCallback((q: string) => {
    if (!q.trim()) { setResults([]); return; }

    const fs = useStore.getState().fileSystem;
    const allResults: SearchResult[] = [];

    function searchNode(node: typeof fs) {
      if (node.type === 'file' && node.content) {
        const lines = node.content.split('\n');
        const searchLower = matchCase ? q : q.toLowerCase();
        lines.forEach((line, idx) => {
          const checkLine = matchCase ? line : line.toLowerCase();
          if (checkLine.includes(searchLower)) {
            const matchStart = checkLine.indexOf(searchLower);
            allResults.push({
              file: node.path,
              line: idx + 1,
              text: line.trim(),
              match: line.slice(matchStart, matchStart + q.length),
            });
          }
        });
      }
      if (node.children) node.children.forEach(searchNode);
    }
    searchNode(fs);
    setResults(allResults);
  }, [matchCase]);

  const handleSearch = (val: string) => {
    setQuery(val);
    const timeout = setTimeout(() => performSearch(val), 300);
    return () => clearTimeout(timeout);
  };

  const groupedResults = results.reduce((acc, r) => {
    if (!acc[r.file]) acc[r.file] = [];
    acc[r.file].push(r);
    return acc;
  }, {} as Record<string, SearchResult[]>);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="sidebar-header">Search</div>

      <div className="px-3 py-2 space-y-2">
        {/* Search input */}
        <div className="flex items-center gap-1">
          <Search size={14} style={{ color: 'var(--text-secondary)' }} />
          <input
            className="vscode-input flex-1 text-xs"
            placeholder="Search"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
          />
          <button className="p-1 rounded" onClick={() => setShowReplace(!showReplace)}>
            {showReplace ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>

        {/* Replace input */}
        {showReplace && (
          <div className="flex items-center gap-1">
            <Replace size={14} style={{ color: 'var(--text-secondary)' }} />
            <input
              className="vscode-input flex-1 text-xs"
              placeholder="Replace"
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
            />
            <button className="vscode-button text-xs" onClick={() => store.showToast(`Replaced ${results.length} occurrences`)}>
              All
            </button>
          </div>
        )}

        {/* Toggle buttons */}
        <div className="flex items-center gap-1">
          {[
            { icon: CaseSensitive, active: matchCase, onClick: () => setMatchCase(!matchCase), title: 'Match Case' },
            { icon: WholeWord, active: wholeWord, onClick: () => setWholeWord(!wholeWord), title: 'Match Whole Word' },
            { icon: Regex, active: useRegex, onClick: () => setUseRegex(!useRegex), title: 'Use Regular Expression' },
          ].map(({ icon: Icon, active, onClick, title }) => (
            <button
              key={title}
              className="p-1 rounded"
              style={{
                background: active ? 'var(--accent-blue)' : 'transparent',
                color: active ? 'white' : 'var(--text-secondary)',
              }}
              onClick={onClick}
              title={title}
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {Object.entries(groupedResults).map(([file, fileResults]) => (
          <div key={file}>
            <div
              className="flex items-center gap-1 px-3 py-1 cursor-pointer text-xs"
              style={{ color: 'var(--text-active)' }}
              onClick={() => {
                const eps = new Set(expandedFiles);
                if (eps.has(file)) eps.delete(file); else eps.add(file);
                setExpandedFiles(eps);
              }}
            >
              {expandedFiles.has(file) ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              <span className="truncate flex-1">{file}</span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{fileResults.length}</span>
            </div>
            {expandedFiles.has(file) && fileResults.map((r, i) => (
              <div
                key={i}
                className="flex items-start gap-2 px-3 py-0.5 cursor-pointer text-xs"
                style={{ paddingLeft: 24, color: 'var(--text-secondary)' }}
                onClick={() => store.openFile(file)}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <span className="shrink-0" style={{ color: 'var(--text-muted)', minWidth: 30 }}>{r.line}</span>
                <span className="truncate">
                  {r.text.substring(0, r.text.indexOf(r.match))}
                  <span style={{ background: 'rgba(234, 92, 0, 0.33)', color: 'var(--text-primary)' }}>{r.match}</span>
                  {r.text.substring(r.text.indexOf(r.match) + r.match.length)}
                </span>
              </div>
            ))}
          </div>
        ))}
        {query && results.length === 0 && (
          <div className="px-3 py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            No results found
          </div>
        )}
      </div>
    </div>
  );
}
