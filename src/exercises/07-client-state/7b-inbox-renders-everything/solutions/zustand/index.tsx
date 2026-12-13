import { useState } from 'react';
import { InboxPage } from './InboxPage';
import { createMailStore, MailStoreContext } from './store';

// Keep: the app and the checks load the exercise from this default export.
export default function Mail() {
  const [store] = useState(createMailStore);
  return (
    <MailStoreContext value={store}>
      <InboxPage />
    </MailStoreContext>
  );
}
