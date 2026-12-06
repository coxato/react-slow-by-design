import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react';
import { apiConfig, describeLatency, type Latency } from '../api/config';
import { requestLog, type RequestLogEntry } from '../api/requestLog';
import { perfRegistry, type PerfSnapshot } from '../perf/registry';
import { readStorage, writeStorage } from '../storage';
import { hudBridge, type HudExercise } from './bridge';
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

const LATENCY_PRESETS: { label: string; value: Latency | 'default' }[] = [
  { label: 'Exercise default', value: 'default' },
  { label: '0 ms', value: 0 },
  { label: '150 ms', value: 150 },
  { label: '600 ms', value: 600 },
  { label: '1500 ms', value: 1500 },
  { label: 'Random 100–900 ms', value: [100, 900] },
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

  if (!open) {
    return (
      <button type="button" data-perf-hud className={styles.pill} onClick={() => toggle(true)} title="Show the Perf HUD (Alt+P)">
        Perf HUD <kbd>Alt+P</kbd>
      </button>
    );
  }

  return (
    <aside data-perf-hud className={styles.panel} style={{ left: position.x, top: position.y, width: PANEL_WIDTH }} aria-label="Perf HUD">
      <header
        className={styles.header}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className={styles.title}>Perf HUD</span>
        <span className={styles.headerActions}>
          <button type="button" className={styles.textButton} onClick={resetCounters} title="Reset counters">
            Reset
          </button>
          <button type="button" className={styles.iconButton} onClick={() => toggle(false)} aria-label="Hide the Perf HUD (Alt+P)">
            ×
          </button>
        </span>
      </header>

      <div className={styles.body}>
        {bridge.exercise ? <VersionSwitch exercise={bridge.exercise} /> : null}
        <RendersSection perf={readings.perf} />
        <RequestsSection count={readings.requestCount} last={readings.lastRequests} />
        <VitalsSection vitals={readings.vitals} />
        <ApiSection exercise={bridge.exercise} />
        <p className={styles.tip}>Tip: enable 4× CPU throttling in DevTools → Performance.</p>
      </div>
    </aside>
  );
}

function VersionSwitch({ exercise }: { exercise: HudExercise }) {
  const [pending, setPending] = useState<string | null>(null);
  const consentKey = `solution-consent:${exercise.id}`;

  const choose = (version: string) => {
    if (version !== 'problem' && !readStorage(consentKey, false)) {
      setPending(version);
      return;
    }
    hudBridge.selectVersion(version);
  };

  const confirm = () => {
    writeStorage(consentKey, true);
    if (pending) hudBridge.selectVersion(pending);
    setPending(null);
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Version · {exercise.id}</h2>
      <div className={styles.segmented} role="radiogroup" aria-label="Problem or solution">
        {exercise.versions.map((item) => (
          <button
            key={item.version}
            type="button"
            role="radio"
            aria-checked={exercise.currentVersion === item.version}
            className={exercise.currentVersion === item.version ? styles.segmentActive : styles.segment}
            onClick={() => choose(item.version)}
            title={item.label}
          >
            {item.label}
          </button>
        ))}
      </div>
      {pending ? (
        <div className={styles.confirm} role="alertdialog" aria-label="Show a solution?">
          <p>Show a solution? You can keep trying first.</p>
          <div className={styles.confirmActions}>
            <button type="button" className={styles.primaryButton} onClick={confirm}>
              Show solution
            </button>
            <button type="button" className={styles.textButton} onClick={() => setPending(null)}>
              Keep trying
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function RendersSection({ perf }: { perf: PerfSnapshot }) {
  const commits = Object.entries(perf.commits).sort((a, b) => b[1] - a[1]);
  const calls = Object.entries(perf.calls).sort((a, b) => b[1] - a[1]);
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Render commits</h2>
      {commits.length === 0 ? <p className={styles.empty}>No tracked renders yet.</p> : null}
      <ul className={styles.list}>
        {commits.map(([name, count]) => (
          <li key={name} className={styles.row}>
            <span className={styles.name}>{name}</span>
            <span className={styles.value}>{count.toLocaleString('en-US')}</span>
          </li>
        ))}
      </ul>
      {calls.length > 0 ? (
        <>
          <h2 className={styles.sectionTitle}>Tracked calls</h2>
          <ul className={styles.list}>
            {calls.map(([name, count]) => (
              <li key={name} className={styles.row}>
                <span className={styles.name}>{name}()</span>
                <span className={styles.value}>{count.toLocaleString('en-US')}</span>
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
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>
        Requests <span className={styles.count}>{count}</span>
      </h2>
      {last.length === 0 ? <p className={styles.empty}>No requests yet.</p> : null}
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
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Responsiveness</h2>
      <ul className={styles.list}>
        <li className={styles.row}>
          <span className={styles.name}>FPS (lowest since reset)</span>
          <span className={styles.value}>
            {vitals.fps ?? '–'} <span className={styles.muted}>({vitals.minFps ?? '–'})</span>
          </span>
        </li>
        <li className={styles.row}>
          <span className={styles.name}>Long tasks · longest</span>
          <span className={styles.value}>
            {vitals.longTasksSupported ? `${vitals.longTaskCount} · ${vitals.longestTaskMs} ms` : 'Chromium only'}
          </span>
        </li>
        <li className={styles.row}>
          <span className={styles.name}>Slowest interaction</span>
          <span className={styles.value}>{vitals.slowest ? `${vitals.slowest.durationMs} ms` : '–'}</span>
        </li>
        {vitals.slowest ? (
          <li className={styles.detail}>
            {vitals.slowest.type} on {vitals.slowest.target}
          </li>
        ) : null}
        <li className={styles.row}>
          <span className={styles.name}>INP (whole visit)</span>
          <span className={vitals.inpMs !== null && vitals.inpMs > 200 ? styles.valueBad : styles.value}>
            {vitals.inpMs === null ? '–' : `${vitals.inpMs} ms`}
          </span>
        </li>
      </ul>
    </section>
  );
}

function ApiSection({ exercise }: { exercise: HudExercise | null }) {
  const settings = useApiSettings();
  const preset =
    LATENCY_PRESETS.find((item) => item.value !== 'default' && sameLatency(item.value, settings.latencyMs)) ?? null;
  const selectedLatency = exercise && sameLatency(exercise.defaultApi.latencyMs, settings.latencyMs) ? 'Exercise default' : (preset?.label ?? 'custom');

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Fake API</h2>
      <label className={styles.control}>
        <span>Latency</span>
        <select
          value={selectedLatency}
          onChange={(event) => {
            const item = LATENCY_PRESETS.find((option) => option.label === event.target.value);
            if (!item) return;
            apiConfig.set({ latencyMs: item.value === 'default' ? (exercise?.defaultApi.latencyMs ?? 0) : item.value });
          }}
        >
          {LATENCY_PRESETS.filter((item) => item.value !== 'default' || exercise).map((item) => (
            <option key={item.label} value={item.label}>
              {item.value === 'default' && exercise ? `Exercise default (${describeLatency(exercise.defaultApi.latencyMs)})` : item.label}
            </option>
          ))}
          {selectedLatency === 'custom' ? <option value="custom">{describeLatency(settings.latencyMs)}</option> : null}
        </select>
      </label>
      <label className={styles.control}>
        <span>Error rate</span>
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
