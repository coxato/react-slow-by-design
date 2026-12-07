import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '2a',
  module: 2,
  slug: 'search-floods-server',
  title: 'The search box that floods the server',
  summary: 'Every keystroke sends a request, and old answers overwrite new ones.',
  tryIt: 'Type **wireless headphones** in the search box at a normal speed. Watch **Requests** in the HUD, and the results list while you type and after you stop.',
  difficulty: 'beginner',
  minutes: 30,
  tags: ['search', 'network', 'tanstack-query'],
  verification: 'automated',
  helpfulToKnow: ['4a'],
  api: { latencyMs: [100, 900], errorRate: 0 },
});
