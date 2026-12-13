import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

/*
 * One context per kind of change. A component reads only the contexts it needs,
 * so a clock tick re-renders the clock, not the theme or cart readers.
 */

const USER = { name: 'Ana Ruiz' };
const UserContext = createContext(USER);

const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null);

/** The count changes; the action never does. Split, so a card's button doesn't re-render on every add. */
const CartCountContext = createContext(0);
const CartActionsContext = createContext<{ addToCart: () => void } | null>(null);

const NotificationsContext = createContext<{ unreadCount: number; markAllRead: () => void } | null>(null);

const ClockContext = createContext<Date | null>(null);

function required<T>(value: T | null, name: string): T {
  if (value === null) throw new Error(`${name} must be used inside <AppProvider>.`);
  return value;
}

export const useUser = () => useContext(UserContext);
export const useTheme = () => required(useContext(ThemeContext), 'useTheme');
export const useCartCount = () => useContext(CartCountContext);
export const useCartActions = () => required(useContext(CartActionsContext), 'useCartActions');
export const useNotifications = () => required(useContext(NotificationsContext), 'useNotifications');
export const useNow = () => required(useContext(ClockContext), 'useNow');

/*
 * Each provider owns its own state and receives `children` from above. When its state changes,
 * it re-renders, but `children` is the same element as before, so React skips it and only
 * re-renders that context's readers.
 */

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  const toggleTheme = useCallback(() => setTheme((current) => (current === 'light' ? 'dark' : 'light')), []);
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

function CartProvider({ children }: { children: ReactNode }) {
  const [cartCount, setCartCount] = useState(0);
  const actions = useMemo(() => ({ addToCart: () => setCartCount((count) => count + 1) }), []);
  return (
    <CartActionsContext value={actions}>
      <CartCountContext value={cartCount}>{children}</CartCountContext>
    </CartActionsContext>
  );
}

function NotificationsProvider({ children }: { children: ReactNode }) {
  const [unreadCount, setUnreadCount] = useState(3);
  const value = useMemo(() => ({ unreadCount, markAllRead: () => setUnreadCount(0) }), [unreadCount]);
  return <NotificationsContext value={value}>{children}</NotificationsContext>;
}

function ClockProvider({ children }: { children: ReactNode }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return <ClockContext value={now}>{children}</ClockContext>;
}

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <UserContext value={USER}>
      <ThemeProvider>
        <CartProvider>
          <NotificationsProvider>
            <ClockProvider>{children}</ClockProvider>
          </NotificationsProvider>
        </CartProvider>
      </ThemeProvider>
    </UserContext>
  );
}
