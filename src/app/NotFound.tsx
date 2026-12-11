import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import styles from './HomePage.module.css';

export function NotFound({ message }: { message?: string }) {
  const { t } = useTranslation();
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{t('notFound.title')}</h1>
      <p className={styles.lead}>{message ?? t('notFound.page')}</p>
      <p>
        <Link to="/">{t('notFound.back')}</Link>
      </p>
    </main>
  );
}
