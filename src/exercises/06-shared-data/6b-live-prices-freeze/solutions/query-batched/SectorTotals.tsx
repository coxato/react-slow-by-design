import { useQuery } from '@tanstack/react-query';
import { useRenderTracker } from '@shared/perf';
import type { Instrument } from './api';
import { changePercent, changeTone, formatChange } from './format';
import { allInstruments, instrumentsQuery, type InstrumentBoard } from './queries';
import styles from './MarketBoard.module.css';

interface SectorSummary {
  sector: string;
  count: number;
  averageChange: number;
  advancing: number;
}

function summarize(instruments: Instrument[]): SectorSummary[] {
  const bySector = new Map<string, SectorSummary>();
  for (const instrument of instruments) {
    const summary = bySector.get(instrument.sector) ?? { sector: instrument.sector, count: 0, averageChange: 0, advancing: 0 };
    const change = changePercent(instrument);
    summary.averageChange = (summary.averageChange * summary.count + change) / (summary.count + 1);
    summary.count += 1;
    if (change > 0) summary.advancing += 1;
    bySector.set(instrument.sector, summary);
  }
  return [...bySector.values()].sort((a, b) => a.sector.localeCompare(b.sector));
}

const selectSectors = (board: InstrumentBoard) => summarize(allInstruments(board));

export function SectorTotals() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('SectorTotals');
  const { data: sectors = [] } = useQuery({ ...instrumentsQuery, select: selectSectors });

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
