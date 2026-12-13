import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'Key factory + invalidate by prefix',
  summary: 'After a save, invalidate every people query by its shared prefix, plus "me": the views on screen refetch, the rest refetch when shown.',
  order: 1,
  translations: {
    es: {
      title: 'Factoría de claves + invalidar por prefijo',
      summary: 'Tras guardar, invalida todas las queries de personas por su prefijo común, y «me»: las vistas en pantalla se vuelven a pedir y el resto cuando se muestren.',
    },
  },
});
