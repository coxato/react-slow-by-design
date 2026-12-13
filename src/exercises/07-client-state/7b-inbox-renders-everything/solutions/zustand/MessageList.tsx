import { useShallow } from 'zustand/shallow';
import { MessageRow } from './MessageRow';
import { useMailStore } from './store';
import styles from './Inbox.module.css';

export function MessageList() {
  // `filter` makes a new array every time; `useShallow` keeps the old one while the ids are the same.
  const ids = useMailStore(useShallow((state) => state.emailIds.filter((id) => state.emails[id].folderId === state.folderId)));

  return (
    <ul className={styles.messages} aria-label="Messages">
      {ids.map((id) => (
        <MessageRow key={id} id={id} />
      ))}
    </ul>
  );
}
