import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'Redux Toolkit: createEntityAdapter owns the live data',
  summary: 'TanStack Query loads the snapshot once; an entity slice owns the prices (setAll, then one updateMany per frame); rows use selectById.',
  order: 2,
  translations: {
    es: {
      title: 'Redux Toolkit: createEntityAdapter es dueño de los datos en vivo',
      summary: 'TanStack Query carga la foto inicial una vez; un slice de entidades es dueño de los precios (setAll y luego un updateMany por frame); las filas usan selectById.',
    },
  },
});
