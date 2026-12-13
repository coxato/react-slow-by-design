import { useTranslation } from 'react-i18next';
import { setTheme, useTheme } from '@shared/theme';
import styles from './ThemeSwitch.module.css';

/** Sun / moon switch for the whole app: the shell, the exercise and the HUD. Dark by default. */
export function ThemeSwitch() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={t('theme.dark')}
      title={dark ? t('theme.toLight') : t('theme.toDark')}
      className={styles.switch}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
    >
      <svg className={styles.sun} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="2.75" />
        <path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.05 1.05M11.55 11.55l1.05 1.05M3.4 12.6l1.05-1.05M11.55 4.45l1.05-1.05" />
      </svg>
      <svg className={styles.moon} viewBox="0 0 16 16" aria-hidden="true">
        <path d="M13.5 9.6A5.75 5.75 0 0 1 6.4 2.5a5.75 5.75 0 1 0 7.1 7.1Z" />
      </svg>
      <span className={styles.thumb} />
    </button>
  );
}
