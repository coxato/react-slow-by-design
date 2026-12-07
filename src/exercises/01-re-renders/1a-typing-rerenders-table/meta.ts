import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '1a',
  module: 1,
  slug: 'typing-rerenders-table',
  title: 'Typing re-renders the whole table',
  summary: 'A small form sits above a big products table. Every keystroke in the form makes the page stutter.',
  tryIt: 'Type a product name in the **Add a new product** form. In the HUD, watch `ProductRow` under **Render commits** grow with every letter.',
  difficulty: 'beginner',
  minutes: 30,
  tags: ['forms', 'tables', 'rendering'],
  verification: 'automated',
  helpfulToKnow: [],
  api: { latencyMs: 150, errorRate: 0 },
});
