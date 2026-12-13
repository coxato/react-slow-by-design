import { useRenderTracker } from '@shared/perf';
import type { SprintDraftTask } from '@shared/data';
import { Avatar } from './Avatar';
import styles from './SprintBoard.module.css';

interface TaskCardProps {
  task: SprintDraftTask;
  nextColumnTitle: string | undefined;
  onTogglePriority: (taskId: string) => void;
  onMove: (taskId: string) => void;
}

export function TaskCard({ task, nextColumnTitle, onTogglePriority, onMove }: TaskCardProps) {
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
          onClick={() => onTogglePriority(task.id)}
        >
          {task.priority ? '★' : '☆'}
        </button>
      </div>
      <div className={styles.cardBottom}>
        <span className={styles.assignee}>
          <Avatar memberId={task.assignee.id} name={task.assignee.name} />
          {/* Keep: the checks read the assignee's name from data-testid="task-assignee". */}
          <span data-testid="task-assignee">{task.assignee.name}</span>
        </span>
        <span className={styles.points}>
          {task.points} {task.points === 1 ? 'pt' : 'pts'}
        </span>
      </div>
      {nextColumnTitle ? (
        // Keep: the checks move a card with the button named "Move to <next column>".
        <button type="button" className={styles.moveButton} onClick={() => onMove(task.id)}>
          Move to {nextColumnTitle} <span aria-hidden="true">→</span>
        </button>
      ) : null}
    </article>
  );
}
