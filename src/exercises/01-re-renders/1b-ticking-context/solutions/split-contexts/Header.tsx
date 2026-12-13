import { CartCount } from './CartCount';
import { NotificationsButton } from './NotificationsButton';
import { useTheme, useUser } from './AppContext';
import { Clock } from './Clock';
import styles from './Shop.module.css';

export function Header() {
  const user = useUser();
  const { theme, toggleTheme } = useTheme();
  return (
    <header className={styles.header}>
      <span className={styles.logo}>Northwind Shop</span>
      <Clock />
      <div className={styles.headerActions}>
        <NotificationsButton />
        <CartCount />
        {/* Keep: the checks switch the theme with the button named "Dark mode" (aria-pressed shows the state). */}
        <button type="button" className={styles.themeButton} aria-pressed={theme === 'dark'} onClick={toggleTheme}>
          Dark mode
        </button>
        <span className={styles.user}>{user.name}</span>
      </div>
    </header>
  );
}
