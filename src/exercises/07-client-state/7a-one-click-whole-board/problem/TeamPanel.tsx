import { useState, type FormEvent } from 'react';
import type { SprintDraftTask, SprintMember } from '@shared/data';
import { Avatar } from './Avatar';
import styles from './SprintBoard.module.css';

interface TeamPanelProps {
  team: SprintMember[];
  tasks: SprintDraftTask[];
  onRename: (memberId: string, name: string) => void;
}

export function TeamPanel({ team, tasks, onRename }: TeamPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  return (
    <aside className={styles.team} aria-labelledby="team-title">
      <h3 id="team-title" className={styles.teamTitle}>
        Team
      </h3>
      <ul className={styles.members}>
        {team.map((member) => {
          const assigned = tasks.filter((task) => task.assignee.id === member.id).length;
          return (
            <li key={member.id} className={styles.member}>
              <div className={styles.memberRow}>
                <Avatar memberId={member.id} name={member.name} />
                <span className={styles.memberName}>
                  {member.name}
                  <span className={styles.memberMeta}>{assigned} tasks</span>
                </span>
                {editingId === member.id ? null : (
                  // Keep: the checks open the form with the button named "Rename <member name>".
                  <button type="button" className={styles.linkButton} aria-label={`Rename ${member.name}`} onClick={() => setEditingId(member.id)}>
                    Rename
                  </button>
                )}
              </div>
              {editingId === member.id ? (
                <RenameForm
                  initialName={member.name}
                  onSave={(name) => {
                    onRename(member.id, name);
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

interface RenameFormProps {
  initialName: string;
  onSave: (name: string) => void;
  onCancel: () => void;
}

function RenameForm({ initialName, onSave, onCancel }: RenameFormProps) {
  const [name, setName] = useState(initialName);
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (name.trim()) onSave(name.trim());
  }
  return (
    <form className={styles.renameForm} onSubmit={handleSubmit}>
      {/* Keep: the checks type into the field labelled "New name" and press "Save". */}
      <label className={styles.field}>
        <span className={styles.label}>New name</span>
        <input className={styles.input} value={name} onChange={(event) => setName(event.target.value)} autoFocus />
      </label>
      <div className={styles.formActions}>
        <button type="submit" className={styles.primaryButton}>
          Save
        </button>
        <button type="button" className={styles.secondaryButton} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
