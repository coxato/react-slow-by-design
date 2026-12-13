import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '4a',
  module: 4,
  slug: 'every-component-fetches',
  title: 'Every component fetches its own copy',
  summary: 'A product page loads the same product again and again, and once more every time you come back to it.',
  tryIt: 'Open a product, go back with **All products**, then open it again. Watch **Requests** in the HUD, and the page filling in piece by piece.',
  difficulty: 'beginner',
  minutes: 35,
  tags: ['data-fetching', 'network', 'tanstack-query'],
  verification: 'automated',
  helpfulToKnow: ['2a'],
  api: { latencyMs: [200, 800], errorRate: 0 },
  translations: {
    es: {
      title: 'Cada componente pide su propia copia',
      summary: 'Una página de producto carga el mismo producto una y otra vez, y otra más cada vez que vuelves a ella.',
      tryIt: 'Abre un producto, vuelve con **All products** y ábrelo otra vez. Mira **Peticiones** en el HUD, y cómo la página se va rellenando a trozos.',
    },
  },
});
