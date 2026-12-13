import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'Shared query options + staleTime',
  summary: 'useProduct reads one TanStack Query cache entry, built from a key factory and queryOptions, and fresh for 60 s.',
  order: 1,
  translations: {
    es: {
      title: 'queryOptions compartidas + staleTime',
      summary: 'useProduct lee una sola entrada de la caché de TanStack Query, creada con una factoría de claves y queryOptions, y fresca durante 60 s.',
    },
  },
});
