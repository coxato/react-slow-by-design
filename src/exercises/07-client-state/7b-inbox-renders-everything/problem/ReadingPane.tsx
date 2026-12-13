import { formatReceived } from './format';
import { selectEmailById, useAppSelector } from './store';
import styles from './Inbox.module.css';

export function ReadingPane() {
  const email = useAppSelector((state) => (state.ui.openId ? selectEmailById(state, state.ui.openId) : undefined));

  return (
    // Keep: the checks read the open message's subject from the region named "Message".
    <section className={styles.reading} aria-label="Message">
      {email ? (
        <>
          <h3 className={styles.readingSubject}>{email.subject}</h3>
          <p className={styles.readingMeta}>
            <strong>{email.fromName}</strong> &lt;{email.fromEmail}&gt; · {formatReceived(email.receivedAt)}
          </p>
          <p>{email.preview}</p>
          <p>Let me know what you think. I can walk you through the details tomorrow.</p>
        </>
      ) : (
        <p className={styles.readingEmpty}>Open a message to read it here.</p>
      )}
    </section>
  );
}
