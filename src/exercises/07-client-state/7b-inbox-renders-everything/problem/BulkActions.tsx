import { markedAsRead, selectionCleared, useAppDispatch, useAppSelector } from './store';
import styles from './Inbox.module.css';

export function BulkActions() {
  const dispatch = useAppDispatch();
  const selectedIds = useAppSelector((state) => state.ui.selectedIds);

  return (
    <div className={styles.bulkBar}>
      {/* Keep: the checks read "<n> selected" from this status. */}
      <span role="status" className={styles.bulkStatus}>
        {selectedIds.length ? `${selectedIds.length} selected` : 'Select messages to act on them'}
      </span>
      {selectedIds.length ? (
        <div className={styles.bulkActions}>
          {/* Keep: the checks press "Mark as read". */}
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => {
              dispatch(markedAsRead(selectedIds));
              dispatch(selectionCleared());
            }}
          >
            Mark as read
          </button>
          <button type="button" className={styles.secondaryButton} onClick={() => dispatch(selectionCleared())}>
            Clear selection
          </button>
        </div>
      ) : null}
    </div>
  );
}
