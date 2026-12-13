import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'useSuspenseQuery + one Suspense boundary',
  summary: 'Every part reads the same cache entry with useSuspenseQuery; the page shows one loading state instead of six.',
  order: 2,
  translations: {
    es: {
      title: 'useSuspenseQuery + un solo límite de Suspense',
      summary: 'Cada parte lee la misma entrada de caché con useSuspenseQuery; la página muestra un único estado de carga en vez de seis.',
    },
  },
});
