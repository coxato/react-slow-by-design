# Módulo 3 · Listas largas

Los navegadores son rápidos, pero no infinitamente rápidos. Cada nodo del DOM cuesta memoria, cálculo de estilos, layout y pintado, y React tiene que crear y actualizar cada uno. Cuando una lista crece hasta miles de filas, el propio tamaño del DOM se convierte en el problema.

## Ejercicios

| Id | Ejercicio | Nivel | Tiempo |
| --- | --- | --- | --- |
| [3a](./3a-ten-thousand-rows/README.es.md) | 10.000 filas en el DOM | 🟢 Principiante | 35 min |

Pronto habrá más ejercicios en este módulo.

## Ideas clave

- Cuenta los nodos del DOM antes de optimizar nada más (`document.querySelectorAll('*').length`).
- El usuario solo ve una pantalla de filas a la vez. El resto no necesita existir en el DOM.
- La virtualización (windowing) renderiza solo las filas visibles y simula la altura del scroll.
- La paginación y «cargar más» también reducen el DOM, y cambian la experiencia del usuario.
- `content-visibility: auto` ahorra trabajo de renderizado, pero mantiene todos los nodos en el DOM.
- Las alturas de fila variables complican el windowing: hay que medirlas.
- Ten en cuenta ordenar, filtrar y Ctrl+F: lo que no está en el DOM, el navegador no lo encuentra.
