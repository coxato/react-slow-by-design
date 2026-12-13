# 7a · Un clic vuelve a renderizar todo el tablero
> ⏱ 35 min · 🟢 Principiante · ✅ Comprobaciones automáticas

## Contexto

El equipo planifica su sprint en un tablero que se edita en el navegador: 300 tarjetas de tareas en tres columnas y un panel **Team** al lado. El borrador viene de un archivo guardado, anidado tal y como se guardó: las columnas contienen sus tareas, y cada tarea contiene una copia de la persona a la que está asignada. El tablero se escribió deprisa: cada cambio copia el borrador entero, cambia la copia y la guarda.

## Síntoma

Pulsa ☆ en una tarjeta: las 300 tarjetas se vuelven a renderizar. Mover una tarjeta a la siguiente columna, o renombrar a una persona, hace lo mismo. En una máquina más lenta, cada clic se nota pesado.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Commits de `TaskCard` al marcar una tarea como prioritaria | ≤ 1 | 300 |
| Commits de `TaskCard` al mover una tarea a la siguiente columna | ≤ 1 | 300 |
| Commits de `TaskCard` al renombrar a una persona con 30 tareas | ≤ 30 | 300 |
| Tras renombrar, todas sus tarjetas muestran el nombre nuevo | sí | sí |

Ejecuta `npm run check 7a` para ver tus números (la salida está en inglés).

## Cómo medir

En el HUD, pulsa **Reiniciar** y después ☆ en una tarjeta. En **Commits de render**, `TaskCard` muestra cuántas tarjetas se renderizaron por ese clic. Activa **Resaltar renders** para verlas. Haz lo mismo con **Move to …** y con **Rename** en el panel Team.

<details>
<summary>Opcional · Más formas de medir</summary>

- **Perfila un clic.** En React DevTools → Profiler, graba un clic en ☆. Todas las tarjetas aparecen en el flame graph, y «Why did this render?» dice que cambiaron sus props.
- **Nótalo.** Con **4× CPU throttling** en DevTools → Performance, pulsa ☆ en varias tarjetas seguidas.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- Cada tarjeta llama a `useRenderTracker('TaskCard')` y tiene `data-testid="task-card"` y `data-task-id`.
- En cada tarjeta: un botón llamado **Priority** (con `aria-pressed`), un botón llamado **Move to <siguiente columna>** (no en la última columna) y el nombre del responsable en `data-testid="task-assignee"`.
- Cada columna es una región con el nombre de su encabezado: **To do**, **In progress**, **Done**.
- En el panel Team: un botón **Rename <nombre>** por persona, y después un campo con la etiqueta **New name** y un botón **Save**.

</details>

## Qué aprenderás

- Ver por qué una copia de todo el estado hace que cada componente crea que sus datos cambiaron.
- Elegir una forma para el estado del cliente en la que un cambio toque una sola pieza.
- Guardar una sola copia de cada cosa compartida y apuntar a ella desde todos los demás sitios.
- Comparar cómo resuelven el mismo cambio distintas herramientas de estado del cliente.

## Conviene saber

- [1a · Escribir vuelve a renderizar toda la tabla](../../01-re-renders/1a-typing-rerenders-table/README.es.md) explica por qué el render de un padre renderiza a todos sus hijos.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Lee `updateDraft` en `SprintBoard.tsx`. Después de un clic, ¿qué objetos de tarea son nuevos? Luego mira cómo obtiene una tarjeta el nombre de su responsable, y qué tiene que hacer con el borrador renombrar a una persona.

</details>

<details>
<summary>Pista 2 · La causa</summary>

`structuredClone` convierte cada tarea, columna y persona en un objeto nuevo, así que nada en el tablero puede saber «esto no cambió». Y el anidamiento hace difícil una actualización precisa: una tarea está escondida dentro de una columna, y una persona está copiada en 30 tareas.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Aplana el borrador al cargarlo: tareas por id, personas por id y columnas que listan ids de tareas. Una tarea guarda el id de su responsable, no una copia. Así un cambio sustituye una sola entrada y deja todos los demás objetos como estaban, y una tarjeta puede saltarse el render cuando su tarea y su persona son los mismos objetos que antes.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Estado normalizado:** tablas `{ ids, entities }` para tareas, personas y columnas, con referencias por id. Es una forma, no una librería.
- **`createEntityAdapter` de Redux Toolkit:** `setAll` (o `preloadedState`) para la carga inicial, `updateOne` / ediciones directas con Immer para los cambios, `selectById` en cada tarjeta. Immer mantiene las referencias de todo lo que no tocaste.
- **React sin librerías:** `useReducer` con la misma forma. Copia solo el camino hasta el cambio (`{ ...state, tasks: { ...state.tasks, [id]: newTask } }`) y usa `memo` en tarjetas que reciben props estables (`dispatch` nunca cambia).
- **Zustand:** un store creado por montaje (`createStore` + `useStore`, compartido con un contexto), con un selector por tarjeta: `useStore(store, (s) => s.tasks[id])`.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **Las listas pequeñas y planas no lo necesitan.** Una lista de 20 elementos en un componente está bien como array.
- **No para datos del servidor.** Si los datos vienen del servidor, la caché de TanStack Query ya los comparte (mira el 6a). Normaliza lo que es del navegador.
- **No añadas un store solo para esto.** La solución con `useReducer` pasa las mismas comprobaciones. Recurre a Redux o Zustand cuando muchos componentes lejanos leen y cambian los mismos datos.
- **No lo arregles solo con `memo`.** Con una copia profunda, cada prop es un objeto nuevo, así que `memo` compara y renderiza igualmente.

</details>

<details>
<summary>📚 Para leer más</summary>

- Redux: [Normalizing state shape](https://redux.js.org/usage/structuring-reducers/normalizing-state-shape), [`createEntityAdapter`](https://redux-toolkit.js.org/api/createEntityAdapter)
- Zustand: [Initialize state with props](https://zustand.docs.pmnd.rs/guides/initialize-state-with-props) (un store por montaje), [Prevent re-renders with `useShallow`](https://zustand.docs.pmnd.rs/guides/prevent-rerenders-with-use-shallow)
- React: [Elegir la estructura del estado](https://es.react.dev/learn/choosing-the-state-structure) (evita duplicar y anidar en profundidad)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
