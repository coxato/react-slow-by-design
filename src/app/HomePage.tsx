import { Link } from 'react-router';
import { Badge } from '@shared/ui';
import { DIFFICULTY_ICON, DIFFICULTY_LABEL } from '@shared/exercise';
import { modules } from './catalog';
import { useProgress } from './progress';
import { REPOSITORY_URL } from './repo';
import styles from './HomePage.module.css';

export function HomePage() {
  const progress = useProgress();
  const total = modules.reduce((sum, module) => sum + module.exercises.length, 0);
  const done = modules.reduce((sum, module) => sum + module.exercises.filter((exercise) => progress[exercise.meta.id]).length, 0);

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>React Slow by Design</p>
        <h1 className={styles.title}>Every screen here is slow on purpose.</h1>
        <p className={styles.lead}>
          Feel the problem in the browser, measure it with the Perf HUD, fix it in the exercise's <code>problem/</code> folder,
          verify it with <code>npm run check &lt;id&gt;</code>, then compare with the reference solutions in the HUD.
        </p>
        <p className={styles.meta}>
          <span>
            Progress: {done} / {total}
          </span>
          <a href={REPOSITORY_URL} target="_blank" rel="noreferrer">
            GitHub repository
          </a>
        </p>
      </header>

      {modules.map((module) => (
        <section key={module.folderName} className={styles.module} aria-labelledby={`module-${module.number}`}>
          <h2 id={`module-${module.number}`} className={styles.moduleTitle}>
            <span className={styles.moduleNumber}>Module {module.number}</span> {module.title}
          </h2>
          {module.description ? <p className={styles.moduleDescription}>{module.description}</p> : null}
          <ul className={styles.grid}>
            {module.exercises.map(({ meta }) => (
              <li key={meta.id}>
                <Link to={`/exercises/${meta.id}`} className={styles.card}>
                  <span className={styles.cardTop}>
                    <span className={styles.id}>{meta.id}</span>
                    {progress[meta.id] ? (
                      <Badge tone="success" aria-label="Done">
                        ✓ Done
                      </Badge>
                    ) : null}
                  </span>
                  <span className={styles.cardTitle}>{meta.title}</span>
                  <span className={styles.summary}>{meta.summary}</span>
                  <span className={styles.badges}>
                    <Badge>
                      {DIFFICULTY_ICON[meta.difficulty]} {DIFFICULTY_LABEL[meta.difficulty]}
                    </Badge>
                    <Badge>⏱ {meta.minutes} min</Badge>
                    {meta.verification === 'mixed' ? <Badge tone="info">Partly manual</Badge> : null}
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
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
