# 6a · Cambias un nombre y tres vistas no se ponen de acuerdo
> ⏱ 40 min · 🟡 Intermedio · ✅ Comprobaciones automáticas

## Contexto

El espacio de trabajo tiene una página de personas: una lista con todo el mundo, un panel de perfil para editar a una persona y una etiqueta «Signed in as» arriba. Los datos de personas casi nunca cambian, así que el equipo los guarda en caché cinco minutos para ahorrar peticiones. Desde entonces, un informe de error vuelve una y otra vez: «Me cambié el nombre y la app sigue mostrando el antiguo en todas partes menos en mi perfil».

## Síntoma

Elígete a ti (la primera persona de la lista), escribe un **Name** nuevo y pulsa **Save changes**. El perfil muestra el nombre nuevo. La lista y **Signed in as** arriba siguen con el antiguo. Cambia al filtro de tu equipo y vuelve: sigue el nombre antiguo. Solo una recarga completa de la página lo arregla.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| La lista de personas muestra el nombre nuevo tras guardar | sí | nombre antiguo |
| **Signed in as** muestra el nombre nuevo | sí | nombre antiguo |
| El panel de perfil muestra el nombre nuevo | sí | sí |
| Una lista de equipo cargada antes de guardar muestra el nombre nuevo al volver a ella | sí | nombre antiguo |
| Peticiones GET después de guardar | ≤ 3 | 0 |

Ejecuta `npm run check 6a` para ver tus números (la salida está en inglés).

## Cómo medir

En el HUD, pulsa **Reiniciar**. Cámbiate el nombre y pulsa **Save changes**. Mira los tres sitios que muestran tu nombre, y después, en **Peticiones**, mira qué envió el guardado y qué no.

<details>
<summary>Opcional · Más formas de medir</summary>

- **Usa las TanStack Query Devtools** si las tienes instaladas en tus propios proyectos: cada query en caché muestra su clave y sus datos. Aquí las claves están en el código: busca `queryKey`.
- **Prueba antes los filtros.** Abre el filtro de tu equipo, vuelve a **All teams** y después cámbiate el nombre. Ahora hay dos listas con una copia de tu nombre.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- El filtro de equipos tiene un botón por equipo, con el nombre del equipo, y otro llamado **All teams**.
- Cada persona de la lista tiene `data-testid="user-row"` y `data-user-id`, contiene su nombre y abre el perfil al hacer clic.
- El perfil está dentro de `data-testid="user-panel"`, con un campo con la etiqueta **Name** y un botón llamado **Save changes**.
- El nombre del usuario con la sesión iniciada está dentro de `data-testid="current-user"`.
- Guardar es `PATCH /api/users/:id` (`updateUser` en `api.ts`). Los datos se leen con peticiones GET.

</details>

## Qué aprenderás

- Encontrar todos los sitios a los que se copia un dato del servidor.
- Nombrar los datos en caché para poder encontrar juntos los que están relacionados.
- Poner al día todas las copias después de un cambio, también las que no están en pantalla.
- Elegir entre volver a preguntar al servidor y actualizar tú las copias.

## Conviene saber

- [4a · Cada componente pide su propia copia](../../04-server-state/4a-every-component-fetches/README.es.md) presenta las claves de query y `staleTime`.
- [5a · El botón de Me gusta que espera al servidor](../../05-mutations/5a-like-waits-for-server/README.es.md) escribe en la caché después de una mutación.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Busca `queryKey` en el código. ¿Cuántas claves distintas guardan tu nombre? Después mira qué hace `ProfileForm.tsx` cuando el guardado sale bien.

</details>

<details>
<summary>Pista 2 · La causa</summary>

Tu nombre vive en al menos tres entradas de la caché: el perfil (`['users', 'detail', id]`), cada lista que abriste (`['users', 'list', filters]`) y `['me']`. El guardado solo actualiza el perfil. Por el `staleTime` de cinco minutos, las demás entradas cuentan como frescas, así que nada vuelve a preguntar al servidor.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Después de guardar con éxito, tiene que cambiar cada entrada que pueda contener a esa persona: o le dices a la caché que están desfasadas, o escribes en cada una la respuesta del servidor. Las claves que comparten prefijo te dejan llegar a todo un grupo, como «todas las listas», con una sola llamada.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Una factoría de claves** (`userKeys.all`, `userKeys.lists()`, `userKeys.detail(id)`): claves anidadas, definidas una vez. Un prefijo encaja con todas las claves que empiezan por él.
- **`invalidateQueries({ queryKey: userKeys.all })`** + `['me']`: las marca como viejas. Las queries en pantalla se vuelven a pedir ya (3 peticiones aquí); las demás, la próxima vez que se muestren.
- **`setQueriesData({ queryKey: userKeys.lists() }, updater)`**: actualiza todas las listas en caché, tengan los filtros que tengan. Con `setQueryData` para el detalle y `['me']`, guardar no necesita más peticiones.
- **No hace falta Redux.** La caché de TanStack Query ya *es* el store de los datos del servidor. Copiar los datos de una query a Redux (o Zustand, o un contexto) crea una segunda fuente de verdad, que es justo el error de este ejercicio, un nivel más arriba.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No parchees la caché cuando el servidor cambia más de lo que enviaste**: un campo calculado, un `updatedAt` nuevo, una posición distinta en una lista ordenada, una persona que ya no encaja en un filtro. Invalida, y deja que decida el servidor.
- **No lo invalides todo** (`invalidateQueries()` sin clave) después de cada guardado. Funciona, pero vuelve a pedir datos que no tienen nada que ver en cada cambio.
- **No bajes `staleTime` a 0 para «arreglarlo».** Cambiarías este error por una petición en cada visita, y la lista seguiría mal hasta que algo la vuelva a pedir.
- **No guardes una copia de los datos del servidor en el estado de un componente o en un store global** para «compartirlos». Léelos de la caché allí donde los necesites.

</details>

<details>
<summary>📚 Para leer más</summary>

- TanStack Query: [Invalidations from mutations](https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations), [Query invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation), [Updates from mutation responses](https://tanstack.com/query/latest/docs/framework/react/guides/updates-from-mutation-responses), [Does TanStack Query replace Redux?](https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state)
- Blog de TkDodo: [Effective React Query keys](https://tkdodo.eu/blog/effective-react-query-keys), [Mastering mutations in React Query](https://tkdodo.eu/blog/mastering-mutations-in-react-query)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
