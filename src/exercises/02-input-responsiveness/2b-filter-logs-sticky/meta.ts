import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '2b',
  module: 2,
  slug: 'filter-logs-sticky',
  title: 'Filtering 20,000 lines makes typing sticky',
  summary: 'A log viewer filters 20,000 lines as you type. Letters show up late, and fast typing feels sticky.',
  tryIt: 'Type `timeout` in **Filter logs** at normal speed. Then turn on **4× CPU throttling** in DevTools → Performance and type it again. Watch **INP** in the HUD.',
  difficulty: 'intermediate',
  minutes: 40,
  tags: ['search', 'typing', 'rendering'],
  verification: 'mixed',
  helpfulToKnow: ['1a', '2a'],
  // No requests: the lines are already in the browser.
  api: { latencyMs: 0, errorRate: 0 },
  translations: {
    es: {
      title: 'Filtrar 20.000 líneas hace que escribir vaya pesado',
      summary: 'Un visor de logs filtra 20.000 líneas mientras escribes. Las letras aparecen tarde, y escribir rápido se nota pesado.',
      tryIt: 'Escribe `timeout` en **Filter logs** a velocidad normal. Después activa **4× CPU throttling** en DevTools → Performance y vuelve a escribirlo. Mira **INP** en el HUD.',
    },
  },
});
