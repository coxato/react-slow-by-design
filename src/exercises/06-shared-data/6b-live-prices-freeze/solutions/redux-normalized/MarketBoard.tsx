import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Spinner } from '@shared/ui';
import { fetchInstruments, instrumentsKey, type PriceStream, type PriceUpdate } from './api';
import { FeedSpeedControl, MESSAGES_PER_SECOND, type FeedSpeed } from './FeedSpeed';
import { InstrumentTable } from './InstrumentTable';
import { SectorTotals } from './SectorTotals';
import { pricesUpdated, selectLoaded, snapshotLoaded, useAppDispatch, useAppSelector } from './store';
import { TopMovers } from './TopMovers';
import styles from './MarketBoard.module.css';

export function MarketBoard({ stream }: { stream: PriceStream }) {
  const dispatch = useAppDispatch();
  // TanStack Query loads the first snapshot once (loading and error states included)...
  const snapshot = useQuery({ queryKey: instrumentsKey, queryFn: fetchInstruments, staleTime: Infinity });
  // ...and hands it to the store, which owns the live data from then on. The UI never reads the query data.
  useEffect(() => {
    if (snapshot.data) dispatch(snapshotLoaded(snapshot.data));
  }, [snapshot.data, dispatch]);

  const loaded = useAppSelector(selectLoaded);
  const [live, setLive] = useState(true);
  const [speed, setSpeed] = useState<FeedSpeed>('slow');

  useEffect(() => {
    stream.setMessagesPerSecond(MESSAGES_PER_SECOND[speed]);
  }, [stream, speed]);

  useEffect(() => {
    if (!live || !loaded) return;
    // Collect updates as they arrive (latest price per instrument wins), dispatch once per frame.
    const pending = new Map<string, number>();
    let frame = 0;
    const flush = () => {
      frame = 0;
      if (pending.size === 0) return;
      const updates: PriceUpdate[] = [...pending].map(([id, price]) => ({ id, price }));
      pending.clear();
      dispatch(pricesUpdated(updates));
    };
    const unsubscribe = stream.subscribe((message) => {
      for (const update of message.updates) pending.set(update.id, update.price);
      if (!frame) frame = requestAnimationFrame(flush);
    });
    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
      flush(); // Don't drop the prices that arrived since the last frame.
    };
  }, [live, loaded, stream, dispatch]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h2 className={styles.title}>Markets</h2>
          <p className={styles.subtitle}>2,000 instruments, priced live.</p>
        </div>
        <div className={styles.liveControls}>
          <FeedSpeedControl value={speed} onChange={setSpeed} />
          <div className={styles.liveStatus}>
            <span className={live ? styles.liveOn : styles.liveOff}>
              <span className={styles.liveDot} aria-hidden="true" />
              {live ? 'Live' : 'Paused'}
            </span>
            {/* Keep: the checks stop the feed with the button named "Pause live prices". */}
            <button type="button" className={styles.pauseButton} onClick={() => setLive(!live)}>
              {live ? 'Pause live prices' : 'Resume live prices'}
            </button>
          </div>
        </div>
      </header>

      {loaded ? (
        <>
          <div className={styles.widgets}>
            <TopMovers />
            <SectorTotals />
          </div>
          <InstrumentTable />
        </>
      ) : snapshot.isError ? (
        <p role="alert">Could not load the instruments.</p>
      ) : (
        <div className={styles.center}>
          <Spinner size="large" label="Loading instruments" />
        </div>
      )}
    </div>
  );
}
