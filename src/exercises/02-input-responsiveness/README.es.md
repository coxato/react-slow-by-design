# Módulo 2 · Respuesta a la entrada

Escribir, hacer scroll y arrastrar disparan muchos eventos por segundo. Si cada evento arranca un trabajo caro (una petición, un render grande, muchos cálculos), la pantalla se queda por detrás del usuario. Este módulo trata de que la entrada siga siendo rápida mientras el trabajo se sigue haciendo.

## Ejercicios

| Id | Ejercicio | Nivel | Tiempo |
| --- | --- | --- | --- |
| [2a](./2a-search-floods-server/README.es.md) | El buscador que inunda el servidor | 🟢 Principiante | 30 min |
| [2b](./2b-filter-logs-sticky/README.es.md) | Filtrar 20.000 líneas hace que escribir vaya pesado | 🟡 Intermedio | 40 min |

Pronto habrá más ejercicios en este módulo.

## Ideas clave

- No todos los eventos necesitan su propio trabajo. Decide cada cuánto debe ejecutarse de verdad.
- El debounce espera a una pausa; el throttle ejecuta como mucho cada N ms. Resuelven problemas distintos.
- Las respuestas de la red pueden llegar en cualquier orden. Solo la respuesta a la última pregunta debe llegar a la pantalla.
- Cancela el trabajo que ya nadie espera (`AbortController`).
- React puede mantener rápida la entrada mientras un render lento se pone al día (`useDeferredValue`, `useTransition`).
- Mide el retraso de la entrada con INP, no solo a ojo en un portátil rápido.
