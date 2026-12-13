import { memo } from 'react';
import { useRenderTracker } from '@shared/perf';
import { formatReceived } from './format';
import { useMailStore } from './store';
import styles from './Inbox.module.css';

/** Each row reads its own email and two booleans. It renders only when one of them changes. */
export const MessageRow = memo(function MessageRow({ id }: { id: string }) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('MessageRow');
  const email = useMailStore((state) => state.emails[id]);
  const selected = useMailStore((state) => state.selected[id] === true);
  const open = useMailStore((state) => state.openId === id);
  const toggleSelected = useMailStore((state) => state.toggleSelected);
  const openEmail = useMailStore((state) => state.openEmail);
  const className = [styles.message, email.read ? '' : styles.unread, selected ? styles.selected : '', open ? styles.open : ''].join(' ');

  return (
    // Keep: the checks find each row by data-testid="message-row", data-email-id and data-unread.
    <li data-testid="message-row" data-email-id={email.id} data-unread={!email.read} className={className}>
      {/* Keep: the checks select a row with the checkbox named "Select <subject>". */}
      <input type="checkbox" className={styles.checkbox} aria-label={`Select ${email.subject}`} checked={selected} onChange={() => toggleSelected(email.id)} />
      {/* Keep: the checks open a message with the button named by its subject. */}
      <button type="button" className={styles.messageButton} aria-label={email.subject} onClick={() => openEmail(email.id)}>
        <span className={styles.from}>{email.fromName}</span>
        <span className={styles.subjectLine}>
          <span className={styles.subject}>{email.subject}</span>
          <span className={styles.preview}> · {email.preview}</span>
        </span>
        <time className={styles.date} dateTime={email.receivedAt}>
          {formatReceived(email.receivedAt)}
        </time>
      </button>
    </li>
  );
});
