/**
 * localStorage that never throws (private mode, disabled storage, sandboxed
 * iframes such as some online editors).
 */
const PREFIX = 'rsbd:';

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage is not available. The app keeps working without persistence.
  }
}
