# 2a · El buscador que inunda el servidor
> ⏱ 30 min · 🟢 Principiante · ✅ Comprobaciones automáticas

## Contexto

La tienda tiene una página de búsqueda de productos. Empezó como un prototipo rápido y pasó a producción tal cual. Ahora el equipo de backend pregunta por qué el endpoint de búsqueda recibe tantas llamadas, y soporte tiene incidencias que dicen «los resultados no coinciden con lo que he escrito».

## Síntoma

Escribe «wireless headphones» a velocidad normal. El spinner parpadea, la lista desaparece y vuelve y, a veces, cuando dejas de escribir, la lista muestra resultados de algo que escribiste hace un momento.

La API simulada responde en 100–900 ms (al azar), como un servidor real con mucha carga.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Peticiones de búsqueda al escribir «wireless headphones» (40 ms entre teclas) | ≤ 2 | 19 |
| Resultados que se ven al dejar de escribir | exactamente los de «wireless headphones» | los de una búsqueda anterior |
| Veces que la lista de resultados se queda vacía mientras escribes | 0 | 6 |

Ejecuta `npm run check 2a` para ver tus números (la salida está en inglés).

## Cómo medir

En el HUD, pulsa **Reiniciar** y escribe «wireless». En **Peticiones**, cuenta las peticiones y fíjate en el orden en que llegan las respuestas (las pendientes muestran `…`).

<details>
<summary>Opcional · Más formas de medir</summary>

- **Cambia la latencia.** Prueba las opciones de **Latencia** del HUD: con **1500 ms** el problema se ve enseguida; con **0 ms** casi se esconde.
- **Usa el panel Network.** En DevTools → Network, filtra por `search` y mira la cascada mientras escribes.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- El campo de búsqueda tiene el nombre accesible **Search products** (por ejemplo, `aria-label="Search products"`).
- Cada resultado tiene `data-testid="search-result"` y `data-product-id` con el id del producto.
- Las búsquedas usan `GET /api/search?q=…` (la función `searchProducts` de `api.ts`). Los resultados tienen que ser los que devuelve el servidor para esa búsqueda.

</details>

## Qué aprenderás

- Leer el registro de peticiones y detectar las que nadie necesita.
- Explicar por qué las respuestas de un servidor pueden llegar en otro orden que las peticiones.
- Conseguir que solo la respuesta a la última pregunta llegue a la pantalla.
- Mantener visibles los resultados anteriores mientras cargan los nuevos.

## Conviene saber

- [4a · Cada componente pide su propia copia](../../04-server-state/4a-every-component-fetches/README.es.md) presenta lo básico de TanStack Query. No hace falta hacerlo antes.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Abre el registro de **Peticiones** del HUD y escribe *wireless*. Cuenta las peticiones y fíjate en el orden en que llegan las respuestas. Luego mira `handleChange` en `SearchPage.tsx`.

</details>

<details>
<summary>Pista 2 · La causa</summary>

Hay dos problemas: cada pulsación envía una petición, y una respuesta antigua y lenta puede llegar después de una nueva y rápida, y sobrescribirla. Además, cada pulsación borra los resultados actuales antes de que existan los nuevos.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Espera a que el usuario haga una pausa antes de buscar, y asegúrate de que solo la respuesta a la última búsqueda puede llegar a la pantalla. Mientras carga la siguiente respuesta, sigue mostrando los últimos resultados buenos.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Debounce:** un pequeño hook `useDebouncedValue` escrito a mano, o el `useDebouncedValue` de [TanStack Pacer](https://tanstack.com/pacer).
- **El término de búsqueda en la query key de TanStack Query** (`['search', term]`): cada término tiene su propia entrada en la caché, así que una respuesta antigua solo puede actualizar la suya.
- **`AbortController`**: TanStack Query le pasa un `signal` a tu `queryFn`; pásaselo a `fetch`.
- **`placeholderData: keepPreviousData`**: muestra los resultados anteriores mientras cargan los nuevos.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No uses debounce en filtros locales y baratos.** Si los datos ya están en memoria y filtrar es rápido, el debounce solo añade retraso. Para un *render* lento (no una red lenta), mira `useDeferredValue` (ejercicio 2b).
- **No elijas un retardo largo.** Por encima de unos 400 ms, la búsqueda parece rota. Lo habitual está entre 200 y 300 ms; mide con usuarios reales.
- **No uses debounce en acciones que deben sentirse instantáneas**, como marcar una casilla o pulsar un botón.
- **Abortar no sustituye a ignorar las respuestas antiguas.** Puede que una petición abortada ya haya llegado al servidor. Lo que hace inofensivas las respuestas viejas es tener el término en la key.
- **`keepPreviousData` puede confundir** si los resultados antiguos parecen definitivos. Muestra una señal discreta de «actualizando» mientras cargan los nuevos.

</details>

<details>
<summary>📚 Para leer más</summary>

- TanStack Query (en inglés): [Query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys), [Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation), [Paginated / lagged queries (`placeholderData`)](https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries)
- TanStack Pacer (en inglés): [Debouncing guide](https://tanstack.com/pacer/latest/docs/guides/debouncing)
- Documentación de React en español: [quizás no necesitas un efecto, «Obtener datos»](https://es.react.dev/learn/you-might-not-need-an-effect#fetching-data) (condiciones de carrera)
- MDN en español: [`AbortController`](https://developer.mozilla.org/es/docs/Web/API/AbortController)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
