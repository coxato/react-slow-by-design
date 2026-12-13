import { useApp } from './AppContext';
import { Clock } from './Clock';
import styles from './Shop.module.css';

export function Header() {
  const { user, theme, toggleTheme, cartCount, unreadCount, markAllRead } = useApp();
  return (
    <header className={styles.header}>
      <span className={styles.logo}>Northwind Shop</span>
      <Clock />
      <div className={styles.headerActions}>
        <button type="button" className={styles.iconButton} onClick={markAllRead} aria-label={`Notifications, ${unreadCount} unread`}>
          <span aria-hidden="true">🔔</span>
          {unreadCount ? <span className={styles.badge}>{unreadCount}</span> : null}
        </button>
        <span className={styles.cart}>
          <span aria-hidden="true">🛒</span> Cart
          {/* Keep: the checks read the number of items in the cart from data-testid="cart-count". */}
          <span data-testid="cart-count" className={styles.badge}>
            {cartCount}
          </span>
        </span>
        {/* Keep: the checks switch the theme with the button named "Dark mode" (aria-pressed shows the state). */}
        <button type="button" className={styles.themeButton} aria-pressed={theme === 'dark'} onClick={toggleTheme}>
          Dark mode
        </button>
        <span className={styles.user}>{user.name}</span>
      </div>
    </header>
  );
}
