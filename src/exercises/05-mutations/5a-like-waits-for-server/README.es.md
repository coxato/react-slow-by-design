# 5a · El botón de Me gusta que espera al servidor
> ⏱ 40 min · 🟡 Intermedio · ✅ Comprobaciones automáticas

## Contexto

El tablón de la comunidad deja que los makers compartan en qué están trabajando. Dar «me gusta» es la acción más común de la página, y el servidor que hay detrás es lento (unos 1,5 s) y a veces falla. La gente pulsa Like, ve un spinner, vuelve a pulsar «porque no funcionaba», y de vez en cuando su «me gusta» desaparece sin hacer ruido.

## Síntoma

Haz clic en **Like** en una publicación. El botón se convierte en un spinner y el corazón se llena unos tres segundos después. Pon la **Tasa de errores** al 25 % en el HUD y dale a «me gusta» a varias publicaciones: algunos no aparecen nunca, y nada en la pantalla dice por qué.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Respuestas del servidor antes de que se vea el «me gusta» (corazón lleno, contador + 1) | 0 | 2 |
| Tras un «me gusta» fallido: sin «me gusta», el contador como antes y un mensaje con `role="alert"` | sí | sin alerta |
| Tras «me gusta» → «ya no me gusta» rápido (las peticiones pueden llegar en cualquier orden): la publicación muestra lo que tiene el servidor | sí | sí |

Ejecuta `npm run check 5a` para ver tus números (la salida está en inglés).

## Cómo medir

En el HUD, pulsa **Reiniciar** y haz clic en **Like** una vez. En **Peticiones**, mira la petición del «me gusta» y lo que viene después, y fíjate en cuándo se llena el corazón: ¿después de qué respuesta?

<details>
<summary>Opcional · Más formas de medir</summary>

- **Haz que falle.** Pon la **Tasa de errores** al 25 % o al 50 % en el HUD y dale a «me gusta» a varias publicaciones. Compara lo que muestra el botón con lo que respondió el servidor (un estado en rojo en **Peticiones**).
- **Pulsa rápido.** Da y quita el «me gusta» rápidamente. Con la latencia en **100–900 ms**, las peticiones pueden llegar en otro orden del que las enviaste.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- Cada publicación tiene `data-testid="post"` y `data-post-id` con su id.
- Dentro de cada publicación, un botón llamado **Like** (por ejemplo, `aria-label="Like"`) con `aria-pressed` según si la publicación tiene tu «me gusta».
- Dentro de cada publicación, el número de «me gusta» en `data-testid="like-count"`.
- Un «me gusta» fallido muestra un mensaje con `role="alert"`.
- Los «me gusta» usan `POST` y `DELETE /api/posts/:id/like` (`likePost` y `unlikePost` en `api.ts`).

</details>

## Qué aprenderás

- Averiguar qué está esperando la interfaz, petición a petición.
- Mostrar el resultado de una acción al momento, mientras el servidor aún trabaja en ella.
- Deshacer ese cambio limpiamente cuando el servidor dice que no, y avisar al usuario.
- Asegurarte de que la pantalla acaba igual que el servidor, aunque las respuestas lleguen desordenadas.

## Conviene saber

- [4a · Cada componente pide su propia copia](../../04-server-state/4a-every-component-fetches/README.es.md) explica la caché de queries que este ejercicio lee y escribe.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Dale a «me gusta» a una publicación con el panel **Peticiones** del HUD abierto. El corazón se llena solo después de *dos* respuestas. Después mira `LikeButton.tsx`: ¿de dónde saca el corazón su valor, y qué hace el botón mientras espera?

</details>

<details>
<summary>Pista 2 · La causa</summary>

El corazón y el contador salen del feed que hay en la caché. La caché solo cambia cuando el feed se vuelve a pedir, y eso solo empieza después de que la petición del «me gusta» salga bien. Así que el usuario espera al «me gusta» *y* a una recarga completa del feed. Cuando el «me gusta» falla, ningún código lo trata.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Muestra el «me gusta» en el momento del clic, a partir de lo que pidió el usuario y no de lo que ha confirmado el servidor. Guarda lo necesario para deshacerlo si la petición falla, y muestra un mensaje. Cuando todo termine, consulta al servidor una vez, para que una carrera perdida no deje el corazón equivocado en la pantalla.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Actualización optimista en la caché:** `onMutate` cancela las queries del feed en marcha (`cancelQueries`), guarda la publicación y escribe el «me gusta» en el feed cacheado con `setQueryData`. `onError` devuelve la publicación guardada. `onSettled` invalida el feed, solo si es el último «me gusta» en marcha (`isMutating`).
- **Renderizar con las variables de la mutación:** mientras `isPending`, muestra `variables` (lo que pidió el usuario) en lugar del valor de la caché. Sin escribir en la caché, nada que deshacer.
- **`useOptimistic` de React 19:** ejecuta el «me gusta» como una acción dentro de `startTransition`. `useOptimistic` muestra la suposición mientras dura la acción, y React la descarta cuando termina.
- **`role="alert"`:** los lectores de pantalla anuncian el mensaje en cuanto aparece.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No seas optimista cuando el fallo es probable o caro:** pagos, pedidos, cualquier cosa que el usuario no pueda deshacer o comprobar fácilmente. Muestra el progreso.
- **No seas optimista cuando el servidor decide el resultado**, como un id generado o un precio con impuestos. Tu suposición será incorrecta.
- **No vuelvas a una foto de toda la lista** cuando otras actualizaciones pueden ir a la vez. Las deshacerías también. Deshaz solo el elemento que cambiaste.
- **No te saltes la sincronización final.** Sin ella, una carrera perdida deja en la pantalla un corazón que el servidor no tiene.
- **No desactives el botón «por si acaso».** Esconde el problema y hace que la app parezca lenta. Gestiona los clics repetidos.

</details>

<details>
<summary>📚 Para leer más</summary>

- TanStack Query: [Optimistic updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) (los enfoques «via the UI» y «via the cache»)
- Blog de TkDodo: [Concurrent optimistic updates in React Query](https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query)
- Documentación de React: [`useOptimistic`](https://es.react.dev/reference/react/useOptimistic), [`startTransition`](https://es.react.dev/reference/react/startTransition)
- MDN: [Rol ARIA `alert`](https://developer.mozilla.org/es/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
