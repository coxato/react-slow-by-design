import { useState } from 'react';
import { getSprintDraft, type SprintDraft } from '@shared/data';
import { Column } from './Column';
import { TeamPanel } from './TeamPanel';
import styles from './SprintBoard.module.css';

export function SprintBoard() {
  // The saved draft is read-only: work on a copy.
  const [draft, setDraft] = useState(() => structuredClone(getSprintDraft()));

  function updateDraft(change: (draft: SprintDraft) => void) {
    setDraft((current) => {
      const next = structuredClone(current);
      change(next);
      return next;
    });
  }

  function togglePriority(taskId: string) {
    updateDraft((next) => {
      for (const column of next.columns) {
        const task = column.tasks.find((candidate) => candidate.id === taskId);
        if (task) task.priority = !task.priority;
      }
    });
  }

  function moveTask(taskId: string) {
    updateDraft((next) => {
      const from = next.columns.findIndex((column) => column.tasks.some((task) => task.id === taskId));
      const to = next.columns[from + 1];
      if (from === -1 || !to) return;
      const [task] = next.columns[from].tasks.splice(
        next.columns[from].tasks.findIndex((candidate) => candidate.id === taskId),
        1,
      );
      to.tasks.unshift(task);
    });
  }

  function renameMember(memberId: string, name: string) {
    updateDraft((next) => {
      for (const member of next.team) if (member.id === memberId) member.name = name;
      for (const column of next.columns) {
        for (const task of column.tasks) if (task.assignee.id === memberId) task.assignee.name = name;
      }
    });
  }

  const allTasks = draft.columns.flatMap((column) => column.tasks);
  const totalPoints = allTasks.reduce((sum, task) => sum + task.points, 0);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h2 className={styles.title}>Sprint 42 · Planning</h2>
        <p className={styles.subtitle}>
          {allTasks.length} tasks · {totalPoints} points · draft saved in this browser
        </p>
      </header>
      <div className={styles.layout}>
        <div className={styles.board}>
          {draft.columns.map((column, index) => (
            <Column
              key={column.id}
              column={column}
              nextColumnTitle={draft.columns[index + 1]?.title}
              onTogglePriority={togglePriority}
              onMove={moveTask}
            />
          ))}
        </div>
        <TeamPanel team={draft.team} tasks={allTasks} onRename={renameMember} />
      </div>
    </div>
  );
}
