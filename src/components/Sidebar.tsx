import { useStore } from '@/store';
import ExplorerView from './sidebar/ExplorerView';
import SearchView from './sidebar/SearchView';
import SCMView from './sidebar/SCMView';
import DebugView from './sidebar/DebugView';
import ExtensionsView from './sidebar/ExtensionsView';

export default function Sidebar() {
  const sidebarView = useStore(s => s.sidebarView);
  const sidebarWidth = useStore(s => s.sidebarWidth);

  const renderView = () => {
    switch (sidebarView) {
      case 'explorer': return <ExplorerView />;
      case 'search': return <SearchView />;
      case 'scm': return <SCMView />;
      case 'debug': return <DebugView />;
      case 'extensions': return <ExtensionsView />;
      default: return <ExplorerView />;
    }
  };

  return (
    <div
      className="flex flex-col overflow-hidden"
      style={{
        width: sidebarWidth,
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border-default)',
      }}
    >
      {renderView()}
    </div>
  );
}
