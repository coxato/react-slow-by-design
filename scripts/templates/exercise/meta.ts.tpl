import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '{{ID}}',
  module: {{MODULE}},
  slug: '{{SLUG}}',
  title: '{{TITLE}}', // visible: describe the symptom, never the fix
  summary: '{{SUMMARY}}',
  difficulty: '{{DIFFICULTY}}',
  minutes: {{MINUTES}},
  tags: ['todo'], // shown on the home page: the area, never the fix
  verification: 'automated',
  helpfulToKnow: [],
  api: { latencyMs: 150, errorRate: 0 },
});
