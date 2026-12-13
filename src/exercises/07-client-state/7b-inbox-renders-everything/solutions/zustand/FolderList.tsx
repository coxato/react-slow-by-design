import { MAIL_FOLDERS } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { useShallow } from 'zustand/shallow';
import { useMailStore, type MailState } from './store';
import styles from './Inbox.module.css';

function countUnread(state: MailState) {
  const counts: Record<string, number> = {};
  for (const id of state.emailIds) {
    const email = state.emails[id];
    if (!email.read) counts[email.folderId] = (counts[email.folderId] ?? 0) + 1;
  }
  return counts;
}

export function FolderList() {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('FolderList');
  const currentFolderId = useMailStore((state) => state.folderId);
  const openFolder = useMailStore((state) => state.openFolder);
  // A new object on every call, but `useShallow` compares its values: same counts, no render.
  const unreadByFolder = useMailStore(useShallow(countUnread));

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
                onClick={() => openFolder(folder.id)}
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
