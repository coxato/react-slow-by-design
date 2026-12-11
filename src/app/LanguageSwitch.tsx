import { useTranslation } from 'react-i18next';
import { LANGUAGE_NAMES, LANGUAGES, setLanguage, useLanguage } from '@shared/i18n';
import styles from './LanguageSwitch.module.css';

/** EN | ES. Changes the instructions and the HUD; exercise code stays in English. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { t } = useTranslation();
  const current = useLanguage();
  return (
    <div role="group" aria-label={t('language.label')} className={[styles.switch, className].filter(Boolean).join(' ')}>
      {LANGUAGES.map((language) => (
        <button
          key={language}
          type="button"
          lang={language}
          title={LANGUAGE_NAMES[language]}
          aria-pressed={current === language}
          className={current === language ? styles.active : styles.option}
          onClick={() => setLanguage(language)}
        >
          {language.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
