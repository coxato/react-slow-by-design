# Módulo 1 · Re-renders

Cuando cambia el estado, React renderiza el componente que lo guarda y todo lo que hay por debajo. Casi siempre eso es barato. Cuando «todo lo que hay por debajo» es una tabla o una cuadrícula grande, no lo es. Este módulo trata de encontrar esos renders y de elegir el arreglo adecuado.

## Ejercicios

| Id | Ejercicio | Nivel | Tiempo |
| --- | --- | --- | --- |
| [1a](./1a-typing-rerenders-table/README.es.md) | Escribir vuelve a renderizar toda la tabla | 🟢 Principiante | 30 min |
| [1b](./1b-ticking-context/README.es.md) | Un contexto que hace tictac vuelve a renderizar la app | 🟡 Intermedio | 40 min |

Pronto habrá más ejercicios en este módulo.

## Ideas clave

- Un re-render no es un bug. Los renders inútiles de árboles caros sí lo son.
- Mide primero: cuenta renders (HUD, Profiler de React DevTools) antes de tocar el código.
- Dónde vive el estado decide qué se vuelve a renderizar cuando cambia.
- La composición (pasar elementos como `children` o props) puede mantener pequeño un re-render sin ninguna memoización.
- `memo`, `useMemo` y `useCallback` solo funcionan si las props de verdad no cambian entre renders.
- El React Compiler puede añadir la memoización por ti, pero no mueve el estado por ti.
- Todo arreglo tiene un coste. Prefiere el que elimina la causa al que la esconde.
