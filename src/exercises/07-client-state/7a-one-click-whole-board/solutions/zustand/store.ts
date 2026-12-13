import { createContext, useContext } from 'react';
import { createStore, useStore, type StoreApi } from 'zustand';
import { createInitialState, type BoardState } from './board';

export interface BoardStore extends BoardState {
  togglePriority: (taskId: string) => void;
  moveTask: (taskId: string) => void;
  renameMember: (memberId: string, name: string) => void;
}

/**
 * A store per mount (not a module-level `create()`), so each run of the exercise starts fresh.
 * Each action copies only the path to what changed; everything else keeps its reference.
 */
export function createBoardStore() {
  return createStore<BoardStore>()((set) => ({
    ...createInitialState(),
    togglePriority: (taskId) =>
      set((state) => {
        const task = state.tasks[taskId];
        return { tasks: { ...state.tasks, [taskId]: { ...task, priority: !task.priority } } };
      }),
    moveTask: (taskId) =>
      set((state) => {
        const fromIndex = state.columnIds.findIndex((id) => state.columns[id].taskIds.includes(taskId));
        const toId = state.columnIds[fromIndex + 1];
        if (fromIndex === -1 || !toId) return state;
        const from = state.columns[state.columnIds[fromIndex]];
        const to = state.columns[toId];
        return {
          columns: {
            ...state.columns,
            [from.id]: { ...from, taskIds: from.taskIds.filter((id) => id !== taskId) },
            [to.id]: { ...to, taskIds: [taskId, ...to.taskIds] },
          },
        };
      }),
    renameMember: (memberId, name) =>
      set((state) => ({ members: { ...state.members, [memberId]: { ...state.members[memberId], name } } })),
  }));
}

export const BoardStoreContext = createContext<StoreApi<BoardStore> | null>(null);

/**
 * Like Zustand's `create()` hook, but for the store of this mount.
 * The component re-renders only when the selected value changes (`Object.is`).
 * Return existing values or primitives: a new object or array every time would re-render on every change.
 */
export function useBoardStore<T>(selector: (state: BoardStore) => T): T {
  const store = useContext(BoardStoreContext);
  if (!store) throw new Error('useBoardStore must be used inside <BoardStoreContext>.');
  return useStore(store, selector);
}
