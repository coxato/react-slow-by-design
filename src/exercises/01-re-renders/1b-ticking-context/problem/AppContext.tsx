import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

interface AppState {
  user: { name: string };
  theme: Theme;
  toggleTheme: () => void;
  cartCount: number;
  addToCart: () => void;
  unreadCount: number;
  markAllRead: () => void;
  now: Date;
}

const AppContext = createContext<AppState | null>(null);

const USER = { name: 'Ana Ruiz' };

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const [cartCount, setCartCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(3);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const value: AppState = {
    user: USER,
    theme,
    toggleTheme: () => setTheme((current) => (current === 'light' ? 'dark' : 'light')),
    cartCount,
    addToCart: () => setCartCount((count) => count + 1),
    unreadCount,
    markAllRead: () => setUnreadCount(0),
    now,
  };

  return <AppContext value={value}>{children}</AppContext>;
}

export function useApp(): AppState {
  const app = useContext(AppContext);
  if (!app) throw new Error('useApp must be used inside <AppProvider>.');
  return app;
}
