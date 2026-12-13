import { useMailStore } from './store';
import styles from './Inbox.module.css';

export function BulkActions() {
  const selectedCount = useMailStore((state) => Object.keys(state.selected).length);
  const markSelectedAsRead = useMailStore((state) => state.markSelectedAsRead);
  const clearSelection = useMailStore((state) => state.clearSelection);

  return (
    <div className={styles.bulkBar}>
      {/* Keep: the checks read "<n> selected" from this status. */}
      <span role="status" className={styles.bulkStatus}>
        {selectedCount ? `${selectedCount} selected` : 'Select messages to act on them'}
      </span>
      {selectedCount ? (
        <div className={styles.bulkActions}>
          {/* Keep: the checks press "Mark as read". */}
          <button
            type="button"
            className={styles.primaryButton}
            onClick={markSelectedAsRead}
          >
            Mark as read
          </button>
          <button type="button" className={styles.secondaryButton} onClick={clearSelection}>
            Clear selection
          </button>
        </div>
      ) : null}
    </div>
  );
}
