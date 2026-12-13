import { useUser } from './AppContext';
import styles from './Shop.module.css';

const YEAR = new Date().getFullYear();

export function Footer() {
  const user = useUser();
  return (
    <footer className={styles.footer}>
      © {YEAR} Northwind Shop · Signed in as {user.name}
    </footer>
  );
}
