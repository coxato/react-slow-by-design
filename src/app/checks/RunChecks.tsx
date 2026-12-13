import { useEffect, useRef, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { setExerciseDone, useProgress } from '../progress';
import { parseAnsi } from './ansi';
import type { RejectReason, RunUpdate } from './protocol';
import { hotTransport, type ChecksTransport } from './transport';
import styles from './RunChecks.module.css';

type Status =
  | { kind: 'running' }
  | { kind: 'passed' }
  | { kind: 'failed' }
  | { kind: 'stopped' }
  | { kind: 'timedOut' }
  | { kind: 'rejected'; reason: RejectReason }
  | { kind: 'disconnected' };

interface RunChecksProps {
  exerciseId: string;
  /** Defaults to the dev server. Without one (online demo, tests), the button is not shown. */
  transport?: ChecksTransport | null;
}

/** "Run checks" in the exercise header: runs `npm run check <id>` on the dev server and shows its output. */
export function RunChecks({ exerciseId, transport = hotTransport }: RunChecksProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  if (!transport) return null;
  return (
    <>
      <button type="button" className={styles.trigger} onClick={() => setOpen(true)}>
        <span aria-hidden="true">▶</span> {t('checks.run')}
      </button>
      {open ? <ChecksDialog exerciseId={exerciseId} transport={transport} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

interface ChecksDialogProps {
  exerciseId: string;
  transport: ChecksTransport;
  onClose: () => void;
}

function ChecksDialog({ exerciseId, transport, onClose }: ChecksDialogProps) {
  const { t } = useTranslation();
  const progress = useProgress();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const outputRef = useRef<HTMLPreElement>(null);
  const [output, setOutput] = useState('');
  // The dialog runs the checks as soon as it opens.
  const [status, setStatus] = useState<Status>({ kind: 'running' });
  const running = status.kind === 'running';

  const start = () => {
    setOutput('');
    setStatus({ kind: 'running' });
    transport.run(exerciseId);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    // A modal dialog where supported (focus stays inside, Esc closes); a plain open dialog elsewhere (jsdom).
    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    const unsubscribe = transport.subscribe((update: RunUpdate) => {
      if (update.type === 'output') setOutput((previous) => previous + update.text);
      else if (update.type === 'rejected') setStatus({ kind: 'rejected', reason: update.reason });
      else if (update.type === 'finished') {
        if (update.timedOut) setStatus({ kind: 'timedOut' });
        else if (update.stopped) setStatus({ kind: 'stopped' });
        else setStatus({ kind: update.code === 0 ? 'passed' : 'failed' });
      }
    });
    const offDisconnect = transport.onDisconnect(() => setStatus({ kind: 'disconnected' }));
    transport.run(exerciseId);
    return () => {
      unsubscribe();
      offDisconnect();
    };
  }, [exerciseId, transport]);

  // Keep the newest output in view.
  useEffect(() => {
    const element = outputRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [output]);

  const close = () => {
    if (running) transport.stop();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="checks-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <header className={styles.header}>
        <h2 id="checks-title" className={styles.title}>
          {t('checks.title', { id: exerciseId })}
        </h2>
        <button type="button" className={styles.close} aria-label={t('checks.close')} onClick={close}>
          ×
        </button>
      </header>
      <p className={styles.note}>
        <Trans i18nKey="checks.note" values={{ id: exerciseId }} components={{ code: <code /> }} />
      </p>

      <pre ref={outputRef} className={styles.output} role="log" aria-label={t('checks.output')}>
        {parseAnsi(output).map((segment, index) => (
          <span
            key={index}
            className={[
              segment.color ? styles[segment.color] : '',
              segment.bold ? styles.bold : '',
              segment.dim ? styles.dim : '',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {segment.text}
          </span>
        ))}
        {running && !output ? <span className={styles.dim}>{t('checks.starting')}</span> : null}
      </pre>

      <footer className={styles.footer}>
        <p className={styles.status} role="status">
          {running ? <span className={styles.spinner} aria-hidden="true" /> : null}
          <StatusText status={status} />
        </p>
        <span className={styles.actions}>
          {status.kind === 'passed' && !progress[exerciseId] ? (
            <button type="button" className={styles.primary} onClick={() => setExerciseDone(exerciseId, true)}>
              {t('checks.markDone')}
            </button>
          ) : null}
          {running ? (
            <button type="button" className={styles.secondary} onClick={() => transport.stop()}>
              {t('checks.stop')}
            </button>
          ) : (
            <button type="button" className={styles.secondary} onClick={start} disabled={status.kind === 'disconnected'}>
              {t('checks.runAgain')}
            </button>
          )}
          <button type="button" className={styles.secondary} onClick={close}>
            {t('checks.close')}
          </button>
        </span>
      </footer>
    </dialog>
  );
}

function StatusText({ status }: { status: Status }) {
  const { t } = useTranslation();
  switch (status.kind) {
    case 'running':
      return <>{t('checks.running')}</>;
    case 'passed':
      return <span className={styles.green}>{t('checks.passed')}</span>;
    case 'failed':
      return <span className={styles.yellow}>{t('checks.failed')}</span>;
    case 'stopped':
      return <>{t('checks.stopped')}</>;
    case 'timedOut':
      return <span className={styles.red}>{t('checks.timedOut')}</span>;
    case 'disconnected':
      return <span className={styles.red}>{t('checks.disconnected')}</span>;
    case 'rejected':
      return <span className={styles.red}>{t(`checks.rejected.${status.reason}`)}</span>;
  }
}
