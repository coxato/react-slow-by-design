import { useState } from 'react';
import { Avatar } from './Avatar';
import { RenameForm } from './RenameForm';
import { useBoardStore } from './store';
import styles from './SprintBoard.module.css';

export function TeamPanel() {
  const memberIds = useBoardStore((state) => state.memberIds);
  const [editingId, setEditingId] = useState<string | null>(null);
  return (
    <aside className={styles.team} aria-labelledby="team-title">
      <h3 id="team-title" className={styles.teamTitle}>
        Team
      </h3>
      <ul className={styles.members}>
        {memberIds.map((id) => (
          <MemberItem key={id} id={id} editing={editingId === id} onEdit={setEditingId} />
        ))}
      </ul>
    </aside>
  );
}

function MemberItem({ id, editing, onEdit }: { id: string; editing: boolean; onEdit: (id: string | null) => void }) {
  const member = useBoardStore((state) => state.members[id]);
  // A number: re-renders only when the count changes.
  const assigned = useBoardStore((state) => Object.values(state.tasks).filter((task) => task.assigneeId === id).length);
  const renameMember = useBoardStore((state) => state.renameMember);
  return (
    <li className={styles.member}>
      <div className={styles.memberRow}>
        <Avatar memberId={member.id} name={member.name} />
        <span className={styles.memberName}>
          {member.name}
          <span className={styles.memberMeta}>{assigned} tasks</span>
        </span>
        {editing ? null : (
          // Keep: the checks open the form with the button named "Rename <member name>".
          <button type="button" className={styles.linkButton} aria-label={`Rename ${member.name}`} onClick={() => onEdit(member.id)}>
            Rename
          </button>
        )}
      </div>
      {editing ? (
        <RenameForm
          initialName={member.name}
          onSave={(name) => {
            renameMember(member.id, name);
            onEdit(null);
          }}
          onCancel={() => onEdit(null)}
        />
      ) : null}
    </li>
  );
}
