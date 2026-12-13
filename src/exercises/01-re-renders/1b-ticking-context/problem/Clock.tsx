import { useRenderTracker } from '@shared/perf';
import { useApp } from './AppContext';
import styles from './Shop.module.css';

const timeFormat = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export function Clock() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('Clock');
  const { now } = useApp();
  return (
    <time className={styles.clock} dateTime={now.toISOString()}>
      Store time {timeFormat.format(now)}
    </time>
  );
}
