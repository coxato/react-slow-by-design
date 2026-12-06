import { useEffect, useState } from 'react';

/**
 * Returns `value`, but only after it stopped changing for `delayMs`.
 * Each new value restarts the timer (that is what makes it a debounce).
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
