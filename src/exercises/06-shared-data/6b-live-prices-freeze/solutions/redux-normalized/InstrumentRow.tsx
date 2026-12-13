import { memo } from 'react';
import { useRenderTracker } from '@shared/perf';
import { changePercent, changeTone, formatChange, formatPrice } from './format';
import { selectInstrumentById, useAppSelector } from './store';
import styles from './MarketBoard.module.css';

/** One row selects one entity: it re-renders only when that entity changes. */
export const InstrumentRow = memo(function InstrumentRow({ id }: { id: string }) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('InstrumentRow');
  const instrument = useAppSelector((state) => selectInstrumentById(state, id));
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
