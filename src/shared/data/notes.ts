import { cached, createFaker, REFERENCE_DATE } from './random';

export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

/** 12 notes. Read-only. */
export function getNotes(): readonly Note[] {
  return cached('notes', () => {
    const faker = createFaker(8001);
    return Array.from({ length: 12 }, (_, index) => ({
      id: `note-${index + 1}`,
      title: faker.company.buzzPhrase(),
      content: faker.helpers.multiple(() => faker.hacker.phrase(), { count: 3 }).join('\n\n'),
      updatedAt: new Date(REFERENCE_DATE.getTime() - index * 86_400_000).toISOString(),
    }));
  });
}
