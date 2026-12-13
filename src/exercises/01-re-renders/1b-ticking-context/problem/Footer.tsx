import { useApp } from './AppContext';
import styles from './Shop.module.css';

export function Footer() {
  const { user, now } = useApp();
  return (
    <footer className={styles.footer}>
      © {now.getFullYear()} Northwind Shop · Signed in as {user.name}
    </footer>
  );
}
