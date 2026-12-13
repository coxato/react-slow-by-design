import { useState } from 'react';
import { Provider } from 'react-redux';
import { SprintBoard } from './SprintBoard';
import { makeStore } from './store';

// Keep: the app and the checks load the exercise from this default export.
export default function SprintPlanning() {
  // One store per mount: a fresh draft every time the exercise starts.
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <SprintBoard />
    </Provider>
  );
}
