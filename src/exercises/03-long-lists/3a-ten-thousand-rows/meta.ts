import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '3a',
  module: 3,
  slug: 'ten-thousand-rows',
  title: '10,000 rows in the DOM',
  summary: 'An orders table that takes seconds to show up, and sorting freezes the page.',
  tryIt: 'Click the **Total** column header to sort the orders. Notice how long the page freezes before the arrow changes, then read **Long tasks** and **Render commits** in the HUD.',
  difficulty: 'beginner',
  minutes: 35,
  tags: ['tables', 'dom-size', 'scrolling'],
  verification: 'automated',
  helpfulToKnow: [],
  api: { latencyMs: 150, errorRate: 0 },
  translations: {
    es: {
      title: '10.000 filas en el DOM',
      summary: 'Una tabla de pedidos que tarda segundos en aparecer, y ordenar congela la página.',
      tryIt: 'Haz clic en la cabecera de la columna **Total** para ordenar los pedidos. Fíjate en cuánto se congela la página antes de que cambie la flecha, y luego lee **Tareas largas** y **Commits de render** en el HUD.',
    },
  },
});
