import { useState } from 'react';
import { SprintBoard } from './SprintBoard';
import { BoardStoreContext, createBoardStore } from './store';

// Keep: the app and the checks load the exercise from this default export.
export default function SprintPlanning() {
  const [store] = useState(createBoardStore);
  return (
    <BoardStoreContext value={store}>
      <SprintBoard />
    </BoardStoreContext>
  );
}
