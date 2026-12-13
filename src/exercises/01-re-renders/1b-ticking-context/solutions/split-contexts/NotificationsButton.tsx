import { useNotifications } from './AppContext';
import styles from './Shop.module.css';

export function NotificationsButton() {
  const { unreadCount, markAllRead } = useNotifications();
  return (
    <button type="button" className={styles.iconButton} onClick={markAllRead} aria-label={`Notifications, ${unreadCount} unread`}>
      <span aria-hidden="true">🔔</span>
      {unreadCount ? <span className={styles.badge}>{unreadCount}</span> : null}
    </button>
  );
}
