import { useState, type FormEvent } from 'react';
import styles from './SprintBoard.module.css';

interface RenameFormProps {
  initialName: string;
  onSave: (name: string) => void;
  onCancel: () => void;
}

export function RenameForm({ initialName, onSave, onCancel }: RenameFormProps) {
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
