import { Link } from 'react-router';
import styles from './HomePage.module.css';

export function NotFound({ message = 'This page does not exist.' }: { message?: string }) {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Not found</h1>
      <p className={styles.lead}>{message}</p>
      <p>
        <Link to="/">← All exercises</Link>
      </p>
    </main>
  );
}
