import { selectColumnById, selectColumnPoints, useAppSelector } from './store';
import { TaskCard } from './TaskCard';
import styles from './SprintBoard.module.css';

export function Column({ id, nextColumnId }: { id: string; nextColumnId: string | undefined }) {
  const column = useAppSelector((state) => selectColumnById(state, id));
  const points = useAppSelector((state) => selectColumnPoints(state, id));
  const nextColumnTitle = useAppSelector((state) => (nextColumnId ? selectColumnById(state, nextColumnId).title : undefined));
  return (
    // Keep: the checks find each column by its heading (a region named "To do", "In progress", "Done").
    <section className={styles.column} aria-labelledby={`column-${column.id}`}>
      <header className={styles.columnHeader}>
        <h3 id={`column-${column.id}`} className={styles.columnTitle}>
          {column.title}
        </h3>
        <span className={styles.columnMeta}>
          {column.taskIds.length} · {points} pts
        </span>
      </header>
      <ul className={styles.cards}>
        {column.taskIds.map((taskId) => (
          <li key={taskId}>
            <TaskCard id={taskId} nextColumnTitle={nextColumnTitle} />
          </li>
        ))}
      </ul>
    </section>
  );
}
