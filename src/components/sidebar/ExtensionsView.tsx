import { useState } from 'react';
import { useStore } from '@/store';
import {
  Sparkles, Shield, GitBranch, Globe, Send, Code,
  Zap, Tags, Palette, Rainbow, Brain, BookOpen,
  Database, CloudLightning, CheckCircle, MessageSquare,
  Image, Moon, Droplet, Eye, SpellCheck, AlertTriangle,
  Code2, Package, Box, Terminal, Wind, Rocket, Layers
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  'sparkles': <Sparkles size={20} />,
  'shield': <Shield size={20} />,
  'git-branch': <GitBranch size={20} />,
  'globe': <Globe size={20} />,
  'send': <Send size={20} />,
  'code': <Code size={20} />,
  'zap': <Zap size={20} />,
  'tags': <Tags size={20} />,
  'palette': <Palette size={20} />,
  'rainbow': <Rainbow size={20} />,
  'brain': <Brain size={20} />,
  'book-open': <BookOpen size={20} />,
  'database': <Database size={20} />,
  'cloud-lightning': <CloudLightning size={20} />,
  'check-circle': <CheckCircle size={20} />,
  'message-square': <MessageSquare size={20} />,
  'image': <Image size={20} />,
  'moon': <Moon size={20} />,
  'droplet': <Droplet size={20} />,
  'eye': <Eye size={20} />,
  'spell-check': <SpellCheck size={20} />,
  'alert-triangle': <AlertTriangle size={20} />,
  'code-2': <Code2 size={20} />,
  'package': <Package size={20} />,
  'box': <Box size={20} />,
  'terminal': <Terminal size={20} />,
  'wind': <Wind size={20} />,
  'rocket': <Rocket size={20} />,
  'layers': <Layers size={20} />,
};

// Simulated install latency (0.8–2.0s). Kept out of render to stay pure.
function randomInstallDelay() {
  return 800 + Math.random() * 1200;
}

export default function ExtensionsView() {
  const store = useStore();
  const extensions = useStore(s => s.extensions);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'installed' | 'popular'>('installed');

  const filtered = extensions.filter(e => {
    const matchesTab = activeTab === 'installed' ? e.installed : true;
    const matchesSearch = !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.description.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleInstall = (id: string) => {
    store.setExtensionInstalling(id, true);
    setTimeout(() => {
      store.toggleExtension(id);
    }, randomInstallDelay());
  };

  const handleUninstall = (id: string) => {
    store.toggleExtension(id);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="sidebar-header">Extensions</div>

      {/* Search */}
      <div className="px-3 py-2">
        <input
          className="vscode-input w-full text-xs"
          placeholder="Search extensions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Tabs */}
      <div className="flex px-3 border-b" style={{ borderColor: 'var(--border-default)' }}>
        {(['installed', 'popular'] as const).map(tab => (
          <button
            key={tab}
            className="px-2 py-1 text-xs capitalize"
            style={{
              color: activeTab === tab ? 'var(--text-active)' : 'var(--text-secondary)',
              borderBottom: activeTab === tab ? '2px solid var(--text-active)' : '2px solid transparent',
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Extension list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.map(ext => (
          <div
            key={ext.id}
            className="flex items-start gap-3 px-3 py-2 cursor-pointer border-b"
            style={{ borderColor: 'var(--border-default)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
          >
            <div className="shrink-0 mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {iconMap[ext.icon] || <Code size={20} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold" style={{ color: 'var(--text-active)' }}>{ext.name}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{ext.publisher}</div>
              <div className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{ext.description}</div>
              <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>{'★'.repeat(Math.floor(ext.rating))}{'☆'.repeat(5 - Math.floor(ext.rating))}</span>
                <span>{ext.downloads}</span>
              </div>
              {ext.functional && (
                <span className="inline-block mt-1 px-1 py-0.5 text-xs rounded" style={{ background: 'var(--accent-blue)', color: 'white', fontSize: 9 }}>
                  FUNCTIONAL
                </span>
              )}
            </div>
            <button
              className={`text-xs px-2 py-1 rounded shrink-0 ${ext.installed ? 'vscode-button secondary' : 'vscode-button'}`}
              onClick={(e) => { e.stopPropagation(); if (ext.installed) { handleUninstall(ext.id); } else { handleInstall(ext.id); } }}
              disabled={ext.installing}
            >
              {ext.installing ? 'Installing...' : ext.installed ? 'Uninstall' : 'Install'}
            </button>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="px-3 py-4 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            No extensions found
          </div>
        )}
      </div>
    </div>
  );
}
