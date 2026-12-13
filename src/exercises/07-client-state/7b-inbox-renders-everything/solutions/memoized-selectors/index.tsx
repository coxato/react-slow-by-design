import { useState } from 'react';
import { Provider } from 'react-redux';
import { InboxPage } from './InboxPage';
import { makeStore } from './store';

// Keep: the app and the checks load the exercise from this default export.
export default function Mail() {
  // One store per mount: a fresh mailbox every time the exercise starts.
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <InboxPage />
    </Provider>
  );
}
