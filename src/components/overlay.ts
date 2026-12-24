// @internal-module Internal hooks for overlay components (not exported from src/index.ts).
import { useCallback, useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react';

/** While enabled, calls handler on Esc key presses on document (internal use for overlay components). */
export function useEscape(active: boolean, handler: () => void) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') ref.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active]);
}

/** Remember the focus position at open time, and return to it on close (or on unmount). */
export function useRestoreFocus(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const before = document.activeElement as HTMLElement | null;
    return () => {
      if (before && before.isConnected) before.focus();
    };
  }, [active]);
}

export const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Returns a keydown handler that cycles Tab / Shift+Tab within the container.
 * Keeps focus from escaping behind the backdrop (internal use for overlay components).
 * Call it from the caller's onKeyDown. Does nothing for keys other than Tab.
 */
export function useFocusTrap<T extends HTMLElement>(containerRef: RefObject<T | null>) {
  return useCallback(
    (event: ReactKeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const panel = containerRef.current;
      if (!panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [containerRef],
  );
}
