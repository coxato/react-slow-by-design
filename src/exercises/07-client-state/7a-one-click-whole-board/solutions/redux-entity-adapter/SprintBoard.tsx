import { Column } from './Column';
import { selectColumnIds, selectTaskCount, selectTotalPoints, useAppSelector } from './store';
import { TeamPanel } from './TeamPanel';
import styles from './SprintBoard.module.css';

export function SprintBoard() {
  const columnIds = useAppSelector(selectColumnIds);
  const taskCount = useAppSelector(selectTaskCount);
  const totalPoints = useAppSelector(selectTotalPoints);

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
