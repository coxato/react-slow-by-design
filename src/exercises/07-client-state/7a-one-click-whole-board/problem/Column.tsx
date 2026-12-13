import type { SprintDraftColumn } from '@shared/data';
import { TaskCard } from './TaskCard';
import styles from './SprintBoard.module.css';

interface ColumnProps {
  column: SprintDraftColumn;
  nextColumnTitle: string | undefined;
  onTogglePriority: (taskId: string) => void;
  onMove: (taskId: string) => void;
}

export function Column({ column, nextColumnTitle, onTogglePriority, onMove }: ColumnProps) {
  const points = column.tasks.reduce((sum, task) => sum + task.points, 0);
  return (
    // Keep: the checks find each column by its heading (a region named "To do", "In progress", "Done").
    <section className={styles.column} aria-labelledby={`column-${column.id}`}>
      <header className={styles.columnHeader}>
        <h3 id={`column-${column.id}`} className={styles.columnTitle}>
          {column.title}
        </h3>
        <span className={styles.columnMeta}>
          {column.tasks.length} · {points} pts
        </span>
      </header>
      <ul className={styles.cards}>
        {column.tasks.map((task) => (
          <li key={task.id}>
            <TaskCard task={task} nextColumnTitle={nextColumnTitle} onTogglePriority={onTogglePriority} onMove={onMove} />
          </li>
        ))}
      </ul>
    </section>
  );
}
