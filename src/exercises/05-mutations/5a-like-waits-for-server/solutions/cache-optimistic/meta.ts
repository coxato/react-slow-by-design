import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'Optimistic update in the query cache',
  summary: 'onMutate writes the like into the cached feed, onError puts the post back, and the last like to settle refetches.',
  order: 1,
  translations: {
    es: {
      title: 'Actualización optimista en la caché',
      summary: 'onMutate escribe el «me gusta» en el feed cacheado, onError devuelve la publicación a su estado y el último «me gusta» en terminar vuelve a pedir el feed.',
    },
  },
});
