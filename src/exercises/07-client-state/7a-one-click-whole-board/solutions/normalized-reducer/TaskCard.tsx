import { memo, type ActionDispatch } from 'react';
import type { SprintMember } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { Avatar } from './Avatar';
import type { BoardAction, Task } from './board';
import styles from './SprintBoard.module.css';

interface TaskCardProps {
  task: Task;
  assignee: SprintMember;
  nextColumnTitle: string | undefined;
  /** `dispatch` never changes, unlike a callback created in the parent on every render. */
  dispatch: ActionDispatch<[BoardAction]>;
}

export const TaskCard = memo(function TaskCard({ task, assignee, nextColumnTitle, dispatch }: TaskCardProps) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('TaskCard');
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
          onClick={() => dispatch({ type: 'priorityToggled', taskId: task.id })}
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
        <button type="button" className={styles.moveButton} onClick={() => dispatch({ type: 'taskMoved', taskId: task.id })}>
          Move to {nextColumnTitle} <span aria-hidden="true">→</span>
        </button>
      ) : null}
    </article>
  );
});
