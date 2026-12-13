import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '5a',
  module: 5,
  slug: 'like-waits-for-server',
  title: 'The Like button that waits for the server',
  summary: 'Liking a post takes three seconds to show, and when the server fails, nobody tells you.',
  tryIt: 'Click **Like** on a post and count how long the heart takes to fill. Watch **Requests** in the HUD. Then set **Error rate** to 25% and like a few more.',
  difficulty: 'intermediate',
  minutes: 40,
  tags: ['mutations', 'network', 'tanstack-query'],
  verification: 'automated',
  helpfulToKnow: ['4a'],
  api: { latencyMs: 1500, errorRate: 0 },
  translations: {
    es: {
      title: 'El botón de Me gusta que espera al servidor',
      summary: 'Un «me gusta» tarda tres segundos en verse, y cuando el servidor falla, nadie te avisa.',
      tryIt: 'Haz clic en **Like** en una publicación y cuenta cuánto tarda en llenarse el corazón. Mira **Peticiones** en el HUD. Después pon la **Tasa de errores** al 25 % y dale a «me gusta» unas cuantas veces más.',
    },
  },
});
