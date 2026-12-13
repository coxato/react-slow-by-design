import { useEffect, useState } from 'react';
import { useRenderTracker } from '@shared/perf';
import styles from './Shop.module.css';

const timeFormat = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** The only component that shows the time owns it: a tick renders the clock and nothing else. */
export function Clock() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('Clock');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <time className={styles.clock} dateTime={now.toISOString()}>
      Store time {timeFormat.format(now)}
    </time>
  );
}
