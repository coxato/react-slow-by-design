import { useRenderTracker } from '@shared/perf';
import type { Instrument } from './api';
import { changePercent, changeTone, formatChange, formatPrice } from './format';
import styles from './MarketBoard.module.css';

export function InstrumentRow({ instrument }: { instrument: Instrument }) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('InstrumentRow');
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
}
