import { useRenderTracker } from '@shared/perf';
import { useNow } from './clockStore';
import styles from './Shop.module.css';

const timeFormat = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export function Clock() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('Clock');
  // Subscribes to the clock store only: a tick renders this component and nothing else.
  const now = useNow();
  return (
    <time className={styles.clock} dateTime={now.toISOString()}>
      Store time {timeFormat.format(now)}
    </time>
  );
}
