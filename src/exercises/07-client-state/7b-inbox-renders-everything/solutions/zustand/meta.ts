import { defineSolution } from '@shared/exercise';

export default defineSolution({
  title: 'Zustand: per-row selectors and useShallow',
  summary: 'The same store in Zustand, created per mount. Rows select their own values; derived arrays and objects go through useShallow.',
  order: 2,
  translations: {
    es: {
      title: 'Zustand: selectores por fila y useShallow',
      summary: 'El mismo store en Zustand, creado por montaje. Las filas seleccionan sus propios valores; los arrays y objetos derivados pasan por useShallow.',
    },
  },
});
