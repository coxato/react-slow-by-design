import { MessageRow } from './MessageRow';
import { selectAllEmails, useAppSelector } from './store';
import styles from './Inbox.module.css';

export function MessageList() {
  const emails = useAppSelector((state) => selectAllEmails(state).filter((email) => email.folderId === state.ui.folderId));
  const selectedIds = useAppSelector((state) => state.ui.selectedIds);
  const openId = useAppSelector((state) => state.ui.openId);

  return (
    <ul className={styles.messages} aria-label="Messages">
      {emails.map((email) => (
        <MessageRow key={email.id} email={email} selected={selectedIds.includes(email.id)} open={email.id === openId} />
      ))}
    </ul>
  );
}
