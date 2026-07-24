import { useState, useEffect } from 'react';

/**
 * Returns `value`, but delayed by `delayMs` of inactivity - for
 * search/filter/autocomplete inputs (DESIGN.md §11.5: debounce ~300ms,
 * don't fire a request per keystroke).
 */
export function useDebouncedValue(value, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
