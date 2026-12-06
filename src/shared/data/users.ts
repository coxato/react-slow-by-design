import { cached, createFaker } from './random';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  team: string;
  title: string;
  active: boolean;
}

const TEAMS = ['Platform', 'Growth', 'Payments', 'Design', 'Support', 'Data'];

/** 200 users. The first one is the signed-in user (`/api/me`). Read-only. */
export function getUsers(): readonly User[] {
  return cached('users', () => {
    const faker = createFaker(3001);
    return Array.from({ length: 200 }, (_, index) => {
      const first = faker.person.firstName();
      const last = faker.person.lastName();
      return {
        id: `u-${index + 1}`,
        name: `${first} ${last}`,
        email: faker.internet.email({ firstName: first, lastName: last, provider: 'example.com' }).toLowerCase(),
        role: index === 0 ? 'admin' : faker.helpers.arrayElement(['admin', 'editor', 'viewer'] as const),
        team: faker.helpers.arrayElement(TEAMS),
        title: faker.person.jobTitle(),
        active: faker.datatype.boolean({ probability: 0.9 }),
      };
    });
  });
}

export const CURRENT_USER_ID = 'u-1';
