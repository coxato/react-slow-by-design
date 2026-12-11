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
  translations: {
    es: {
      title: 'Escribir vuelve a renderizar toda la tabla',
      summary: 'Un formulario pequeño encima de una tabla de productos enorme. Cada pulsación en el formulario hace que la página se atasque.',
      tryIt: 'Escribe el nombre de un producto en el formulario **Add a new product**. En el HUD, mira cómo crece `ProductRow` en **Commits de render** con cada letra.',
    },
  },
});
