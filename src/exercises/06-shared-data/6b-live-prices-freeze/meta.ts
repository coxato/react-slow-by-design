import { defineExercise } from '@shared/exercise';

export default defineExercise({
  id: '6b',
  module: 6,
  slug: 'live-prices-freeze',
  title: 'Live prices freeze the board',
  summary: 'A trading board with 2,000 live prices. Every price change renders the whole board, many times a second.',
  tryIt: 'The feed starts at **Slow**. In the HUD, watch `InstrumentRow`, `TopMovers` and `SectorTotals` under **Render commits** grow with every message. Then switch **Feed speed** to **Real world** and try to scroll the table.',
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
      tryIt: 'El feed empieza en **Slow**. En el HUD, mira cómo crecen `InstrumentRow`, `TopMovers` y `SectorTotals` en **Commits de render** con cada mensaje. Después cambia **Feed speed** a **Real world** e intenta hacer scroll en la tabla.',
    },
  },
});
