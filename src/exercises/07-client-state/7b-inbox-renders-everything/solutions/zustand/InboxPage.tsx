import { BulkActions } from './BulkActions';
import { FolderList } from './FolderList';
import { MessageList } from './MessageList';
import { ReadingPane } from './ReadingPane';
import styles from './Inbox.module.css';

export function InboxPage() {
  return (
    <div className={styles.page}>
      <h2 className={styles.title}>Mail</h2>
      <div className={styles.layout}>
        <FolderList />
        <main className={styles.main}>
          <BulkActions />
          <MessageList />
        </main>
        <ReadingPane />
      </div>
    </div>
  );
}
