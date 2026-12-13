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

/** Normalized: flat tables by id, plus the order of things in `*Ids` arrays. */
export interface BoardState {
  columnIds: string[];
  columns: Record<string, Column>;
  tasks: Record<string, Task>;
  memberIds: string[];
  members: Record<string, SprintMember>;
}

export type BoardAction =
  | { type: 'priorityToggled'; taskId: string }
  | { type: 'taskMoved'; taskId: string }
  | { type: 'memberRenamed'; memberId: string; name: string };

export function createInitialState(): BoardState {
  const draft = getSprintDraft();
  const state: BoardState = { columnIds: [], columns: {}, tasks: {}, memberIds: [], members: {} };
  for (const member of draft.team) {
    state.memberIds.push(member.id);
    state.members[member.id] = { ...member };
  }
  for (const column of draft.columns) {
    state.columnIds.push(column.id);
    state.columns[column.id] = { id: column.id, title: column.title, taskIds: column.tasks.map((task) => task.id) };
    for (const { assignee, ...task } of column.tasks) state.tasks[task.id] = { ...task, assigneeId: assignee.id };
  }
  return state;
}

/**
 * Each case copies only the path to what changed. Everything else keeps its reference,
 * so memoized components that read it skip rendering.
 */
export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case 'priorityToggled': {
      const task = state.tasks[action.taskId];
      return { ...state, tasks: { ...state.tasks, [task.id]: { ...task, priority: !task.priority } } };
    }
    case 'taskMoved': {
      const fromIndex = state.columnIds.findIndex((id) => state.columns[id].taskIds.includes(action.taskId));
      const toId = state.columnIds[fromIndex + 1];
      if (fromIndex === -1 || !toId) return state;
      const from = state.columns[state.columnIds[fromIndex]];
      const to = state.columns[toId];
      return {
        ...state,
        columns: {
          ...state.columns,
          [from.id]: { ...from, taskIds: from.taskIds.filter((id) => id !== action.taskId) },
          [to.id]: { ...to, taskIds: [action.taskId, ...to.taskIds] },
        },
      };
    }
    case 'memberRenamed': {
      const member = state.members[action.memberId];
      return { ...state, members: { ...state.members, [member.id]: { ...member, name: action.name } } };
    }
  }
}
