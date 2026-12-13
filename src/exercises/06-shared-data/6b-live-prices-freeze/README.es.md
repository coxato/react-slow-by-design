# 6b · Los precios en vivo congelan el panel
> ⏱ 60 min · 🔴 Avanzado · ✅ Comprobaciones automáticas

## Contexto

La mesa de trading vigila 2000 instrumentos en un solo panel, con dos widgets de resumen arriba: los que más se mueven y un resumen por sector. Los precios llegan de un feed en vivo: en el mundo real, unos 200 mensajes por segundo, cada uno con entre 1 y 10 precios nuevos. El control **Feed speed** te deja frenarlo a **Slow** (5 por segundo, el valor por defecto) o **Medium** (40) mientras lo estudias. La primera versión se hizo con unos pocos instrumentos de prueba e iba al instante. Con el feed real, al panel le cuesta seguir el ritmo.

## Síntoma

En **Slow**, el panel parece ir bien, pero el HUD dice la verdad: cada mensaje renderiza las 2000 filas y los dos widgets, aunque solo cambiaron unos pocos precios. Cambia a **Real world**: son unos 100 renders completos por segundo. Intenta hacer scroll en la tabla o pulsa **Pause live prices**: en una máquina más lenta, las dos cosas van con retraso.

Las 2000 filas se quedan en la página a propósito: virtualizar la tabla no forma parte de este ejercicio, y no cambiaría los números de abajo.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Commits de `InstrumentRow` durante 1 s a velocidad **Real world** | ≤ el número de actualizaciones de precio (unas 1090) | 200.000 |
| Commits de `TopMovers` durante 1 s | ≤ 70 (más o menos uno por frame) | 100 |
| Commits de `SectorTotals` durante 1 s | ≤ 70 | 100 |
| Filas con un precio desfasado tras **Pause live prices** | 0 | 0 |

Las comprobaciones siempre ejecutan el feed a velocidad **Real world**, diga lo que diga el control. Ejecuta `npm run check 6b` para ver tus números (la salida está en inglés).

## Cómo medir

Empieza en **Slow**. En el HUD, pulsa **Reiniciar** y mira **Commits de render**: compara `InstrumentRow` con el número de filas (2000), y los widgets con el número de mensajes. Activa **Resaltar renders** para ver qué se renderiza. Después cambia a **Real world**.

<details>
<summary>Opcional · Más formas de medir</summary>

- **Perfila un segundo.** A velocidad **Real world**, en DevTools → Performance, graba un segundo de precios en vivo. Mira cuántas tareas largas hay, y cuánto de cada una es React renderizando filas cuyo precio no cambió.
- **Nótalo.** A velocidad **Real world**, haz scroll en la tabla y pulsa **Pause live prices**. Después pausa primero y haz lo mismo. Con **4× CPU throttling**, la diferencia salta a la vista.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- El feed se crea con `createPriceStream()` de `@shared/api` cuando se monta el ejercicio. Las comprobaciones ponen ellas mismas su velocidad a 200 mensajes por segundo; el control **Feed speed** puedes mantenerlo o cambiarlo.
- Cada fila llama a `useRenderTracker('InstrumentRow')`; los widgets llaman a `useRenderTracker('TopMovers')` y `useRenderTracker('SectorTotals')`.
- Cada fila tiene `data-testid="instrument-row"` y `data-instrument-id`, con el precio (dos decimales, como `1,234.56`) en `data-testid="instrument-price"`.
- El botón llamado **Pause live prices** detiene el feed. Después, cada fila tiene que mostrar el último precio del feed.
- Las 2000 filas se quedan en el DOM.

</details>

## Qué aprenderás

- Comparar cada cuánto cambia los datos un feed en vivo con cada cuánto puede mostrarlos una pantalla.
- Hacer que un componente se renderice solo cuando cambia su propio dato.
- Agrupar muchas actualizaciones en una por frame, sin perder ninguna.
- Decidir quién es dueño de los datos que el servidor no para de enviar: la caché de estado del servidor o un store del cliente.

## Conviene saber

- [1a · Escribir vuelve a renderizar toda la tabla](../../01-re-renders/1a-typing-rerenders-table/README.es.md) explica por qué el render de un padre renderiza a todos sus hijos.
- [6a · Cambias un nombre y tres vistas no se ponen de acuerdo](../6a-rename-three-views/README.es.md) trata de actualizar en el sitio los datos del servidor que hay en caché.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

En **Slow**, mira `InstrumentRow` en **Commits de render**: crece en 2000 con cada mensaje. Después lee el `useEffect` de `MarketBoard.tsx`: ¿qué hace cada mensaje, y qué componentes leen el resultado?

</details>

<details>
<summary>Pista 2 · La causa</summary>

Dos problemas uno encima de otro. Cada mensaje sustituye la lista entera, y `MarketBoard` la pasa hacia abajo, así que se renderizan todas las filas, también las 1995 cuyo precio no cambió. Y pasa con cada mensaje: unos 100 renders por segundo aquí (la caché agrupa los mensajes que llegan juntos), cuando la pantalla solo puede mostrar unos 60 frames.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Arréglalos por separado. Primero, haz que cada fila lea solo su propio instrumento, para que una fila cuyo precio no cambió no tenga motivo para renderizarse. Guarda los datos con una forma en la que una actualización sustituya una sola entrada. Segundo, recoge los mensajes según llegan y aplícalos de una vez una vez por frame, quedándote con el último precio de cada instrumento.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Datos normalizados** (`ids` + `byId`): una actualización sustituye una entrada y deja intactos `ids` y todas las demás entradas, así que sus referencias no cambian.
- **Un selector por fila:** `useQuery({ ...instrumentsQuery, select: (board) => board.byId[id] })`, o el `useSelector((state) => selectById(state, id))` de Redux, más `memo`. Una fila solo se renderiza cuando su entrada es un objeto nuevo.
- **Una escritura por frame:** acumula los precios en un `Map` (gana el último) y aplícalos en un callback de `requestAnimationFrame`. Aplica lo que quede cuando el feed se detenga.
- **`createEntityAdapter` de Redux Toolkit:** `setAll` para la foto inicial, `updateMany` para cada lote, `selectIds` / `selectById` para la tabla y las filas, y `createSelector` para los widgets. TanStack Query sigue cargando la foto inicial. Después el slice *es dueño* de los datos en vivo, y la interfaz ya no lee la query.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No pases los datos a Redux «por rendimiento» por defecto.** Quedarse en TanStack Query (solución 1) va bien a esta escala. Un store del cliente compensa cuando las mismas entidades en vivo aparecen en muchas vistas y las actualizaciones no paran nunca.
- **No copies los datos de la query a un store y sigas leyendo los dos.** Es el error de las dos fuentes de verdad del 6a. Traspasa la propiedad: un único dueño para los datos en vivo.
- **No agrupes así lo que escribe el usuario.** Una escritura por frame es para datos que llegan más rápido que la pantalla. Lo que se escribe y los clics deben actualizarse al momento.
- **No empieces por virtualizar aquí.** Reduce nodos del DOM, pero cada fila visible seguiría renderizándose con cada mensaje, y los widgets seguirían recalculando.
- **Acuérdate de las pestañas en segundo plano:** ahí `requestAnimationFrame` se pausa. Un `Map` guarda solo el último precio de cada instrumento, así que el búfer no puede crecer sin límite.

</details>

<details>
<summary>📚 Para leer más</summary>

- Redux Toolkit: [`createEntityAdapter`](https://redux-toolkit.js.org/api/createEntityAdapter), [Normalizing state shape](https://redux.js.org/usage/structuring-reducers/normalizing-state-shape), [Deriving data with selectors](https://redux.js.org/usage/deriving-data-selectors)
- TanStack Query: [Render optimizations](https://tanstack.com/query/latest/docs/framework/react/guides/render-optimizations); blog de TkDodo: [React Query selectors, supercharged](https://tkdodo.eu/blog/react-query-selectors-supercharged)
- MDN: [`requestAnimationFrame`](https://developer.mozilla.org/es/docs/Web/API/Window/requestAnimationFrame)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
