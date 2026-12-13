import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

interface AppState {
  user: { name: string };
  theme: Theme;
  toggleTheme: () => void;
  cartCount: number;
  addToCart: () => void;
  unreadCount: number;
  markAllRead: () => void;
}

const AppContext = createContext<AppState | null>(null);

const USER = { name: 'Ana Ruiz' };

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [cartCount, setCartCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(3);
  // The time is no longer here: nothing in this context changes every second.
  // useMemo keeps the same value object when the provider re-renders for another reason.
  const value = useMemo<AppState>(
    () => ({
      user: USER,
      theme,
      toggleTheme: () => setTheme((current) => (current === 'light' ? 'dark' : 'light')),
      cartCount,
      addToCart: () => setCartCount((count) => count + 1),
      unreadCount,
      markAllRead: () => setUnreadCount(0),
    }),
    [theme, cartCount, unreadCount],
  );

  return <AppContext value={value}>{children}</AppContext>;
}

export function useApp(): AppState {
  const app = useContext(AppContext);
  if (!app) throw new Error('useApp must be used inside <AppProvider>.');
  return app;
}
