# 1b · Un contexto que hace tictac vuelve a renderizar la app
> ⏱ 40 min · 🟡 Intermedio · ✅ Comprobaciones automáticas

## Contexto

El esqueleto de la tienda comparte su estado con un solo `AppContext`: el usuario conectado, el tema, el número de artículos del carrito, las notificaciones sin leer y la hora actual para el reloj «Store time» de la cabecera. Era cómodo: cualquier componente llama a `useApp()` y obtiene lo que necesita. Después se añadió el reloj, que hace tictac cada segundo.

## Síntoma

En pantalla no pasa nada salvo el reloj, y aun así cada segundo se vuelven a renderizar la cabecera, la barra lateral, el pie y las 300 tarjetas de producto. En una máquina más lenta, el scroll de la cuadrícula da un tirón cada segundo.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Commits de `ProductCard` durante 5 tictacs del reloj | 0 | 1500 |
| Commits de `Sidebar` durante 5 tictacs del reloj | 0 | 5 |
| Commits de `Clock` durante 5 segundos | ≥ 5 | 5 |
| Tras cambiar **Dark mode**, todas las tarjetas siguen el nuevo tema; **Add to cart** actualiza el contador | sí | sí |

Ejecuta `npm run check 1b` para ver tus números (la salida está en inglés).

## Cómo medir

En el HUD, pulsa **Reiniciar** y espera 5 segundos sin tocar nada. En **Commits de render**, compara `ProductCard` y `Sidebar` con `Clock`. Activa **Resaltar renders** para ver cómo parpadea toda la página en cada tictac.

<details>
<summary>Opcional · Más formas de medir</summary>

- **Perfila unos tictacs.** En React DevTools → Profiler, graba 3 segundos. Cada tictac es un commit; «Why did this render?» en una tarjeta dice que cambió un contexto.
- **Nótalo.** Con **4× CPU throttling** en DevTools → Performance, haz scroll despacio en la cuadrícula y fíjate en el tirón de cada segundo.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- `useRenderTracker('Clock')`, `useRenderTracker('Sidebar')` y `useRenderTracker('ProductCard')` se quedan en esos componentes. El reloj sigue haciendo tictac cada segundo.
- Cada tarjeta tiene `data-testid="product-card"` y `data-theme` (`light` o `dark`).
- El botón llamado **Dark mode** cambia el tema; cada tarjeta tiene un botón llamado **Add <nombre del producto> to cart**; el número del carrito está en `data-testid="cart-count"`.

</details>

## Qué aprenderás

- Ver quién se renderiza cuando cambia el valor de un contexto, y por qué «si solo leen el tema» no ayuda.
- Darte cuenta de cuándo un valor cambia mucho más a menudo que todo lo que le rodea.
- Decidir dónde debe vivir un valor que cambia rápido.
- Comparar tres formas de mantener local una actualización frecuente.

## Conviene saber

- [1a · Escribir vuelve a renderizar toda la tabla](../1a-typing-rerenders-table/README.es.md) explica cómo el sitio donde vive el estado decide qué se renderiza.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Abre `AppContext.tsx`. ¿Qué valor cambia cada segundo? Después busca cada llamada a `useApp()`: cada uno de esos componentes se renderiza cuando cambia el valor del contexto, lea el campo que lea.

</details>

<details>
<summary>Pista 2 · La causa</summary>

El provider crea un objeto `value` nuevo cada vez que se renderiza, y se renderiza cada segundo porque `now` vive en su estado. Todos los consumidores se vuelven a renderizar, y `ProductGrid` pasa props a 300 tarjetas, así que también se renderizan. Solo `Clock` necesita la hora.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Mantén el valor que hace tictac lejos de los componentes que no lo muestran. O le das la hora al único componente que la muestra, o le das a la hora su propio canal para que solo sus lectores se suscriban. El resto del contexto solo debería cambiar cuando cambian el usuario, el tema, el carrito o las notificaciones.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **Colocar el reloj:** `Clock` tiene su propio `useState` + `setInterval`. Es el arreglo más sencillo cuando un solo componente muestra el valor.
- **Dividir contextos:** un contexto por tema (`ThemeContext`, `CartCountContext`, `CartActionsContext`, `ClockContext`, …), cada provider con su propio estado y un valor con `useMemo`/`useCallback`. Los providers reciben `children`, así que sus renders no se propagan.
- **Store externo:** un store de reloj pequeño leído con `useSyncExternalStore(subscribe, getSnapshot)`. Solo los suscriptores se renderizan en cada tictac, y el temporizador solo corre mientras alguien escucha.
- `useMemo` en el valor del provider importa cuando el provider se renderiza por otros motivos; no ayuda mientras el propio valor cambia cada segundo.

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **No dividas todos los contextos por defecto.** Un contexto que cambia poco (usuario, idioma) está bien con muchos lectores.
- **No envuelvas las 300 tarjetas en `memo` y lo dejes ahí.** Oculta este síntoma, pero `ProductGrid` y todos los demás consumidores siguen renderizándose cada segundo.
- **Un store es demasiado para un solo reloj.** Colocarlo basta cuando un único componente muestra el valor. Recurre a un store cuando lo leen varios componentes lejanos.
- **Los selectores de contexto (`use-context-selector`) son una dependencia más.** Dividir o colocar suele bastar con React sin librerías.

</details>

<details>
<summary>📚 Para leer más</summary>

- React: [`useContext` → Optimizar renders al pasar objetos y funciones](https://es.react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions), [`useSyncExternalStore`](https://es.react.dev/reference/react/useSyncExternalStore)
- Kent C. Dodds: [How to optimize your context value](https://kentcdodds.com/blog/how-to-optimize-your-context-value)
- Mark Erikson: [A (mostly) complete guide to React rendering behavior](https://blog.isquaredsoftware.com/2020/05/blogged-answers-a-mostly-complete-guide-to-react-rendering-behavior/)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
