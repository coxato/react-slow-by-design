import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'Split the context by how often it changes',
  summary: 'One context per concern (user, theme, cart count, cart actions, notifications, clock), each with a memoized value.',
  order: 2,
  translations: {
    es: {
      title: 'Dividir el contexto según cada cuánto cambia',
      summary: 'Un contexto por tema (usuario, tema, número del carrito, acciones del carrito, notificaciones, reloj), cada uno con un valor memoizado.',
    },
  },
});
