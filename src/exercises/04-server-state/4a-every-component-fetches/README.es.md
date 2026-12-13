# 4a · Cada componente pide su propia copia
> ⏱ 35 min · 🟢 Principiante · ✅ Comprobaciones automáticas

## Contexto

La página de producto de la tienda creció caja a caja: una miga de pan, una galería de imágenes, el nombre y la valoración, el precio, el stock y las especificaciones. Cada caja la hizo una persona distinta, y cada una carga el producto que muestra. Los clientes dicen que la página «se monta sola» delante de ellos, y que lo vuelve a hacer cada vez que regresan a un producto.

## Síntoma

Abre un producto. La página se rellena a trozos, cada vez en un orden distinto. Vuelve con **All products** y abre el mismo producto: todo vuelve a los marcadores grises y carga otra vez, aunque nada ha cambiado.

La API falsa responde en 200–800 ms (al azar).

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Peticiones de producto (`GET /api/products/:id`) al abrir un producto | ≤ 1 | 6 |
| Peticiones de producto al abrirlo otra vez 5 s después | 0 | 6 |
| Marcadores de carga al abrirlo otra vez | 0 | 6 |
| La página muestra el producto que abriste (nombre y precio) | sí | sí |

Ejecuta `npm run check 4a` para ver tus números (la salida está en inglés).

## Cómo medir

En el HUD, pulsa **Reiniciar** y abre un producto. En **Peticiones**, cuenta las líneas `GET /api/products/…`. Vuelve con **All products**, abre el mismo producto otra vez y cuenta de nuevo.

<details>
<summary>Opcional · Más formas de medir</summary>

- **Sube la latencia.** Con **1500 ms** en el HUD, verás aparecer cada caja por su cuenta.
- **Usa el panel Network.** En DevTools → Network, filtra por `products/` y compara las peticiones: misma URL, misma respuesta.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- Cada producto de la lista tiene `data-testid="product-card"` y `data-product-id`. Al hacer clic se abre la página del producto.
- La página del producto tiene un botón llamado **All products** que vuelve a la lista.
- Todos los marcadores de carga de la página del producto tienen `data-testid="loading"`.
- Un producto se carga con `GET /api/products/:id` (la función `fetchProduct` de `api.ts`). La página muestra el nombre del producto en un encabezado y su precio con el formato `$1,234.56`.

</details>

## Qué aprenderás

- Leer el registro de peticiones y encontrar las que piden datos que la página ya tiene.
- Explicar por qué un hook propio comparte código, pero no datos.
- Dar a toda una página una sola fuente para cada dato del servidor.
- Decidir cuánto tiempo un dato cargado es lo bastante bueno para mostrarlo sin volver a pedirlo.

## Conviene saber

- [2a · El buscador que inunda el servidor](../../02-input-responsiveness/2a-search-floods-server/README.es.md) usa una clave de query por cada término de búsqueda. No hace falta hacerlo antes.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Abre un producto con el panel **Peticiones** del HUD abierto. Seis peticiones, misma URL. Después busca en el código quién llama a `fetchProduct`, y cuántos componentes llaman a eso.

</details>

<details>
<summary>Pista 2 · La causa</summary>

`useProduct` guarda el producto en `useState`. Cada componente que lo llama tiene su propio estado y su propio efecto, así que seis componentes son seis peticiones. Al salir de la página, ese estado se tira, y al volver se empieza de cero.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Guarda los datos del servidor en un sitio que sobreviva a los componentes y que compartan todos los que piden lo mismo. La app ya tiene una herramienta para eso: mira cómo se carga la lista de productos. Después decide cuánto tiempo un producto cargado cuenta como fresco.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **La caché de TanStack Query:** `useQuery` con la misma clave en cada componente. Las peticiones de la misma clave se deduplican: una petición, muchos lectores.
- **`queryOptions` + una factoría de claves** (`productKeys.detail(id)`): define clave, función de carga y opciones una vez, y reutilízalas en todas partes, para que nadie escriba la clave a mano.
- **`staleTime`:** por defecto, los datos de la caché se consideran viejos al momento, y un lector nuevo los vuelve a pedir en segundo plano. `staleTime: 60_000` significa «fresco durante un minuto: sin petición».
- **`useSuspenseQuery` + `<Suspense>`:** los componentes reciben datos que siempre están ahí, y un solo límite muestra un único estado de carga para toda la página.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No pongas un `staleTime` largo a datos que cambian mientras el usuario mira**, como el stock durante unas rebajas o un documento compartido. Un dato viejo con aspecto de fresco puede ser peor que un spinner. Elige el tiempo según el tipo de dato.
- **No copies los datos de la query a `useState` «para editarlos».** Vuelves a tener dos copias. Deja los datos del servidor en la caché y solo las ediciones locales en el estado.
- **No pongas un `<Suspense>` enorme alrededor de todo.** Un límite oculta todo lo que tiene dentro hasta que todo está listo. Pon los límites donde un estado de carga tenga sentido para el usuario.
- **No cargues en el padre y pases el producto seis niveles hacia abajo** solo para ahorrar peticiones. Funciona, pero cada caja nueva necesita props nuevas. Una caché compartida deja que cada caja pida lo que necesita.

</details>

<details>
<summary>📚 Para leer más</summary>

- TanStack Query: [Important defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults) (por qué los datos son viejos al momento), [Query options](https://tanstack.com/query/latest/docs/framework/react/guides/query-options), [Suspense](https://tanstack.com/query/latest/docs/framework/react/guides/suspense)
- Blog de TkDodo: [Effective React Query keys](https://tkdodo.eu/blog/effective-react-query-keys), [Practical React Query](https://tkdodo.eu/blog/practical-react-query)
- Documentación de React: [Reutilizar lógica con hooks personalizados](https://es.react.dev/learn/reusing-logic-with-custom-hooks) («los hooks personalizados te permiten compartir lógica con estado, no el estado en sí»)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
