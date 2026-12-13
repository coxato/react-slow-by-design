import { useSyncExternalStore } from 'react';
import { readStorage, writeStorage } from './storage';

/**
 * The whole app's color theme (shell, exercises and HUD): dark unless the learner picks light.
 * It lives on `<html data-theme>`; `index.html` sets it before the first paint, so there is no flash.
 * Exercise CSS targets dark mode with `:global(:root[data-theme='dark']) .rule`.
 */
export type AppTheme = 'dark' | 'light';

const STORAGE_KEY = 'theme';
const listeners = new Set<() => void>();

function storedTheme(): AppTheme {
  return readStorage<unknown>(STORAGE_KEY, 'dark') === 'light' ? 'light' : 'dark';
}

function apply(theme: AppTheme) {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = theme;
}

let current = storedTheme();
apply(current);

export function getTheme(): AppTheme {
  return current;
}

export function setTheme(theme: AppTheme): void {
  current = theme;
  writeStorage(STORAGE_KEY, theme);
  apply(theme);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme(): AppTheme {
  return useSyncExternalStore(subscribe, getTheme, getTheme);
}
