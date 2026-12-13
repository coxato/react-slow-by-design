import { cached, createFaker } from './random';

export interface SprintMember {
  id: string;
  name: string;
}

export interface SprintDraftTask {
  id: string;
  title: string;
  points: number;
  priority: boolean;
  /** A full copy of the member, as the draft file stores it. */
  assignee: SprintMember;
}

export interface SprintDraftColumn {
  id: 'todo' | 'doing' | 'done';
  title: string;
  tasks: SprintDraftTask[];
}

export interface SprintDraft {
  team: SprintMember[];
  columns: SprintDraftColumn[];
}

const COLUMNS = [
  { id: 'todo', title: 'To do', size: 120 },
  { id: 'doing', title: 'In progress', size: 100 },
  { id: 'done', title: 'Done', size: 80 },
] as const;

/**
 * A sprint plan drafted in the browser: 10 people, 300 tasks in 3 columns.
 * Nested, the way a saved draft file looks: each task carries a copy of its assignee.
 * Read-only: copy it before changing it.
 */
export function getSprintDraft(): SprintDraft {
  return cached('sprint-draft', () => {
    const faker = createFaker(9101);
    const team: SprintMember[] = Array.from({ length: 10 }, (_, index) => ({
      id: `m-${index + 1}`,
      name: faker.person.fullName(),
    }));
    let next = 1;
    const columns = COLUMNS.map(({ id, title, size }) => ({
      id,
      title,
      tasks: Array.from({ length: size }, () => {
        const assignee = team[(next * 7) % team.length];
        const task: SprintDraftTask = {
          id: `t-${next}`,
          title: `${faker.hacker.verb()} ${faker.hacker.adjective()} ${faker.hacker.noun()}`.replace(/^./, (c) => c.toUpperCase()),
          points: faker.helpers.arrayElement([1, 2, 3, 5, 8]),
          priority: faker.datatype.boolean({ probability: 0.15 }),
          assignee: { ...assignee },
        };
        next += 1;
        return task;
      }),
    }));
    return { team, columns };
  });
}
