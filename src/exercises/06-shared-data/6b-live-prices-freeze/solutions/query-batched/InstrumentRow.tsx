import { useQuery } from '@tanstack/react-query';
import { memo, useCallback } from 'react';
import { useRenderTracker } from '@shared/perf';
import { changePercent, changeTone, formatChange, formatPrice } from './format';
import { instrumentsQuery, type InstrumentBoard } from './queries';
import styles from './MarketBoard.module.css';

/** One row reads one entry of the cache: it re-renders only when that entry is replaced. */
export const InstrumentRow = memo(function InstrumentRow({ id }: { id: string }) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('InstrumentRow');
  const selectInstrument = useCallback((board: InstrumentBoard) => board.byId[id], [id]);
  const { data: instrument } = useQuery({ ...instrumentsQuery, select: selectInstrument });
  if (!instrument) return null;
  const change = changePercent(instrument);
  return (
    // Keep: the checks find each row by data-testid="instrument-row" and data-instrument-id.
    <tr data-testid="instrument-row" data-instrument-id={instrument.id}>
      <td className={styles.symbol}>{instrument.symbol}</td>
      <td>{instrument.name}</td>
      <td className={styles.muted}>{instrument.sector}</td>
      {/* Keep: the checks read the price (two decimals) from data-testid="instrument-price". */}
      <td className={styles.numeric} data-testid="instrument-price">
        {formatPrice(instrument.price)}
      </td>
      <td className={[styles.numeric, styles[changeTone(change)]].join(' ')}>{formatChange(change)}</td>
    </tr>
  );
});
