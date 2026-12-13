# 7b · Seleccionar un mensaje vuelve a renderizar toda la bandeja
> ⏱ 45 min · 🟡 Intermedio · ✅ Comprobaciones automáticas

## Contexto

Un cliente de correo guarda sus 1000 mensajes en un store de Redux Toolkit. El equipo hizo los deberes: los mensajes se guardan por id con `createEntityAdapter`, y cada cambio pasa por un reducer. La bandeja de entrada muestra 400 mensajes, una lista de carpetas con contadores de no leídos, acciones en bloque y un panel de lectura. Aun así, la app va pesada.

## Síntoma

Marca una casilla: se renderizan las 400 filas, y también la lista de carpetas, aunque ningún contador cambió. Abrir un mensaje, o marcar unos cuantos como leídos, también renderiza todas las filas. La consola del navegador tiene un aviso sobre esto.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Commits de `MessageRow` al seleccionar 3 mensajes | ≤ 3 | 1200 |
| Commits de `FolderList` al seleccionar 3 mensajes | 0 | 3 |
| Commits de `MessageRow` al abrir un mensaje no leído | ≤ 1 | 400 |
| Commits de `FolderList` al abrirlo | ≤ 1 | 1 |
| Commits de `MessageRow` al marcar 3 mensajes seleccionados como leídos | ≤ 3 | 400 |
| Commits de `FolderList` al marcarlos como leídos | ≤ 1 | 1 |

La pantalla tiene que seguir funcionando: el estado muestra «3 selected», el mensaje se abre y el contador de no leídos de Inbox baja. Ejecuta `npm run check 7b` para ver tus números (la salida está en inglés).

## Cómo medir

En el HUD, pulsa **Reiniciar** y marca una casilla. En **Commits de render**, compara `MessageRow` con el número de filas que cambiaste, y mira si `FolderList` se movió. Activa **Resaltar renders** para ver qué se renderiza. Después abre un mensaje y prueba **Mark as read**.

<details>
<summary>Opcional · Más formas de medir</summary>

- **Lee la consola.** En desarrollo, React Redux avisa cuando un selector devuelve un resultado distinto para el mismo estado. Despliega un aviso: su stack trace señala el componente.
- **Perfila un clic.** En React DevTools → Profiler, graba un clic en una casilla y mira «Why did this render?» en `MessageList` y en algunas filas.
- **Nótalo.** Con **4× CPU throttling** en DevTools → Performance, marca varias casillas seguidas.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- Cada fila llama a `useRenderTracker('MessageRow')`; la lista de carpetas llama a `useRenderTracker('FolderList')`.
- Cada fila tiene `data-testid="message-row"`, `data-email-id` y `data-unread`, una casilla llamada **Select <asunto>** y un botón con el nombre del asunto que abre el mensaje.
- Cada carpeta tiene `data-testid="folder"` y `data-folder-id`, con su contador de no leídos en `data-testid="folder-unread"`.
- Un elemento `role="status"` dice **<n> selected**; un botón **Mark as read** actúa sobre la selección; una región llamada **Message** muestra el asunto del mensaje abierto como encabezado.

</details>

## Qué aprenderás

- Leer una suscripción al store como lo hace la librería: «¿cambió el valor que devuelvo?».
- Detectar lecturas que devuelven un valor nuevo cada vez, aunque nada haya cambiado.
- Decidir qué debe leer cada componente para que solo se renderice cuando cambia su parte.
- Comparar cómo resuelven las mismas lecturas dos librerías de estado del cliente.

## Conviene saber

- [7a · Un clic vuelve a renderizar todo el tablero](../7a-one-click-whole-board/README.es.md) trata de guardar el estado del cliente por id, que es el punto de partida de este ejercicio.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Abre la consola del navegador: React Redux avisa de que un selector «returned a different result when called with the same parameters». Despliega los avisos para ver de dónde vienen. Después lee cada llamada a `useAppSelector` en `MessageList.tsx` y `FolderList.tsx`, y pregúntate: cuando marco una casilla, ¿esto devuelve el mismo valor que antes?

</details>

<details>
<summary>Pista 2 · La causa</summary>

`useSelector` ejecuta tu selector tras cada acción y vuelve a renderizar cuando el resultado es un valor distinto (`===`). `filter` devuelve un array nuevo, y los contadores de carpetas un objeto nuevo, cada vez, así que `MessageList` y `FolderList` se renderizan con cada acción. Después `MessageList` pasa props a las 400 filas, y las filas también se renderizan.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Haz que cada componente seleccione lo más pequeño y estable que necesita. La lista necesita los ids de la carpeta, y solo un array nuevo cuando los ids cambian de verdad. Cada fila puede recibir un `id` y seleccionar su propio email y si está seleccionada o abierta. Los datos derivados (los contadores) deberían calcularse una vez por cada cambio real, no una vez por llamada.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Selecciona primitivos y valores existentes:** `selectById(state, id)`, `state.ui.openId === id`, `selectedIds.includes(id)`. Cada uno devuelve el mismo valor hasta que esa fila cambia de verdad.
- **`createSelector`** para datos derivados: solo recalcula cuando cambian sus entradas. Añade `memoizeOptions: { resultEqualityCheck: shallowEqual }` cuando las entradas cambian pero el resultado suele ser el mismo (los ids de una carpeta tras marcar un mensaje como leído).
- **`useSelector(selector, shallowEqual)`** es la alternativa rápida para un solo componente.
- **Filas con `memo` que reciben un `id`**, para que el render del padre no las renderice y se suscriban a sus propios datos.
- **Zustand:** las mismas reglas. `useShallow` compara un array u objeto derivado por su contenido.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No memoices todos los selectores.** Un selector que devuelve un campo (`state.ui.folderId`) o un número ya es estable. Envolverlo en `createSelector` solo añade trabajo.
- **No lo arregles solo con `memo`.** `memo` en las filas oculta los renders de la lista, pero la lista de carpetas sigue renderizándose con cada acción, y las props de cada fila se siguen comparando con cada acción.
- **`shallowEqual` no es gratis:** recorre el array con cada acción. Es barato con 400 ids; con 50.000, guarda los ids de cada carpeta en el store.
- **No apagues los avisos de la consola.** Señalan justo este tipo de problema.

</details>

<details>
<summary>📚 Para leer más</summary>

- Redux: [Deriving data with selectors](https://redux.js.org/usage/deriving-data-selectors), [`useSelector` and equality](https://react-redux.js.org/api/hooks#equality-comparisons-and-updates), [Reselect `createSelector`](https://reselect.js.org/api/createselector)
- Zustand: [Prevent re-renders with `useShallow`](https://zustand.docs.pmnd.rs/guides/prevent-rerenders-with-use-shallow)
- Mark Erikson: [Using Reselect selectors for encapsulation and performance](https://blog.isquaredsoftware.com/2017/12/idiomatic-redux-using-reselect-selectors/)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
