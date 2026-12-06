import { cached, createFaker, REFERENCE_DATE } from './random';
import { getUsers } from './users';

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
}

/** 500 posts, newest first. Read-only. */
export function getPosts(): readonly Post[] {
  return cached('posts', () => {
    const faker = createFaker(4001);
    const users = getUsers();
    return Array.from({ length: 500 }, (_, index) => {
      const author = faker.helpers.arrayElement(users);
      return {
        id: `post-${index + 1}`,
        authorId: author.id,
        authorName: author.name,
        title: faker.company.catchPhrase(),
        body: faker.helpers.multiple(() => faker.hacker.phrase(), { count: { min: 1, max: 4 } }).join(' '),
        createdAt: new Date(REFERENCE_DATE.getTime() - index * 37 * 60_000).toISOString(),
        likeCount: faker.number.int({ min: 0, max: 250 }),
        likedByMe: false,
      };
    });
  });
}
