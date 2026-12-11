# 1a · Escribir vuelve a renderizar toda la tabla
> ⏱ 30 min · 🟢 Principiante · ✅ Comprobaciones automáticas

## Contexto

Trabajas en el panel de administración de una tienda online. La página de productos muestra todo el catálogo: 2000 productos en una sola tabla, con precios, etiquetas de stock y un pequeño gráfico de ventas por fila. En el último sprint, el equipo añadió encima de la tabla un formulario «Add a new product», para poder dar de alta un producto sin salir de la página.

## Síntoma

Escribir en el campo «Product name» del formulario «Add a new product» va a tirones. (El campo solo crea un producto nuevo; no filtra la tabla.) Las letras aparecen tarde y, si escribes rápido, a veces llegan todas de golpe.

Pruébalo: escribe el nombre de un producto y mira el panel «Commits de render» del HUD mientras escribes.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Commits de `ProductRow` al escribir 10 caracteres | 0 | 20.000 |
| Commits de `ProductTable` al escribir 10 caracteres | 0 | 10 |
| Commits de `ProductTable` al añadir un producto | ≤ 1 | 2 |
| Commits de `ProductRow` al añadir un producto | ≤ 2001 | 4001 |
| Al enviar el formulario aparece una fila con el nombre y el precio correctos | sí | sí |

Ejecuta `npm run check 1a` para ver tus números (la salida está en inglés).

## Cómo medir

En el HUD, pulsa **Reiniciar**, escribe 10 caracteres en «Product name» y lee `ProductRow` y `ProductTable` en **Commits de render**. Después pulsa **Reiniciar**, añade un producto y vuelve a leerlos.

<details>
<summary>Opcional · Más formas de medir</summary>

- **Nota el retraso.** Un portátil rápido lo esconde. En DevTools → Performance, pon la CPU en **4× slowdown**, escribe y mira **Interacción más lenta** en el HUD.
- **Mira qué se renderiza.** Activa **Resaltar renders** en el HUD y escribe. Cada componente que se renderiza recibe un contorno; el color indica cuántas veces seguidas.
- **Pregúntale a React por qué.** En React DevTools → Profiler, graba mientras escribes unas letras. Haz clic en un commit y lee «Why did this render?» (actívalo en los ajustes del Profiler).

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- El componente de la tabla llama a `useRenderTracker('ProductTable')`.
- El componente de la fila llama a `useRenderTracker('ProductRow')`, y cada elemento de fila tiene `data-testid="product-row"`.
- El formulario tiene campos con las etiquetas **Product name** y **Price**, y un botón llamado **Add product**.
- Tras un envío correcto, el producto nuevo aparece como una fila con su nombre y su precio con el formato `$24.99`.

</details>

## Qué aprenderás

- Averiguar qué componentes se renderizan al escribir, y cuántas veces.
- Leer el número de renders en el HUD y en el Profiler de React DevTools.
- Explicar por qué un componente se vuelve a renderizar aunque sus props no hayan cambiado.
- Comparar varios arreglos y decidir cuál elimina la causa.

## Conviene saber

Nada. Es un buen primer ejercicio.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Reinicia los contadores del HUD y escribe una letra en «Product name». Compara `ProductRow` con el número de productos. Luego abre `ProductsPage.tsx` y busca dónde se guarda cada letra que escribes. Haz lo mismo con un envío: reinicia, añade un producto y cuenta `ProductTable`.

</details>

<details>
<summary>Pista 2 · La causa</summary>

Cada pulsación actualiza el estado del componente de la página. Cuando cambia el estado de un componente, React vuelve a renderizar ese componente y, por defecto, todos los que renderiza. Aquí eso significa la tabla y sus 2000 filas, por un valor que solo necesita el formulario. Guardar funciona igual: el estado de «guardando…» también vive en la página, así que la tabla se renderiza una vez al empezar a guardar y otra al terminar.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Haz que la pulsación, y el estado de guardado, actualicen algo que esté *por debajo* de la página, o al lado de la tabla en vez de por encima. Así la tabla deja de formar parte de lo que React renderiza cuando escribes. Si el valor de verdad tiene que quedarse arriba, también hay una forma de pasarle la tabla al componente que lo guarda sin que ese componente cree la tabla.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Colocation del estado:** mantén el estado lo más cerca posible de los componentes que lo usan.
- **Composición:** pasa hacia abajo elementos ya creados como `children` (u otras props), para que un componente que se vuelve a renderizar no los cree de nuevo.
- **`React.memo`:** se salta el render de un componente cuando sus props son las mismas que la última vez.
- **React Compiler:** añade memoización de forma automática (ver el ejercicio 1c).
- **Profiler de React DevTools:** «Highlight updates» y «Why did this render?».

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No acerques el estado a un solo componente** si varios componentes lejanos lo necesitan de verdad. Acabarás pasando callbacks de un lado a otro para sincronizar copias. Súbelo al padre común más cercano y usa composición por debajo.
- **No empieces por `memo`.** Añade una comparación de props a cada render, y deja de funcionar sin avisar en cuanto alguien pasa un objeto nuevo o una función inline. Mover el estado suele ser más sencillo y no puede romperse así.
- **No memoices componentes baratos.** Si un componente se renderiza en microsegundos, `memo` cuesta más de lo que ahorra. Mide primero.
- **La composición no siempre es posible.** Si la tabla necesita el borrador (por ejemplo, para previsualizar la fila nueva), la tabla *tiene* que volver a renderizarse. Entonces haz que cada fila sea barata, o usa `memo` en las filas.

</details>

<details>
<summary>📚 Para leer más</summary>

- Documentación de React en español: [la estructura del estado](https://es.react.dev/learn/choosing-the-state-structure) y [compartir estado entre componentes](https://es.react.dev/learn/sharing-state-between-components)
- Documentación de React en español: [`memo`](https://es.react.dev/reference/react/memo), con el apartado sobre si conviene añadir `memo` en todas partes
- Dan Abramov (en inglés): [Before you memo()](https://overreacted.io/before-you-memo/)
- Kent C. Dodds (en inglés): [State colocation will make your React app faster](https://kentcdodds.com/blog/state-colocation-will-make-your-react-app-faster)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
