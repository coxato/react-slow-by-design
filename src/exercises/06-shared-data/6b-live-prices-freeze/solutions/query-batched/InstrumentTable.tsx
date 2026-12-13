import { useQuery } from '@tanstack/react-query';
import { InstrumentRow } from './InstrumentRow';
import { instrumentsQuery, type InstrumentBoard } from './queries';
import styles from './MarketBoard.module.css';

const selectIds = (board: InstrumentBoard) => board.ids;

export function InstrumentTable() {
  // The list of ids never changes while prices stream, so the table renders once.
  const { data: ids = [] } = useQuery({ ...instrumentsQuery, select: selectIds });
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
