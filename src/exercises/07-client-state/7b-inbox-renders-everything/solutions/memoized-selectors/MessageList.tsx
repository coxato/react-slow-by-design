import { MessageRow } from './MessageRow';
import { selectFolderEmailIds, useAppSelector } from './store';
import styles from './Inbox.module.css';

export function MessageList() {
  // Only ids: the list renders when the folder's messages change, not when one is selected or read.
  const ids = useAppSelector(selectFolderEmailIds);

  return (
    <ul className={styles.messages} aria-label="Messages">
      {ids.map((id) => (
        <MessageRow key={id} id={id} />
      ))}
    </ul>
  );
}
