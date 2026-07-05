import { useState, useCallback, useEffect } from 'react';

export interface ContextMenuState {
  x: number;
  y: number;
  items: Array<{
    label?: string;
    action?: () => void;
    separator?: boolean;
    disabled?: boolean;
  }>;
}

export function useContextMenu() {
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  const showContextMenu = useCallback((x: number, y: number, items: ContextMenuState['items']) => {
    setContextMenu({ x, y, items });
  }, []);

  const closeContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  useEffect(() => {
    if (contextMenu) {
      const handler = () => closeContextMenu();
      document.addEventListener('click', handler);
      document.addEventListener('scroll', handler, true);
      return () => {
        document.removeEventListener('click', handler);
        document.removeEventListener('scroll', handler, true);
      };
    }
  }, [contextMenu, closeContextMenu]);

  return { contextMenu, showContextMenu, closeContextMenu };
}
