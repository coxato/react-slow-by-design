import { createFaker, REFERENCE_DATE } from './random';

export interface FeedItem {
  id: string;
  index: number;
  actor: string;
  action: string;
  text: string;
  createdAt: string;
}

export interface FeedPage {
  items: FeedItem[];
  /** Pass as `cursor` to get the next page. The feed never ends. */
  nextCursor: number;
}

export const FEED_PAGE_SIZE = 50;

const ACTIONS = ['commented on', 'shared', 'reviewed', 'merged', 'opened', 'closed', 'starred', 'deployed'];

/** One feed item, deterministic for its index. Text length varies a lot (variable heights). */
export function getFeedItem(index: number): FeedItem {
  const faker = createFaker(5000 + index);
  return {
    id: `feed-${index}`,
    index,
    actor: faker.person.fullName(),
    action: faker.helpers.arrayElement(ACTIONS),
    text: faker.helpers.multiple(() => faker.hacker.phrase(), { count: { min: 1, max: 6 } }).join(' '),
    createdAt: new Date(REFERENCE_DATE.getTime() - index * 4 * 60_000).toISOString(),
  };
}

/** The page that starts at `cursor` (an item index, 0 for the first page). */
export function getFeedPage(cursor: number, size = FEED_PAGE_SIZE): FeedPage {
  return {
    items: Array.from({ length: size }, (_, offset) => getFeedItem(cursor + offset)),
    nextCursor: cursor + size,
  };
}
