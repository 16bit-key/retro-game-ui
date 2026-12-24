import { useCallback, useSyncExternalStore } from 'react';
import type { SetStateAction } from 'react';

// A useState equivalent for sharing one piece of state across multiple sections (components in separate files).
// Example: show the result of a SpeedDial action in the Fab cell of the showcase. Even when sections are split one per file,
// values are kept per key in a module-level store, so no central state is needed. The initial value is the one from the section read first.

const values = new Map<string, unknown>();
const listeners = new Map<string, Set<() => void>>();

export function useSharedState<T>(key: string, initial: T): [T, (action: SetStateAction<T>) => void] {
  if (!values.has(key)) values.set(key, initial);
  const subscribe = useCallback(
    (listener: () => void) => {
      const set = listeners.get(key) ?? new Set();
      listeners.set(key, set);
      set.add(listener);
      return () => {
        set.delete(listener);
      };
    },
    [key],
  );
  const value = useSyncExternalStore(subscribe, () => values.get(key) as T);
  const setValue = useCallback(
    (action: SetStateAction<T>) => {
      const prev = values.get(key) as T;
      const next = typeof action === 'function' ? (action as (p: T) => T)(prev) : action;
      if (Object.is(prev, next)) return;
      values.set(key, next);
      listeners.get(key)?.forEach((l) => l());
    },
    [key],
  );
  return [value, setValue];
}
