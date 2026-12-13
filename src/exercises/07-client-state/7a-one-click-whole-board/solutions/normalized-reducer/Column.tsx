import type { SprintMember } from '@shared/data';
import type { ActionDispatch } from 'react';
import type { BoardAction, Column as ColumnData, Task } from './board';
import { TaskCard } from './TaskCard';
import styles from './SprintBoard.module.css';

interface ColumnProps {
  column: ColumnData;
  nextColumnTitle: string | undefined;
  tasks: Record<string, Task>;
  members: Record<string, SprintMember>;
  dispatch: ActionDispatch<[BoardAction]>;
}

export function Column({ column, nextColumnTitle, tasks, members, dispatch }: ColumnProps) {
  const points = column.taskIds.reduce((sum, id) => sum + tasks[id].points, 0);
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
        {column.taskIds.map((id) => {
          const task = tasks[id];
          return (
            <li key={id}>
              {/* Same task and member objects as last time → memo skips the card. */}
              <TaskCard task={task} assignee={members[task.assigneeId]} nextColumnTitle={nextColumnTitle} dispatch={dispatch} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
