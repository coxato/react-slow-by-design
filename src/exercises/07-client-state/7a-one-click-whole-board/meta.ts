import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '7a',
  module: 7,
  slug: 'one-click-whole-board',
  title: 'One click re-renders the whole board',
  summary: 'A sprint planning board with 300 cards. Starring one task, moving one, or renaming a person renders every card.',
  tryIt: 'Click ☆ on any card. In the HUD, watch `TaskCard` under **Render commits**. Then move a card, and rename someone in the **Team** panel.',
  difficulty: 'beginner',
  minutes: 35,
  tags: ['client-state', 're-renders', 'redux-toolkit', 'zustand'],
  verification: 'automated',
  helpfulToKnow: ['1a'],
  // No requests: the board is client state.
  api: { latencyMs: 0, errorRate: 0 },
  translations: {
    es: {
      title: 'Un clic vuelve a renderizar todo el tablero',
      summary: 'Un tablero de planificación de sprint con 300 tarjetas. Marcar una tarea con estrella, moverla o renombrar a alguien renderiza todas las tarjetas.',
      tryIt: 'Pulsa ☆ en cualquier tarjeta. En el HUD, mira `TaskCard` en **Commits de render**. Después mueve una tarjeta y renombra a alguien en el panel **Team**.',
    },
  },
});
