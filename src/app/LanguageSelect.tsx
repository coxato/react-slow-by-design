import { useTranslation } from 'react-i18next';
import { isLanguage, LANGUAGE_NAMES, LANGUAGES, setLanguage, useLanguage } from '@shared/i18n';
import styles from './LanguageSelect.module.css';

/** Language dropdown. Changes the instructions and the HUD; exercise code stays in English. */
export function LanguageSelect() {
  const { t } = useTranslation();
  const current = useLanguage();
  return (
    <span className={styles.wrapper}>
      <svg className={styles.globe} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="6.25" />
        <path d="M1.75 8h12.5M8 1.75c1.75 1.7 2.6 3.8 2.6 6.25S9.75 12.55 8 14.25M8 1.75C6.25 3.45 5.4 5.55 5.4 8s.85 4.55 2.6 6.25" />
      </svg>
      <select
        className={styles.select}
        aria-label={t('language.label')}
        value={current}
        onChange={(event) => {
          if (isLanguage(event.target.value)) setLanguage(event.target.value);
        }}
      >
        {LANGUAGES.map((language) => (
          <option key={language} value={language} lang={language}>
            {LANGUAGE_NAMES[language]}
          </option>
        ))}
      </select>
      <svg className={styles.chevron} viewBox="0 0 16 16" aria-hidden="true">
        <path d="m4.5 6.25 3.5 3.5 3.5-3.5" />
      </svg>
    </span>
  );
}
