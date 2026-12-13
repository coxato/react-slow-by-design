import { Column } from './Column';
import { useBoardStore } from './store';
import { TeamPanel } from './TeamPanel';
import styles from './SprintBoard.module.css';

const sumPoints = (tasks: Record<string, { points: number }>) => Object.values(tasks).reduce((sum, task) => sum + task.points, 0);

export function SprintBoard() {
  const columnIds = useBoardStore((state) => state.columnIds);
  const taskCount = useBoardStore((state) => Object.keys(state.tasks).length);
  const totalPoints = useBoardStore((state) => sumPoints(state.tasks));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>Sprint 42 · Planning</h2>
        <p className={styles.subtitle}>
          {taskCount} tasks · {totalPoints} points · draft saved in this browser
        </p>
      </header>
      <div className={styles.layout}>
        <div className={styles.board}>
          {columnIds.map((id, index) => (
            <Column key={id} id={id} nextColumnId={columnIds[index + 1]} />
          ))}
        </div>
        <TeamPanel />
      </div>
    </div>
  );
}
