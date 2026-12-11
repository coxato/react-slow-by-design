# 3a · 10.000 filas en el DOM
> ⏱ 35 min · 🟢 Principiante · ✅ Comprobaciones automáticas

## Contexto

El equipo de operaciones revisa pedidos todo el día. Su página de pedidos carga de golpe los últimos 12 meses (10.000 pedidos), para poder ordenar por cualquier columna y recorrerlo todo con el scroll. Con 500 pedidos la tabla iba bien. Ahora tarda segundos en aparecer, y cada clic en una cabecera de columna congela la pestaña.

## Síntoma

La tabla tarda mucho en aparecer después del spinner. Haz clic en una cabecera para ordenar: la página se congela antes de que cambie la flecha. Una vez que la tabla está ahí, el scroll va bien. El coste está en crear y actualizar las filas.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Máximo de filas de pedidos en el DOM a la vez (al renderizar y al bajar hasta la fila 5000) | ≤ 100 | 10.000 |
| La fila 5000 está en el DOM después de bajar hasta ella | sí | sí |
| Tras ordenar por total, la primera fila tiene el total más pequeño y la última (índice 9999) el más grande | sí | sí |

Ejecuta `npm run check 3a` para ver tus números (la salida está en inglés).

## Cómo medir

Cuenta las filas del DOM: en la consola de DevTools, ejecuta `document.querySelectorAll('[data-testid="order-row"]').length`. Después, en el HUD, pulsa **Reiniciar**, ordena por **Total** y lee `OrderRow` en **Commits de render** y **Tareas largas** (Chromium).

<details>
<summary>Opcional · Más formas de medir</summary>

- **Mira la página entera.** `document.querySelectorAll('*').length` cuenta todos los elementos. DevTools → Performance monitor muestra «DOM Nodes» en directo.
- **Perfila una ordenación.** En DevTools → Performance, pon la CPU en **4× slowdown** y graba una ordenación. Mira las barras largas de «Task» y cuánto de ellas es «Rendering» y «Painting».

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- El elemento que hace scroll de las filas tiene `data-testid="list-viewport"`.
- Cada fila de pedido tiene `data-testid="order-row"` y `data-index` con su posición en la lista ordenada (0 = la primera).
- Todas las filas miden 40 px de alto.
- La celda del total tiene `data-testid="order-total"` y muestra el total con el formato `$1,234.56`.
- El botón de la cabecera del total tiene el nombre accesible **Total** (puede llevar una flecha detrás). El primer clic ordena de menor a mayor.
- Ordenar sigue ordenando los 10.000 pedidos, y el usuario puede llegar con el scroll a cualquiera de ellos.

</details>

## Qué aprenderás

- Medir el tamaño del DOM y ver lo que cuesta.
- Explicar por qué el scroll puede ir fluido mientras renderizar y ordenar van lentos.
- Renderizar una lista larga de forma que el usuario pueda llegar a cualquier fila, con un DOM pequeño.
- Comparar una librería con una versión escrita a mano, y saber cuándo tiene sentido cada una.

## Conviene saber

Nada. Es un buen primer ejercicio.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Ejecuta `document.querySelectorAll('[data-testid="order-row"]').length` en la consola. Luego haz scroll en la tabla y pregúntate: ¿cuántas filas ves de verdad a la vez?

</details>

<details>
<summary>Pista 2 · La causa</summary>

Se crean las 10.000 filas (unos 100.000 nodos del DOM), aunque en pantalla solo caben unas 15. Cada ordenación reordena y actualiza todas. El trabajo crece con el número de filas, no con lo que ve el usuario.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Crea solo las filas visibles en el contenedor con scroll (más unas pocas por encima y por debajo), y mantén la altura del scroll como si estuvieran todas. Como cada fila mide 40 px, puedes calcular qué filas se ven solo con la posición del scroll.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Virtualización / windowing** con [TanStack Virtual](https://tanstack.com/virtual) (`useVirtualizer`).
- **Windowing escrito a mano**: con una altura de fila fija, `firstVisible = floor(scrollTop / rowHeight)`.
- **react-window** y **react-virtuoso**: otras librerías de virtualización.
- **Paginación** o «cargar más».
- **CSS `content-visibility: auto`** con `contain-intrinsic-size`.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No virtualices listas cortas.** Por debajo de unos cientos de filas sencillas, el código extra y los casos raros del scroll no compensan.
- **La virtualización esconde filas a Ctrl+F** y a los lectores de pantalla que leen la página entera. Si los usuarios necesitan «buscar en la página», añade tu propia búsqueda o elige paginación.
- **Las alturas variables** hay que medirlas (`measureElement`), lo que es más difícil y puede hacer que la barra de scroll salte. Las alturas fijas son mucho más sencillas.
- **La paginación cambia el producto:** los usuarios no pueden recorrerlo todo con el scroll, y es más difícil conservar la posición en la lista. No pasa la comprobación de scroll de este ejercicio, a propósito.
- **`content-visibility: auto` mantiene todos los nodos en el DOM.** Ahorra layout y pintado de las filas fuera de pantalla, pero React sigue creando y actualizando las 10.000, así que no cumple el objetivo de tamaño del DOM.

</details>

<details>
<summary>📚 Para leer más</summary>

- TanStack Virtual (en inglés): [Introduction](https://tanstack.com/virtual/latest/docs/introduction) y [Virtualizer API](https://tanstack.com/virtual/latest/docs/api/virtualizer)
- web.dev (en inglés): [Virtualize large lists with react-window](https://web.dev/articles/virtualize-long-lists-react-window)
- Chrome for Developers (en inglés): [Avoid an excessive DOM size](https://developer.chrome.com/docs/lighthouse/performance/dom-size)
- web.dev (en inglés): [content-visibility](https://web.dev/articles/content-visibility)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
