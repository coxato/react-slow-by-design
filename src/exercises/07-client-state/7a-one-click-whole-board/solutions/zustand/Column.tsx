import { useBoardStore } from './store';
import { TaskCard } from './TaskCard';
import styles from './SprintBoard.module.css';

export function Column({ id, nextColumnId }: { id: string; nextColumnId: string | undefined }) {
  const column = useBoardStore((state) => state.columns[id]);
  const points = useBoardStore((state) => state.columns[id].taskIds.reduce((sum, taskId) => sum + state.tasks[taskId].points, 0));
  const nextColumnTitle = useBoardStore((state) => (nextColumnId ? state.columns[nextColumnId].title : undefined));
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
