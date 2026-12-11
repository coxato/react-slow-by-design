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
  translations: {
    es: {
      title: 'El buscador que inunda el servidor',
      summary: 'Cada pulsación envía una petición, y las respuestas antiguas sobrescriben a las nuevas.',
      tryIt: 'Escribe **wireless headphones** en el buscador a velocidad normal. Mira **Peticiones** en el HUD, y la lista de resultados mientras escribes y cuando paras.',
    },
  },
});
