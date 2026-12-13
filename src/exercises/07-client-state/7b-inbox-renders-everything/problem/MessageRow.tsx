import type { Email } from '@shared/data';
import { useRenderTracker } from '@shared/perf';
import { formatReceived } from './format';
import { emailOpened, selectionToggled, useAppDispatch } from './store';
import styles from './Inbox.module.css';

interface MessageRowProps {
  email: Email;
  selected: boolean;
  open: boolean;
}

export function MessageRow({ email, selected, open }: MessageRowProps) {
  // Keep: the HUD and the checks count this component's renders.
  useRenderTracker('MessageRow');
  const dispatch = useAppDispatch();
  const className = [styles.message, email.read ? '' : styles.unread, selected ? styles.selected : '', open ? styles.open : ''].join(' ');

  return (
    // Keep: the checks find each row by data-testid="message-row", data-email-id and data-unread.
    <li data-testid="message-row" data-email-id={email.id} data-unread={!email.read} className={className}>
      {/* Keep: the checks select a row with the checkbox named "Select <subject>". */}
      <input type="checkbox" className={styles.checkbox} aria-label={`Select ${email.subject}`} checked={selected} onChange={() => dispatch(selectionToggled(email.id))} />
      {/* Keep: the checks open a message with the button named by its subject. */}
      <button type="button" className={styles.messageButton} aria-label={email.subject} onClick={() => dispatch(emailOpened(email.id))}>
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
}
