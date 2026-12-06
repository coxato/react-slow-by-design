import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '2a',
  module: 2,
  slug: 'search-floods-server',
  title: 'The search box that floods the server',
  summary: 'Every keystroke sends a request, and old answers overwrite new ones.',
  difficulty: 'beginner',
  minutes: 30,
  tags: ['search', 'network', 'tanstack-query'],
  verification: 'automated',
  helpfulToKnow: ['4a'],
  api: { latencyMs: [100, 900], errorRate: 0 },
});
