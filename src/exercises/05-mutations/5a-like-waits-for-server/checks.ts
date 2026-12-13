import { screen, within } from '@testing-library/react';
import { describe, it, vi } from 'vitest';
import { db } from '@shared/api';
import { advanceTime, expectBehaviour, expectGoal, renderExercise, type ExerciseLoader } from '@shared/test';

const LATENCY_MS = 1500;
/**
 * Latency seed for the like → unlike check (500–1500 ms). With it, the like,
 * sent first, arrives ~560 ms after the unlike, so the server ends up liked:
 * the UI must not trust its own guess and has to follow the server in the end.
 * Calibrated with the reference solutions: the feed GET, then POST, then DELETE.
 */
const LIKE_RACE_SEED = 9;
/** Requests that change a like: POST or DELETE /api/posts/:id/like. */
const LIKE_PATH = /^\/api\/posts\/[^/]+\/like$/;

/**
 * 5a · Checks. They rely only on the contract in the README:
 * - each post has `data-testid="post"` and `data-post-id`
 * - inside it, a button named "Like" with `aria-pressed`, and the count in `data-testid="like-count"`
 * - a failed like shows an element with `role="alert"`
 * - likes go to `POST` / `DELETE /api/posts/:id/like`
 */
export function defineChecks(load: ExerciseLoader) {
  /** Renders the board, waits for the posts, and returns the first one. */
  async function openBoard(api: { latencyMs: number | [number, number] }, latencySeed?: number) {
    vi.useFakeTimers();
    const rendered = await renderExercise(load, { api, latencySeed });
    await advanceTime(3000);
    const post = screen.getAllByTestId('post')[0];
    const postId = post.getAttribute('data-post-id') ?? '';
    const read = () => ({
      liked: within(post).getByRole('button', { name: 'Like' }).getAttribute('aria-pressed') === 'true',
      count: Number(within(post).getByTestId('like-count').textContent),
    });
    const server = () => {
      const row = db.posts.find((entry) => entry.id === postId);
      if (!row) throw new Error(`The board shows a post that does not exist: "${postId}".`);
      return { liked: row.likedByMe, count: row.likeCount };
    };
    const clickLike = () => rendered.user.click(within(post).getByRole('button', { name: 'Like' }));
    return { ...rendered, post, read, server, clickLike };
  }

  describe('5a · The Like button that waits for the server', () => {
    it('shows the like before the server answers', async () => {
      const { api, read, clickLike } = await openBoard({ latencyMs: LATENCY_MS });
      const before = read();
      const startedAt = api.log.entries().length;
      await clickLike();
      // Step through time until the like shows; count the server answers that came first.
      let answersFirst = -1;
      for (let elapsed = 0; elapsed <= 6000 && answersFirst < 0; elapsed += 50) {
        const now = read();
        if (now.liked && now.count === before.count + 1) {
          answersFirst = api.log.entries().slice(startedAt).filter((entry) => entry.status !== null).length;
        } else {
          await advanceTime(50);
        }
      }
      if (answersFirst < 0) answersFirst = api.log.entries().slice(startedAt).length;
      // Let every request finish before the test ends. React links pending async actions
      // (startTransition), so one left hanging would block the next test's actions.
      await advanceTime(6000);
      expectGoal('Server answers before the like shows (liked + count + 1)', answersFirst).toBe(0);
    });

    it('undoes the like and shows an alert when the server fails', async () => {
      const { api, read, clickLike } = await openBoard({ latencyMs: LATENCY_MS });
      const before = read();
      api.failNext(1);
      await clickLike();
      await advanceTime(6000);
      const after = read();
      const alert = screen.queryAllByRole('alert').length > 0;
      const rolledBack = !after.liked && after.count === before.count;
      expectBehaviour(
        'After a failed like',
        rolledBack && alert,
        [rolledBack ? '' : `the post shows liked=${after.liked}, ${after.count} likes`, alert ? '' : 'no role="alert"']
          .filter(Boolean)
          .join(' and '),
        `not liked, ${before.count} likes, and a role="alert" message`,
      );
    });

    it('after a quick like and unlike, shows what the server has', async () => {
      // Random latency: the two requests can arrive in either order, like on a real network.
      const { api, read, server, clickLike } = await openBoard({ latencyMs: [500, 1500] }, LIKE_RACE_SEED);
      await clickLike();
      await advanceTime(150);
      await clickLike();
      await advanceTime(8000);
      const shown = read();
      const truth = server();
      const likeRequests = api.log.count({ path: LIKE_PATH });
      expectBehaviour(
        `After like → unlike (${likeRequests} like requests sent)`,
        shown.liked === truth.liked && shown.count === truth.count,
        `the post shows liked=${shown.liked}, ${shown.count} likes`,
        `what the server has: liked=${truth.liked}, ${truth.count} likes`,
      );
    });
  });
}

