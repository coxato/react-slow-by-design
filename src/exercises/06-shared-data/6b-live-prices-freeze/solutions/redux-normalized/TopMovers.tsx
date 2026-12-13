import { useRenderTracker } from '@shared/perf';
import type { Instrument } from './api';
import { changePercent, formatChange, formatPrice } from './format';
import { selectTopMovers, useAppSelector } from './store';
import styles from './MarketBoard.module.css';

export function TopMovers() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('TopMovers');
  // A memoized selector: new result only when the store changed, at most once per frame.
  const { gainers, losers } = useAppSelector(selectTopMovers);

  return (
    <section className={styles.widget} aria-labelledby="top-movers-title">
      <h3 id="top-movers-title" className={styles.widgetTitle}>
        Top movers
      </h3>
      <div className={styles.movers}>
        <MoverList title="Gainers" instruments={gainers} />
        <MoverList title="Losers" instruments={losers} />
      </div>
    </section>
  );
}

function MoverList({ title, instruments }: { title: string; instruments: Instrument[] }) {
  return (
    <div>
      <h4 className={styles.moverTitle}>{title}</h4>
      <ol className={styles.moverList}>
        {instruments.map((instrument) => {
          const change = changePercent(instrument);
          return (
            <li key={instrument.id}>
              <span className={styles.symbol}>{instrument.symbol}</span>
              <span className={styles.numeric}>{formatPrice(instrument.price)}</span>
              <span className={[styles.numeric, change >= 0 ? styles.up : styles.down].join(' ')}>{formatChange(change)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
