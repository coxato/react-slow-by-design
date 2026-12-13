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
