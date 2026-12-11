import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { apiConfig, describeLatency, type Latency } from '../api/config';
import { getMockApiMode } from '../api/mode';
import { requestLog, type RequestLogEntry } from '../api/requestLog';
import { perfRegistry, type PerfSnapshot } from '../perf/registry';
import { formatNumber, useLanguage } from '../i18n';
import { readStorage, writeStorage } from '../storage';
import { hudBridge, type HudExercise } from './bridge';
import { renderHighlighter } from './highlight/highlighter';
import { readVitals, resetVitals, startVitals, type VitalsSnapshot } from './vitals';
import styles from './Hud.module.css';

const POLL_MS = 250;
const PANEL_WIDTH = 340;

interface Position {
  x: number;
  y: number;
}

interface Readings {
  perf: PerfSnapshot;
  requestCount: number;
  lastRequests: RequestLogEntry[];
  vitals: VitalsSnapshot;
}

function read(): Readings {
  return {
    perf: perfRegistry.snapshot(),
    requestCount: requestLog.count(),
    lastRequests: requestLog.last(20).reverse(),
    vitals: readVitals(),
  };
}

/** `id` is the <option> value; the label is translated. */
const LATENCY_PRESETS: { id: string; value: Latency | 'default' }[] = [
  { id: 'default', value: 'default' },
  { id: '0', value: 0 },
  { id: '150', value: 150 },
  { id: '600', value: 600 },
  { id: '1500', value: 1500 },
  { id: 'random-100-900', value: [100, 900] },
];

const ERROR_RATES = [0, 0.1, 0.25, 0.5];

function sameLatency(a: Latency, b: Latency): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function clampPosition(position: Position): Position {
  const maxX = Math.max(0, window.innerWidth - PANEL_WIDTH - 8);
  const maxY = Math.max(0, window.innerHeight - 48);
  return { x: Math.min(Math.max(8, position.x), maxX), y: Math.min(Math.max(8, position.y), maxY) };
}

function defaultPosition(): Position {
  return { x: window.innerWidth - PANEL_WIDTH - 16, y: 72 };
}

function useApiSettings() {
  return useSyncExternalStore(apiConfig.subscribe, apiConfig.get, apiConfig.get);
}

export function Hud() {
  const { t } = useTranslation();
  const bridge = useSyncExternalStore(hudBridge.subscribe, hudBridge.getState, hudBridge.getState);
  const [open, setOpen] = useState(() => readStorage('hud:open', true));
  const [position, setPosition] = useState<Position>(() => clampPosition(readStorage('hud:position', defaultPosition())));
  const [readings, setReadings] = useState<Readings>(read);
  const dragOffset = useRef<Position | null>(null);

  useEffect(() => {
    startVitals();
  }, []);

  useEffect(() => {
    resetVitals();
  }, [bridge.runId]);

  const hasExercise = bridge.exercise !== null;
  useEffect(() => {
    // Outlines belong to an exercise: leaving it turns them off.
    if (!hasExercise) renderHighlighter.setEnabled(false);
  }, [hasExercise]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setInterval(() => setReadings(read()), POLL_MS);
    return () => window.clearInterval(timer);
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.code === 'KeyP') {
        event.preventDefault();
        setOpen((value) => {
          writeStorage('hud:open', !value);
          return !value;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggle = (next: boolean) => {
    setOpen(next);
    writeStorage('hud:open', next);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest('button')) return;
    dragOffset.current = { x: event.clientX - position.x, y: event.clientY - position.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!dragOffset.current) return;
    setPosition(clampPosition({ x: event.clientX - dragOffset.current.x, y: event.clientY - dragOffset.current.y }));
  };

  const onPointerUp = () => {
    if (!dragOffset.current) return;
    dragOffset.current = null;
    writeStorage('hud:position', position);
  };

  const resetCounters = () => {
    perfRegistry.reset();
    requestLog.clear();
    resetVitals();
    setReadings(read());
  };

  // Nothing to measure outside an exercise (home page, not found).
  if (!bridge.exercise) return null;

  if (!open) {
    return (
      <button type="button" data-perf-hud className={styles.pill} onClick={() => toggle(true)} title={t('hud.show')}>
        {t('hud.label')} <kbd>Alt+P</kbd>
      </button>
    );
  }

  return (
    <aside data-perf-hud className={styles.panel} style={{ left: position.x, top: position.y, width: PANEL_WIDTH }} aria-label={t('hud.label')}>
      <header
        className={styles.header}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className={styles.title}>{t('hud.label')}</span>
        <span className={styles.headerActions}>
          <button type="button" className={styles.textButton} onClick={resetCounters} title={t('hud.resetTitle')}>
            {t('hud.reset')}
          </button>
          <button type="button" className={styles.iconButton} onClick={() => toggle(false)} aria-label={t('hud.hide')}>
            ×
          </button>
        </span>
      </header>

      <div className={styles.body}>
        {bridge.exercise ? <VersionSwitch key={bridge.exercise.id} exercise={bridge.exercise} /> : null}
        <RendersSection perf={readings.perf} />
        <RequestsSection count={readings.requestCount} last={readings.lastRequests} />
        <VitalsSection vitals={readings.vitals} />
        <ApiSection exercise={bridge.exercise} />
        <p className={styles.tip}>{t('hud.tip')}</p>
      </div>
    </aside>
  );
}

function VersionSwitch({ exercise }: { exercise: HudExercise }) {
  const { t } = useTranslation();
  const consentKey = `solution-consent:${exercise.id}`;
  const [pending, setPending] = useState<string | null>(null);
  const [consented, setConsented] = useState(() => readStorage(consentKey, false));
  const [problem, ...solutions] = exercise.versions;
  const current = exercise.currentVersion;
  const runningSolution = solutions.findIndex((item) => item.version === current);

  const choose = (version: string) => {
    if (version !== problem.version && !consented) {
      setPending(version);
      return;
    }
    hudBridge.selectVersion(version);
  };

  const confirm = () => {
    writeStorage(consentKey, true);
    setConsented(true);
    if (pending) hudBridge.selectVersion(pending);
    setPending(null);
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t('hud.running', { id: exercise.id })}</h2>
      <div className={styles.versions} role="radiogroup" aria-label={t('hud.whichCode')}>
        <button
          type="button"
          role="radio"
          aria-checked={current === problem.version}
          aria-label={t('hud.yourCodeLabel')}
          className={current === problem.version ? styles.versionMineActive : styles.versionMine}
          onClick={() => choose(problem.version)}
        >
          <span className={styles.radioDot} aria-hidden="true" />
          <span className={styles.versionText}>
            <span className={styles.versionLabel}>{t('hud.yourCode')}</span>
            <span className={styles.versionDetail}>{t('hud.yourCodeDetail')}</span>
          </span>
        </button>

        {solutions.length > 0 ? (
          <div className={styles.solutionsGroup}>
            <p className={styles.solutionsHeading}>
              {t('hud.solutions')}{' '}
              <span className={styles.spoilerTag}>{consented ? t('hud.spoilers') : `🔒 ${t('hud.spoilers')}`}</span>
            </p>
            {solutions.map((item, index) => (
              <button
                key={item.version}
                type="button"
                role="radio"
                aria-checked={current === item.version}
                // The title names the fix, so it stays hidden until the learner chooses to see solutions.
                aria-label={
                  consented
                    ? t('hud.solutionLabel', { number: index + 1, title: item.label })
                    : t('hud.solutionHiddenLabel', { number: index + 1 })
                }
                className={current === item.version ? styles.versionSolutionActive : styles.versionSolution}
                onClick={() => choose(item.version)}
                title={consented ? item.label : undefined}
              >
                <span className={styles.radioDot} aria-hidden="true" />
                <span className={styles.versionText}>
                  <span className={styles.versionDetail}>{t('hud.solution', { number: index + 1 })}</span>
                  {consented ? (
                    <span className={styles.versionLabel}>{item.label}</span>
                  ) : (
                    <span className={styles.versionHidden}>{t('hud.solutionHidden')}</span>
                  )}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {pending ? (
        <div className={styles.confirm} role="alertdialog" aria-label={t('hud.confirmLabel')}>
          <p>{t('hud.confirm')}</p>
          <div className={styles.confirmActions}>
            <button type="button" className={styles.primaryButton} onClick={confirm}>
              {t('hud.showSolution')}
            </button>
            <button type="button" className={styles.textButton} onClick={() => setPending(null)}>
              {t('hud.keepTrying')}
            </button>
          </div>
        </div>
      ) : null}

      {runningSolution >= 0 ? (
        <div className={styles.solutionBanner} role="status">
          <span>
            <Trans i18nKey="hud.showingSolution" values={{ number: runningSolution + 1 }} components={{ strong: <strong /> }} />
          </span>
          <button type="button" className={styles.textButton} onClick={() => choose(problem.version)}>
            {t('hud.backToYourCode')}
          </button>
        </div>
      ) : null}
    </section>
  );
}

function HighlightSwitch() {
  const { t } = useTranslation();
  const enabled = useSyncExternalStore(renderHighlighter.subscribe, renderHighlighter.isEnabled, renderHighlighter.isEnabled);
  return (
    <>
      <label className={styles.switchRow}>
        <span>{t('hud.highlight')}</span>
        <input
          type="checkbox"
          role="switch"
          className={styles.switch}
          checked={enabled}
          onChange={(event) => renderHighlighter.setEnabled(event.target.checked)}
        />
      </label>
      {enabled ? (
        <p className={styles.note}>
          <Trans
            i18nKey="hud.highlightNote"
            components={{
              once: <span className={styles.once} />,
              few: <span className={styles.few} />,
              many: <span className={styles.many} />,
            }}
          />
        </p>
      ) : null}
    </>
  );
}

function RendersSection({ perf }: { perf: PerfSnapshot }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const commits = Object.entries(perf.commits).sort((a, b) => b[1] - a[1]);
  const calls = Object.entries(perf.calls).sort((a, b) => b[1] - a[1]);
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t('hud.renderCommits')}</h2>
      <HighlightSwitch />
      {commits.length === 0 ? <p className={styles.empty}>{t('hud.noRenders')}</p> : null}
      <ul className={styles.list}>
        {commits.map(([name, count]) => (
          <li key={name} className={styles.row}>
            <span className={styles.name}>{name}</span>
            <span className={styles.value}>{formatNumber(count, language)}</span>
          </li>
        ))}
      </ul>
      {calls.length > 0 ? (
        <>
          <h2 className={styles.sectionTitle}>{t('hud.trackedCalls')}</h2>
          <ul className={styles.list}>
            {calls.map(([name, count]) => (
              <li key={name} className={styles.row}>
                <span className={styles.name}>{name}()</span>
                <span className={styles.value}>{formatNumber(count, language)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}

function statusClass(entry: RequestLogEntry): string {
  if (entry.status === null) return styles.statusPending;
  if (entry.aborted) return styles.statusMuted;
  return entry.status >= 400 ? styles.statusError : styles.statusOk;
}

function RequestsSection({ count, last }: { count: number; last: RequestLogEntry[] }) {
  const { t } = useTranslation();
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>
        {t('hud.requests')} <span className={styles.count}>{count}</span>
      </h2>
      {last.length === 0 ? <p className={styles.empty}>{t('hud.noRequests')}</p> : null}
      <ol className={styles.requests}>
        {last.map((entry) => (
          <li key={entry.id} className={styles.request}>
            <span className={styles.method}>{entry.method}</span>
            <span className={styles.path} title={`${entry.path}${entry.query ? `?${entry.query}` : ''}`}>
              {entry.path.replace(/^\/api/, '')}
              {entry.query ? <span className={styles.query}>?{decodeURIComponent(entry.query)}</span> : null}
            </span>
            <span className={styles.duration}>{entry.durationMs === null ? '…' : `${entry.durationMs} ms`}</span>
            <span className={statusClass(entry)}>{entry.status ?? '·'}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function VitalsSection({ vitals }: { vitals: VitalsSnapshot }) {
  const { t } = useTranslation();
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t('hud.responsiveness')}</h2>
      <ul className={styles.list}>
        <li className={styles.row}>
          <span className={styles.name}>{t('hud.fps')}</span>
          <span className={styles.value}>
            {vitals.fps ?? '–'} <span className={styles.muted}>({vitals.minFps ?? '–'})</span>
          </span>
        </li>
        <li className={styles.row}>
          <span className={styles.name}>{t('hud.longTasks')}</span>
          <span className={styles.value}>
            {vitals.longTasksSupported ? `${vitals.longTaskCount} · ${vitals.longestTaskMs} ms` : t('hud.chromiumOnly')}
          </span>
        </li>
        <li className={styles.row}>
          <span className={styles.name}>{t('hud.slowestInteraction')}</span>
          <span className={styles.value}>{vitals.slowest ? `${vitals.slowest.durationMs} ms` : '–'}</span>
        </li>
        {vitals.slowest ? (
          <li className={styles.detail}>
            {t('hud.interactionOn', { type: vitals.slowest.type, target: vitals.slowest.target })}
          </li>
        ) : null}
        <li className={styles.row}>
          <span className={styles.name}>{t('hud.inp')}</span>
          <span className={vitals.inpMs !== null && vitals.inpMs > 200 ? styles.valueBad : styles.value}>
            {vitals.inpMs === null ? '–' : `${vitals.inpMs} ms`}
          </span>
        </li>
      </ul>
    </section>
  );
}

function ApiSection({ exercise }: { exercise: HudExercise | null }) {
  const { t } = useTranslation();
  const settings = useApiSettings();
  const preset =
    LATENCY_PRESETS.find((item) => item.value !== 'default' && sameLatency(item.value, settings.latencyMs)) ?? null;
  const selectedLatency = exercise && sameLatency(exercise.defaultApi.latencyMs, settings.latencyMs) ? 'default' : (preset?.id ?? 'custom');

  const presetLabel = (value: Latency | 'default') => {
    if (value === 'default') return exercise ? t('hud.exerciseDefaultWith', { latency: describeLatency(exercise.defaultApi.latencyMs) }) : t('hud.exerciseDefault');
    return typeof value === 'number' ? describeLatency(value) : t('hud.random', { min: value[0], max: value[1] });
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{t('hud.fakeApi')}</h2>
      {getMockApiMode() === 'in-page' ? <p className={styles.note}>{t('hud.inPage')}</p> : null}
      <label className={styles.control}>
        <span>{t('hud.latency')}</span>
        <select
          value={selectedLatency}
          onChange={(event) => {
            const item = LATENCY_PRESETS.find((option) => option.id === event.target.value);
            if (!item) return;
            apiConfig.set({ latencyMs: item.value === 'default' ? (exercise?.defaultApi.latencyMs ?? 0) : item.value });
          }}
        >
          {LATENCY_PRESETS.filter((item) => item.value !== 'default' || exercise).map((item) => (
            <option key={item.id} value={item.id}>
              {presetLabel(item.value)}
            </option>
          ))}
          {selectedLatency === 'custom' ? <option value="custom">{describeLatency(settings.latencyMs)}</option> : null}
        </select>
      </label>
      <label className={styles.control}>
        <span>{t('hud.errorRate')}</span>
        <select value={String(settings.errorRate)} onChange={(event) => apiConfig.set({ errorRate: Number(event.target.value) })}>
          {ERROR_RATES.map((rate) => (
            <option key={rate} value={String(rate)}>
              {Math.round(rate * 100)}%
            </option>
          ))}
          {ERROR_RATES.includes(settings.errorRate) ? null : (
            <option value={String(settings.errorRate)}>{Math.round(settings.errorRate * 100)}%</option>
          )}
        </select>
      </label>
    </section>
  );
}
