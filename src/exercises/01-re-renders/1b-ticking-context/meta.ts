import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '1b',
  module: 1,
  slug: 'ticking-context',
  title: 'A ticking context re-renders the app',
  summary: 'A shop with a live clock in the header. Every second, all 300 product cards render again.',
  tryIt: 'Just wait. In the HUD, watch `ProductCard` under **Render commits** grow by 300 every second, while only the clock changes.',
  difficulty: 'intermediate',
  minutes: 40,
  tags: ['context', 'rendering', 'timers'],
  verification: 'automated',
  helpfulToKnow: ['1a'],
  // No requests: everything here is client state.
  api: { latencyMs: 0, errorRate: 0 },
  translations: {
    es: {
      title: 'Un contexto que hace tictac vuelve a renderizar la app',
      summary: 'Una tienda con un reloj en vivo en la cabecera. Cada segundo, las 300 tarjetas de producto se vuelven a renderizar.',
      tryIt: 'Solo espera. En el HUD, mira cómo `ProductCard` crece de 300 en 300 cada segundo en **Commits de render**, mientras solo cambia el reloj.',
    },
  },
});
