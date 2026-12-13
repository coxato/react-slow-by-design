import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Spinner } from '@shared/ui';
import { instrumentsKey, type PriceStream } from './api';
import { FeedSpeedControl, MESSAGES_PER_SECOND, type FeedSpeed } from './FeedSpeed';
import { InstrumentTable } from './InstrumentTable';
import { applyPrices, instrumentsQuery, type InstrumentBoard } from './queries';
import { SectorTotals } from './SectorTotals';
import { TopMovers } from './TopMovers';
import styles from './MarketBoard.module.css';

const countInstruments = (board: InstrumentBoard) => board.ids.length;

export function MarketBoard({ stream }: { stream: PriceStream }) {
  const queryClient = useQueryClient();
  // Only the count: the board itself doesn't re-render when prices change.
  const instruments = useQuery({ ...instrumentsQuery, select: countInstruments });
  const [live, setLive] = useState(true);
  const [speed, setSpeed] = useState<FeedSpeed>('slow');

  useEffect(() => {
    stream.setMessagesPerSecond(MESSAGES_PER_SECOND[speed]);
  }, [stream, speed]);
  const loaded = instruments.isSuccess;

  useEffect(() => {
    if (!live || !loaded) return;
    // 1. Collect prices as they arrive (the latest one per instrument wins)...
    const pending = new Map<string, number>();
    let frame = 0;
    // 2. ...and write them to the cache once per frame, in one update.
    const flush = () => {
      frame = 0;
      if (pending.size === 0) return;
      const prices = new Map(pending);
      pending.clear();
      queryClient.setQueryData<InstrumentBoard>(instrumentsKey, (board) => board && applyPrices(board, prices));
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
  }, [live, loaded, stream, queryClient]);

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
      ) : instruments.isError ? (
        <p role="alert">Could not load the instruments.</p>
      ) : (
        <div className={styles.center}>
          <Spinner size="large" label="Loading instruments" />
        </div>
      )}
    </div>
  );
}
