import { useState, type ActionDispatch } from 'react';
import { Avatar } from './Avatar';
import type { BoardAction, BoardState } from './board';
import { RenameForm } from './RenameForm';
import styles from './SprintBoard.module.css';

export function TeamPanel({ state, dispatch }: { state: BoardState; dispatch: ActionDispatch<[BoardAction]> }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const tasks = Object.values(state.tasks);
  return (
    <aside className={styles.team} aria-labelledby="team-title">
      <h3 id="team-title" className={styles.teamTitle}>
        Team
      </h3>
      <ul className={styles.members}>
        {state.memberIds.map((id) => {
          const member = state.members[id];
          const assigned = tasks.filter((task) => task.assigneeId === id).length;
          return (
            <li key={id} className={styles.member}>
              <div className={styles.memberRow}>
                <Avatar memberId={member.id} name={member.name} />
                <span className={styles.memberName}>
                  {member.name}
                  <span className={styles.memberMeta}>{assigned} tasks</span>
                </span>
                {editingId === id ? null : (
                  // Keep: the checks open the form with the button named "Rename <member name>".
                  <button type="button" className={styles.linkButton} aria-label={`Rename ${member.name}`} onClick={() => setEditingId(id)}>
                    Rename
                  </button>
                )}
              </div>
              {editingId === id ? (
                <RenameForm
                  initialName={member.name}
                  onSave={(name) => {
                    dispatch({ type: 'memberRenamed', memberId: id, name });
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
