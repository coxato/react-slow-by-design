# 2b · Filtrar 20.000 líneas hace que escribir vaya pesado
> ⏱ 40 min · 🟡 Intermedio · ✅ Comprobaciones automáticas + una comprobación manual (HUD)

## Contexto

El equipo de guardia busca en 20.000 líneas de log de las últimas 8 horas. El cuadro **Filter logs** filtra mientras escribes: busca en el servicio y en el mensaje, resalta las coincidencias y muestra las 500 más recientes. Además, cada línea se analiza para mostrarla (la URL, la duración de la petición). Cada parte es razonable por sí sola, y todo se ejecuta con cada pulsación.

## Síntoma

Escribe en **Filter logs**: las letras aparecen tarde, a tirones. En una máquina más lenta, escribir una palabra es como escribir con pegamento. Los resultados son correctos; es el campo el que no da abasto.

## Tu objetivo

| Comprobación | Objetivo | Hoy en el problema |
| --- | --- | --- |
| Pulsaciones cuya actualización también tuvo que renderizar la lista de logs (escribiendo `Timeout`) | 0 | 7 de 7 |
| El cuadro de búsqueda muestra exactamente lo que se escribió | sí | sí |
| Tras escribir, el contador y las líneas coinciden con la consulta final | sí | sí |
| 🖐 **Manual:** **INP** del HUD mientras escribes, con 4× CPU throttling | < 200 ms | ≈ 440 ms |

Ejecuta `npm run check 2b` para ver tus números (la salida está en inglés). La última fila es una comprobación manual: mídela con el HUD.

## Cómo medir

En DevTools → Performance, pon **CPU: 4× slowdown**. En el HUD, pulsa **Reiniciar** y escribe `billing timeout` en **Filter logs** a tu velocidad normal. Lee **INP** y **Tareas largas** en **Respuesta**: cada tarea larga es una pulsación a la que la página no pudo responder a tiempo.

<details>
<summary>Opcional · Más formas de medir</summary>

- **Grábalo.** En DevTools → Performance, graba mientras escribes. Cada pulsación es un bloque amarillo largo: React renderizando toda la lista antes de que el campo pueda mostrar la letra.
- **Sin throttling.** Escribe rápido sin la ralentización. Sigue yendo pesado, solo que menos.
- **Cuenta commits.** En React DevTools → Profiler, graba unas pulsaciones. Mira qué se renderiza en el mismo commit que el cuadro de búsqueda.

</details>

## Contrato (no lo cambies)

Las comprobaciones dependen de unos pocos nombres del código. Cada uno lleva al lado un comentario `Keep:`. Todo lo demás puedes cambiarlo.

<details>
<summary>En qué se basan las comprobaciones</summary>

- `problem/index.tsx` exporta por defecto la raíz del ejercicio.
- El cuadro de búsqueda (`type="search"`) tiene la etiqueta **Filter logs**.
- El componente que renderiza las líneas llama a `useRenderTracker('LogList')`.
- Cada línea mostrada tiene `data-testid="log-line"`; el número de líneas que coinciden está en `data-testid="match-count"`.
- Una línea coincide cuando su servicio o su mensaje contienen la consulta (sin distinguir mayúsculas). Se muestran las 500 coincidencias más recientes.

</details>

## Qué aprenderás

- Distinguir entre «el trabajo es lento» y «el trabajo bloquea la entrada».
- Dividir una actualización en la parte que el usuario debe ver ya y la parte que puede llegar después.
- Medir la capacidad de respuesta con INP y tareas largas, no a ojo.
- Saber por qué un retardo fijo encaja peor que dejar que React programe el trabajo.

## Conviene saber

- [1a · Escribir vuelve a renderizar toda la tabla](../../01-re-renders/1a-typing-rerenders-table/README.es.md) explica cómo el sitio donde vive el estado decide qué se renderiza.
- [2a · El buscador que inunda el servidor](../2a-search-floods-server/README.es.md) es el primo de este ejercicio en el lado del servidor.

## Pistas

<details>
<summary>Pista 1 · Dónde mirar</summary>

Lee `LogViewer.tsx`. Un solo estado `query` alimenta el cuadro de búsqueda y `LogList`. Cuando escribes una letra, ¿qué tiene que terminar antes de que el cuadro pueda mostrarla?

</details>

<details>
<summary>Pista 2 · La causa</summary>

La letra y la lista son una sola actualización. React renderiza el campo, luego filtra 20.000 líneas y renderiza 500 filas analizadas y resaltadas, todo antes de poder pintar la letra. En un dispositivo lento, son cientos de milisegundos por pulsación. El filtro en sí está bien; el problema es que el campo lo espera.

</details>

<details>
<summary>Pista 3 · Por dónde ir</summary>

Dale al campo su valor al momento, y deja que la lista lo siga un instante después, en un render que React pueda pausar cuando llegue la siguiente tecla. Después asegúrate de que el render urgente no toque la lista en absoluto: un componente cuyas props no cambiaron puede saltarse el render.

</details>

## Spoilers

> ¡Inténtalo primero! Estas secciones nombran las herramientas y técnicas.

<details>
<summary>🧰 Herramientas y enfoques</summary>

- **`useDeferredValue(query)`:** el campo usa `query`; la lista recibe la copia diferida. React renderiza la nueva lista en segundo plano y descarta ese render si llega otra tecla.
- **`useTransition`:** dos estados. `setQuery(value)` para el campo, `startTransition(() => setListQuery(value))` para la lista. `isPending` te dice que la lista va por detrás.
- **`memo` en la lista.** Sin él, el render urgente (con la consulta antigua de la lista) sigue renderizando toda la lista, y nada mejora. Deja el estilo de «desactualizado» fuera de la lista memoizada: una prop `stale` cambiaría en el render urgente y anularía `memo`.
- Muestra que la lista se está poniendo al día (atenúala mientras `query !== deferredQuery` o `isPending`).

</details>

<details>
<summary>⚖️ Cuándo NO usarlas</summary>

- **El debounce encaja peor aquí.** Espera un tiempo fijo en todos los dispositivos: demasiado en un portátil rápido, y en un móvil lento sigue bloqueando cuando empieza el trabajo. El render diferido se adapta: los dispositivos rápidos actualizan casi al momento y los lentos se saltan consultas intermedias. El debounce es lo correcto para peticiones de red (2a).
- **No difieras el propio input.** Un input controlado debe actualizarse de forma urgente, o escribir deja de funcionar.
- **No abarata el trabajo.** Si la lista de una pulsación tarda 2 segundos, la lista irá 2 segundos por detrás. Entonces reduce también el trabajo: menos filas (virtualización, módulo 3), un análisis más barato o un Web Worker para el filtro.
- **No sirve para trabajo fuera de React.** Diferir solo divide el render de React. Un bucle de 300 ms en un manejador de eventos sigue bloqueando.

</details>

<details>
<summary>📚 Para leer más</summary>

- React: [`useDeferredValue`](https://es.react.dev/reference/react/useDeferredValue), [`useTransition`](https://es.react.dev/reference/react/useTransition)
- web.dev: [Interaction to Next Paint (INP)](https://web.dev/articles/inp), [Optimize long tasks](https://web.dev/articles/optimize-long-tasks)
- Dan Abramov: [Beyond React 16](https://legacy.reactjs.org/blog/2018/03/01/sneak-peek-beyond-react-16.html) (la demo original de time slicing)

</details>

## Soluciones

Inténtalo de verdad antes: en el esfuerzo es donde se aprende.

En el HUD, en **En ejecución**, elige una solución de referencia para ejecutarla en lugar de tu código. O abre `solutions/` (cada una tiene un NOTES.md, en inglés).
