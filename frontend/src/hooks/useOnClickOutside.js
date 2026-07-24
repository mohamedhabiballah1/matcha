import { useEffect } from 'react';

/**
 * Calls `handler` on any pointerdown outside the given ref. Used for
 * dismissible dropdowns (the header's avatar menu) - Esc and explicit
 * close buttons are handled separately by the component itself.
 */
export function useOnClickOutside(ref, handler, active = true) {
  useEffect(() => {
    if (!active) return;

    const onPointerDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        handler(e);
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [ref, handler, active]);
}
