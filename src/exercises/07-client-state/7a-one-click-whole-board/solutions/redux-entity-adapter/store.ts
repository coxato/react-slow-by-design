import { configureStore, createEntityAdapter, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { getSprintDraft, type SprintMember } from '@shared/data';

/** A task points to its assignee by id: one copy of each person, in `members`. */
export interface Task {
  id: string;
  title: string;
  points: number;
  priority: boolean;
  assigneeId: string;
}

export interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

const tasksAdapter = createEntityAdapter<Task>();
const membersAdapter = createEntityAdapter<SprintMember>();
const columnsAdapter = createEntityAdapter<Column>();

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: tasksAdapter.getInitialState(),
  reducers: {
    priorityToggled(state, action: PayloadAction<string>) {
      const task = state.entities[action.payload];
      if (task) task.priority = !task.priority;
    },
  },
});

const membersSlice = createSlice({
  name: 'members',
  initialState: membersAdapter.getInitialState(),
  reducers: {
    memberRenamed(state, action: PayloadAction<{ id: string; name: string }>) {
      membersAdapter.updateOne(state, { id: action.payload.id, changes: { name: action.payload.name } });
    },
  },
});

const columnsSlice = createSlice({
  name: 'columns',
  initialState: columnsAdapter.getInitialState(),
  reducers: {
    /** Moves a task to the top of the next column. Only the two columns involved change. */
    taskMoved(state, action: PayloadAction<string>) {
      const taskId = action.payload;
      const fromIndex = state.ids.findIndex((id) => state.entities[id].taskIds.includes(taskId));
      const to = state.entities[state.ids[fromIndex + 1]];
      if (fromIndex === -1 || !to) return;
      const from = state.entities[state.ids[fromIndex]];
      from.taskIds = from.taskIds.filter((id) => id !== taskId);
      to.taskIds.unshift(taskId);
    },
  },
});

export const { priorityToggled } = tasksSlice.actions;
export const { memberRenamed } = membersSlice.actions;
export const { taskMoved } = columnsSlice.actions;

/** Turns the nested draft into three flat tables: tasks, members and columns (ids only). */
function initialState() {
  const draft = getSprintDraft();
  const tasks: Task[] = draft.columns.flatMap((column) =>
    column.tasks.map(({ assignee, ...task }) => ({ ...task, assigneeId: assignee.id })),
  );
  const columns: Column[] = draft.columns.map((column) => ({
    id: column.id,
    title: column.title,
    taskIds: column.tasks.map((task) => task.id),
  }));
  return {
    tasks: tasksAdapter.setAll(tasksAdapter.getInitialState(), tasks),
    members: membersAdapter.setAll(membersAdapter.getInitialState(), draft.team),
    columns: columnsAdapter.setAll(columnsAdapter.getInitialState(), columns),
  };
}

export function makeStore() {
  return configureStore({
    reducer: { tasks: tasksSlice.reducer, members: membersSlice.reducer, columns: columnsSlice.reducer },
    preloadedState: initialState(),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

// Selectors ----------------------------------------------------------------

export const { selectById: selectTaskById, selectAll: selectAllTasks, selectTotal: selectTaskCount } = tasksAdapter.getSelectors(
  (state: RootState) => state.tasks,
);
export const { selectById: selectMemberById, selectIds: selectMemberIds } = membersAdapter.getSelectors(
  (state: RootState) => state.members,
);
export const { selectById: selectColumnById, selectIds: selectColumnIds } = columnsAdapter.getSelectors(
  (state: RootState) => state.columns,
);

export const selectTotalPoints = createSelector([selectAllTasks], (tasks) => tasks.reduce((sum, task) => sum + task.points, 0));

/** A number, so the component re-renders only when the count changes. */
export const selectAssignedCount = (state: RootState, memberId: string) =>
  selectAllTasks(state).filter((task) => task.assigneeId === memberId).length;

export const selectColumnPoints = (state: RootState, columnId: string) =>
  selectColumnById(state, columnId).taskIds.reduce((sum, id) => sum + selectTaskById(state, id).points, 0);
