import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Spinner } from '@shared/ui';
import { fetchInstruments, instrumentsKey, type Instrument, type PriceStream, type PriceUpdate } from './api';
import { FeedSpeedControl, MESSAGES_PER_SECOND, type FeedSpeed } from './FeedSpeed';
import { InstrumentTable } from './InstrumentTable';
import { SectorTotals } from './SectorTotals';
import { TopMovers } from './TopMovers';
import styles from './MarketBoard.module.css';

function applyUpdates(instruments: Instrument[], updates: PriceUpdate[]): Instrument[] {
  const prices = new Map(updates.map((update) => [update.id, update.price]));
  return instruments.map((instrument) => {
    const price = prices.get(instrument.id);
    return price === undefined ? instrument : { ...instrument, price };
  });
}

export function MarketBoard({ stream }: { stream: PriceStream }) {
  const queryClient = useQueryClient();
  const instruments = useQuery({ queryKey: instrumentsKey, queryFn: fetchInstruments, staleTime: Infinity });
  const [live, setLive] = useState(true);
  const [speed, setSpeed] = useState<FeedSpeed>('slow');

  useEffect(() => {
    stream.setMessagesPerSecond(MESSAGES_PER_SECOND[speed]);
  }, [stream, speed]);
  const loaded = instruments.isSuccess;

  useEffect(() => {
    if (!live || !loaded) return;
    return stream.subscribe((message) => {
      queryClient.setQueryData<Instrument[]>(instrumentsKey, (current) => current && applyUpdates(current, message.updates));
    });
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

      {instruments.data ? (
        <>
          <div className={styles.widgets}>
            <TopMovers instruments={instruments.data} />
            <SectorTotals instruments={instruments.data} />
          </div>
          <InstrumentTable instruments={instruments.data} />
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
