import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams, useSearchParams } from 'react-router';
import { Badge, Spinner } from '@shared/ui';
import { DIFFICULTY_ICON, exerciseTexts, solutionTexts } from '@shared/exercise';
import { useLanguage } from '@shared/i18n';
import { hudBridge } from '@shared/hud/bridge';
import { readStorage, writeStorage } from '@shared/storage';
import { findExercise, PROBLEM_VERSION, versionsOf, type ExerciseEntry } from './catalog';
import { ExerciseErrorBoundary } from './ExerciseErrorBoundary';
import { LanguageSelect } from './LanguageSelect';
import { NotFound } from './NotFound';
import { setExerciseDone, useProgress } from './progress';
import { ThemeSwitch } from './ThemeSwitch';
import { ReadmePanel } from './ReadmePanel';
import { RunChecks } from './checks/RunChecks';
import { endExerciseSession, prepareRun } from './run';
import styles from './ExercisePage.module.css';

export function ExercisePage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const exercise = findExercise(id);
  if (!exercise) return <NotFound message={t('notFound.exercise', { id })} />;
  return <ExerciseView key={exercise.meta.id} exercise={exercise} />;
}

interface LoadedVersion {
  version: string;
  Component: ComponentType;
}

function ExerciseView({ exercise }: { exercise: ExerciseEntry }) {
  const { meta } = exercise;
  const { t } = useTranslation();
  const language = useLanguage();
  const texts = exerciseTexts(meta, language);
  const [searchParams, setSearchParams] = useSearchParams();
  const versions = useMemo(() => versionsOf(exercise, language), [exercise, language]);
  const requested = searchParams.get('v') ?? PROBLEM_VERSION;
  const version = versions.some((item) => item.version === requested) ? requested : PROBLEM_VERSION;
  const solution = exercise.solutions.find((item) => item.version === version);
  const load = solution ? solution.load : exercise.loadProblem;

  const [loaded, setLoaded] = useState<LoadedVersion | null>(null);
  const [panelOpen, setPanelOpen] = useState(() => readStorage('readme-panel:open', true));
  const progress = useProgress();

  // Load the chosen version, then reset the DB and counters right before it mounts.
  useEffect(() => {
    let cancelled = false;
    load().then((module) => {
      if (cancelled) return;
      prepareRun(meta);
      setLoaded({ version, Component: module.default });
    });
    return () => {
      cancelled = true;
    };
  }, [load, meta, version]);

  const selectVersion = useCallback(
    (next: string) => {
      setSearchParams(
        (params) => {
          const copy = new URLSearchParams(params);
          if (next === PROBLEM_VERSION) copy.delete('v');
          else copy.set('v', next);
          return copy;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    hudBridge.setExercise(
      { id: meta.id, title: texts.title, versions, currentVersion: version, defaultApi: meta.api },
      selectVersion,
    );
  }, [meta, texts.title, versions, version, selectVersion]);

  useEffect(
    () => () => {
      hudBridge.setExercise(null, null);
      endExerciseSession();
    },
    [],
  );

  const togglePanel = () => {
    setPanelOpen(!panelOpen);
    writeStorage('readme-panel:open', !panelOpen);
  };

  const Component = loaded?.version === version ? loaded.Component : null;
  const isDone = Boolean(progress[meta.id]);
  // The same element across shell re-renders (language, panel, "Done"), so
  // React skips the exercise and its render counts stay the learner's own.
  const stage = useMemo(
    () =>
      Component ? (
        <ExerciseErrorBoundary key={version}>
          <Component />
        </ExerciseErrorBoundary>
      ) : null,
    [Component, version],
  );

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.back}>
          {t('exercise.back')}
        </Link>
        <h1 className={styles.title}>
          <span className={styles.id}>{meta.id}</span> {texts.title}
        </h1>
        <span className={styles.badges}>
          <Badge>
            {DIFFICULTY_ICON[meta.difficulty]} {t(`difficulty.${meta.difficulty}`)}
          </Badge>
          <Badge>⏱ {meta.minutes} min</Badge>
          {version !== PROBLEM_VERSION && solution ? (
            <Badge tone="warning">
              {t('exercise.showingSolution', {
                number: exercise.solutions.indexOf(solution) + 1,
                title: solutionTexts(solution.meta, language).title,
              })}
            </Badge>
          ) : null}
        </span>
        <span className={styles.actions}>
          <RunChecks exerciseId={meta.id} />
          <label className={styles.done}>
            <input
              type="checkbox"
              role="switch"
              className={styles.doneSwitch}
              checked={isDone}
              onChange={(event) => setExerciseDone(meta.id, event.target.checked)}
            />
            {t('exercise.done')}
          </label>
          <button type="button" className={styles.panelToggle} onClick={togglePanel} aria-expanded={panelOpen}>
            {panelOpen ? t('exercise.hideInstructions') : t('exercise.showInstructions')}
          </button>
          <ThemeSwitch />
          <LanguageSelect />
        </span>
      </header>

      <div className={panelOpen ? styles.bodyWithPanel : styles.body}>
        <section className={styles.exercise} aria-label={t('exercise.region')}>
          {stage ?? (
            <div className={styles.loading}>
              <Spinner size="large" label={t('common.loading')} />
            </div>
          )}
        </section>
        {panelOpen ? <ReadmePanel exercise={exercise} /> : null}
      </div>
    </div>
  );
}
