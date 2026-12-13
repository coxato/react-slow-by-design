# Módulo 6 · Datos compartidos y actualizaciones en vivo

El mismo dato del servidor suele aparecer en muchos sitios a la vez: un nombre en la cabecera, una fila en una lista, un panel. Cuando cambia, sea por el usuario o por el servidor, todos esos sitios tienen que coincidir, sin volver a pedirlo todo y sin congelar la página. Este módulo trata de mantener una sola fuente de verdad para los datos compartidos y de actualizarla con precisión.

## Ejercicios

| Id | Ejercicio | Nivel | Tiempo |
| --- | --- | --- | --- |
| [6a](./6a-rename-three-views/README.es.md) | Cambias un nombre y tres vistas no se ponen de acuerdo | 🟡 Intermedio | 40 min |
| [6b](./6b-live-prices-freeze/README.es.md) | Los precios en vivo congelan el panel | 🔴 Avanzado | 60 min |

## Ideas clave

- Apunta cada sitio donde se muestra un dato, y de dónde lo lee cada uno.
- Una caché, muchos lectores: nunca copies datos del servidor a un segundo store para compartirlos.
- Las claves con estructura te dejan llegar a todo un grupo de entradas de la caché a la vez.
- Después de un cambio, o marcas las copias como viejas o las actualizas con la respuesta del servidor. Las dos valen; cambian peticiones por código.
- Las copias que no están en pantalla también cuentan: aparecen la próxima vez que el usuario vuelve.
