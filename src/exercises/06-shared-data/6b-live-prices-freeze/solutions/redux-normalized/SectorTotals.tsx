import { useRenderTracker } from '@shared/perf';
import { changeTone, formatChange } from './format';
import { selectSectorTotals, useAppSelector } from './store';
import styles from './MarketBoard.module.css';

export function SectorTotals() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('SectorTotals');
  // A memoized selector: new result only when the store changed, at most once per frame.
  const sectors = useAppSelector(selectSectorTotals);
  return (
    <section className={styles.widget} aria-labelledby="sector-totals-title">
      <h3 id="sector-totals-title" className={styles.widgetTitle}>
        Sectors
      </h3>
      <table className={styles.sectorTable}>
        <thead>
          <tr>
            <th scope="col">Sector</th>
            <th scope="col" className={styles.numeric}>
              Up
            </th>
            <th scope="col" className={styles.numeric}>
              Avg. change
            </th>
          </tr>
        </thead>
        <tbody>
          {sectors.map((sector) => (
            <tr key={sector.sector}>
              <td>{sector.sector}</td>
              <td className={styles.numeric}>
                {sector.advancing}/{sector.count}
              </td>
              <td className={[styles.numeric, styles[changeTone(sector.averageChange)]].join(' ')}>{formatChange(sector.averageChange)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
