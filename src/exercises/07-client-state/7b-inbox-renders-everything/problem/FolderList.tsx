import { MAIL_FOLDERS } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { folderOpened, selectAllEmails, useAppDispatch, useAppSelector } from './store';
import styles from './Inbox.module.css';

export function FolderList() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('FolderList');
  const dispatch = useAppDispatch();
  const currentFolderId = useAppSelector((state) => state.ui.folderId);
  const unreadByFolder = useAppSelector((state) => {
    const counts: Record<string, number> = {};
    for (const email of selectAllEmails(state)) {
      if (!email.read) counts[email.folderId] = (counts[email.folderId] ?? 0) + 1;
    }
    return counts;
  });

  return (
    <nav className={styles.folders} aria-label="Folders">
      <ul>
        {MAIL_FOLDERS.map((folder) => {
          const unread = unreadByFolder[folder.id] ?? 0;
          return (
            <li key={folder.id}>
              {/* Keep: the checks find each folder by data-testid="folder" and data-folder-id. */}
              <button
                data-testid="folder"
                data-folder-id={folder.id}
                type="button"
                className={styles.folder}
                aria-current={folder.id === currentFolderId ? 'page' : undefined}
                onClick={() => dispatch(folderOpened(folder.id))}
              >
                <span>{folder.name}</span>
                {/* Keep: the checks read the unread count from data-testid="folder-unread". */}
                <span data-testid="folder-unread" className={unread ? styles.unreadBadge : styles.emptyBadge}>
                  {unread}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
