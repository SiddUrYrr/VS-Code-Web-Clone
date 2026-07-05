import type { ContextMenuState } from '@/hooks/useContextMenu';

interface Props extends ContextMenuState {
  onClose: () => void;
}

export default function ContextMenu({ x, y, items, onClose }: Props) {
  return (
    <div
      className="fixed vscode-dropdown rounded py-1"
      style={{
        left: x,
        top: y,
        minWidth: 180,
        background: 'var(--bg-dropdown)',
        zIndex: 9999,
      }}
    >
      {items.map((item, i) => {
        if (item.separator) {
          return (
            <div
              key={i}
              className="my-1 border-t"
              style={{ borderColor: 'var(--border-default)' }}
            />
          );
        }
        return (
          <div
            key={i}
            className="flex items-center px-3 py-1 cursor-pointer text-sm"
            style={{
              color: item.disabled ? 'var(--text-muted)' : 'var(--text-primary)',
              pointerEvents: item.disabled ? 'none' : 'auto',
            }}
            onClick={() => {
              item.action?.();
              onClose();
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--accent-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            {item.label}
          </div>
        );
      })}
    </div>
  );
}
