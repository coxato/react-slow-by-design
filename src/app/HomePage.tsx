import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Badge } from '@shared/ui';
import { DIFFICULTY_ICON, exerciseTexts } from '@shared/exercise';
import { useLanguage, type Language } from '@shared/i18n';
import { modules, type ModuleEntry } from './catalog';
import { LanguageSelect } from './LanguageSelect';
import { ThemeSwitch } from './ThemeSwitch';
import { useProgress } from './progress';
import { REPOSITORY_URL } from './repo';
import styles from './HomePage.module.css';

function moduleTexts(module: ModuleEntry, language: Language) {
  return (language === 'en' ? undefined : module.translations[language]) ?? { title: module.title, description: module.description };
}

export function HomePage() {
  const { t } = useTranslation();
  const language = useLanguage();
  const progress = useProgress();
  const total = modules.reduce((sum, module) => sum + module.exercises.length, 0);
  const done = modules.reduce((sum, module) => sum + module.exercises.filter((exercise) => progress[exercise.meta.id]).length, 0);

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.topBar}>
          <p className={styles.eyebrow}>React Slow by Design</p>
          <span className={styles.settings}>
            <ThemeSwitch />
            <LanguageSelect />
          </span>
        </div>
        <h1 className={styles.title}>{t('home.title')}</h1>
        <p className={styles.lead}>
          <Trans i18nKey="home.lead" components={{ code: <code /> }} />
        </p>
        <p className={styles.meta}>
          <span>{t('home.progress', { done, total })}</span>
          <a href={REPOSITORY_URL} target="_blank" rel="noreferrer">
            {t('home.repository')}
          </a>
        </p>
      </header>

      {modules.map((module) => {
        const texts = moduleTexts(module, language);
        return (
          <section key={module.folderName} className={styles.module} aria-labelledby={`module-${module.number}`}>
            <h2 id={`module-${module.number}`} className={styles.moduleTitle}>
              <span className={styles.moduleNumber}>{t('home.module', { number: module.number })}</span> {texts.title}
            </h2>
            {texts.description ? <p className={styles.moduleDescription}>{texts.description}</p> : null}
            <ul className={styles.grid}>
              {module.exercises.map(({ meta }) => {
                const { title, summary } = exerciseTexts(meta, language);
                return (
                  <li key={meta.id}>
                    <Link to={`/exercises/${meta.id}`} className={styles.card}>
                      <span className={styles.cardTop}>
                        <span className={styles.id}>{meta.id}</span>
                        {progress[meta.id] ? (
                          <Badge tone="success" aria-label={t('home.doneLabel')}>
                            {t('home.done')}
                          </Badge>
                        ) : null}
                      </span>
                      <span className={styles.cardTitle}>{title}</span>
                      <span className={styles.summary}>{summary}</span>
                      <span className={styles.badges}>
                        <Badge>
                          {DIFFICULTY_ICON[meta.difficulty]} {t(`difficulty.${meta.difficulty}`)}
                        </Badge>
                        <Badge>⏱ {meta.minutes} min</Badge>
                        {meta.verification === 'mixed' ? <Badge tone="info">{t('home.partlyManual')}</Badge> : null}
                      </span>
                      <span className={styles.tags}>
                        {meta.tags.map((tag) => (
                          <span key={tag} className={styles.tag}>
                            #{tag}
                          </span>
                        ))}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
