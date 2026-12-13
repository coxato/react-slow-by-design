import { useQuery } from '@tanstack/react-query';
import { useRenderTracker } from '@shared/perf';
import type { Instrument } from './api';
import { changePercent, formatChange, formatPrice } from './format';
import { allInstruments, instrumentsQuery, type InstrumentBoard } from './queries';
import styles from './MarketBoard.module.css';

const SHOWN = 5;

function selectMovers(board: InstrumentBoard) {
  const sorted = allInstruments(board).sort((a, b) => changePercent(b) - changePercent(a));
  return { gainers: sorted.slice(0, SHOWN), losers: sorted.slice(-SHOWN).reverse() };
}

export function TopMovers() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('TopMovers');
  // Runs when the cache changes: at most once per frame, because the feed is flushed once per frame.
  const { data } = useQuery({ ...instrumentsQuery, select: selectMovers });
  if (!data) return null;
  const { gainers, losers } = data;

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
