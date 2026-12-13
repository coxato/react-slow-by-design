import { memo } from 'react';
import { useRenderTracker } from '@shared/perf';
import { Avatar } from './Avatar';
import { useBoardStore } from './store';
import styles from './SprintBoard.module.css';

/** Reads its own task and its assignee by id: renders only when one of them changes. */
export const TaskCard = memo(function TaskCard({ id, nextColumnTitle }: { id: string; nextColumnTitle: string | undefined }) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('TaskCard');
  const task = useBoardStore((state) => state.tasks[id]);
  const assignee = useBoardStore((state) => state.members[task.assigneeId]);
  // Actions never change, so selecting them never causes a render.
  const togglePriority = useBoardStore((state) => state.togglePriority);
  const moveTask = useBoardStore((state) => state.moveTask);
  return (
    // Keep: the checks find each card by data-testid="task-card" and data-task-id.
    <article data-testid="task-card" data-task-id={task.id} className={task.priority ? `${styles.card} ${styles.priorityCard}` : styles.card}>
      <div className={styles.cardTop}>
        <h4 className={styles.cardTitle}>{task.title}</h4>
        {/* Keep: the checks press the button named "Priority" (aria-pressed shows the state). */}
        <button
          type="button"
          className={styles.priorityButton}
          aria-label="Priority"
          aria-pressed={task.priority}
          title={task.priority ? 'Remove priority' : 'Mark as priority'}
          onClick={() => togglePriority(task.id)}
        >
          {task.priority ? '★' : '☆'}
        </button>
      </div>
      <div className={styles.cardBottom}>
        <span className={styles.assignee}>
          <Avatar memberId={assignee.id} name={assignee.name} />
          {/* Keep: the checks read the assignee's name from data-testid="task-assignee". */}
          <span data-testid="task-assignee">{assignee.name}</span>
        </span>
        <span className={styles.points}>
          {task.points} {task.points === 1 ? 'pt' : 'pts'}
        </span>
      </div>
      {nextColumnTitle ? (
        // Keep: the checks move a card with the button named "Move to <next column>".
        <button type="button" className={styles.moveButton} onClick={() => moveTask(task.id)}>
          Move to {nextColumnTitle} <span aria-hidden="true">→</span>
        </button>
      ) : null}
    </article>
  );
});
