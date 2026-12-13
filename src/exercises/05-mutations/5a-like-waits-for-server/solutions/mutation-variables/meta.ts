import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'Render from the mutation’s variables',
  summary: 'While the request runs, the button shows what the user asked for; no cache writes, no rollback code.',
  order: 2,
  translations: {
    es: {
      title: 'Renderizar con las variables de la mutación',
      summary: 'Mientras la petición está en marcha, el botón muestra lo que pidió el usuario; sin escribir en la caché y sin código para deshacer.',
    },
  },
});
