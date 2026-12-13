import { useState } from 'react';
import { Avatar } from './Avatar';
import { RenameForm } from './RenameForm';
import { memberRenamed, selectAssignedCount, selectMemberById, selectMemberIds, useAppDispatch, useAppSelector } from './store';
import styles from './SprintBoard.module.css';

export function TeamPanel() {
  const memberIds = useAppSelector(selectMemberIds);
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
  const dispatch = useAppDispatch();
  const member = useAppSelector((state) => selectMemberById(state, id));
  const assigned = useAppSelector((state) => selectAssignedCount(state, id));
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
            dispatch(memberRenamed({ id: member.id, name }));
            onEdit(null);
          }}
          onCancel={() => onEdit(null)}
        />
      ) : null}
    </li>
  );
}
