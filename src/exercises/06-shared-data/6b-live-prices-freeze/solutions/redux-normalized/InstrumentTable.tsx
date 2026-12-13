import { InstrumentRow } from './InstrumentRow';
import { selectInstrumentIds, useAppSelector } from './store';
import styles from './MarketBoard.module.css';

export function InstrumentTable() {
  // `ids` keeps its reference through price updates, so the table renders once.
  const ids = useAppSelector(selectInstrumentIds);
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
          {ids.map((id) => (
            <InstrumentRow key={id} id={id} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
