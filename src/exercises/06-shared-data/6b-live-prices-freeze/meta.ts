import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '6b',
  module: 6,
  slug: 'live-prices-freeze',
  title: 'Live prices freeze the board',
  summary: 'A trading board with 2,000 live prices. Every price change renders the whole board, many times a second.',
  tryIt: 'Let the prices run and try to scroll the table. In the HUD, watch `InstrumentRow`, `TopMovers` and `SectorTotals` under **Render commits**. Then click **Pause live prices**.',
  difficulty: 'advanced',
  minutes: 60,
  tags: ['live-data', 'rendering', 'redux-toolkit'],
  verification: 'automated',
  helpfulToKnow: ['1a', '6a'],
  api: { latencyMs: 300, errorRate: 0 },
  translations: {
    es: {
      title: 'Los precios en vivo congelan el panel',
      summary: 'Un panel de trading con 2000 precios en vivo. Cada cambio de precio renderiza el panel entero, muchas veces por segundo.',
      tryIt: 'Deja correr los precios e intenta hacer scroll en la tabla. En el HUD, mira `InstrumentRow`, `TopMovers` y `SectorTotals` en **Commits de render**. Después pulsa **Pause live prices**.',
    },
  },
});
