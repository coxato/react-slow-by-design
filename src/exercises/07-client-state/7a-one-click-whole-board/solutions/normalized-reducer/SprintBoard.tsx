import { useReducer } from 'react';
import { boardReducer, createInitialState } from './board';
import { Column } from './Column';
import { TeamPanel } from './TeamPanel';
import styles from './SprintBoard.module.css';

export function SprintBoard() {
  const [state, dispatch] = useReducer(boardReducer, undefined, createInitialState);
  const tasks = Object.values(state.tasks);
  const totalPoints = tasks.reduce((sum, task) => sum + task.points, 0);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>Sprint 42 · Planning</h2>
        <p className={styles.subtitle}>
          {tasks.length} tasks · {totalPoints} points · draft saved in this browser
        </p>
      </header>
      <div className={styles.layout}>
        <div className={styles.board}>
          {state.columnIds.map((id, index) => (
            <Column
              key={id}
              column={state.columns[id]}
              nextColumnTitle={state.columns[state.columnIds[index + 1]]?.title}
              tasks={state.tasks}
              members={state.members}
              dispatch={dispatch}
            />
          ))}
        </div>
        <TeamPanel state={state} dispatch={dispatch} />
      </div>
    </div>
  );
}
