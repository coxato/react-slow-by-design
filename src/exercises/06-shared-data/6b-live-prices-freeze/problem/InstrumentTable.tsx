import type { Instrument } from './api';
import { InstrumentRow } from './InstrumentRow';
import styles from './MarketBoard.module.css';

export function InstrumentTable({ instruments }: { instruments: Instrument[] }) {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Symbol</th>
            <th scope="col">Name</th>
            <th scope="col">Sector</th>
            <th scope="col" className={styles.numeric}>
              Price
            </th>
            <th scope="col" className={styles.numeric}>
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          {instruments.map((instrument) => (
            <InstrumentRow key={instrument.id} instrument={instrument} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
