import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'The time as an external store',
  summary: 'A tiny clock store read with useSyncExternalStore. Only the components that subscribe render on a tick.',
  order: 3,
  translations: {
    es: {
      title: 'La hora como store externo',
      summary: 'Un store de reloj diminuto leído con useSyncExternalStore. Solo los componentes suscritos se renderizan en cada tictac.',
    },
  },
});
