# Módulo 5 · Mutaciones y velocidad percibida

Una app rápida no es solo la que carga rápido. Es la que reacciona al momento cuando haces algo. Cambiar datos en un servidor siempre lleva tiempo y siempre puede fallar. Este módulo trata de lo que ve el usuario mientras tanto: mostrar el resultado antes de que el servidor lo confirme, deshacerlo limpiamente cuando el servidor dice que no, y asegurarse de que pantalla y servidor coinciden al final.

## Ejercicios

| Id | Ejercicio | Nivel | Tiempo |
| --- | --- | --- | --- |
| [5a](./5a-like-waits-for-server/README.es.md) | El botón de Me gusta que espera al servidor | 🟡 Intermedio | 40 min |

Pronto habrá más ejercicios en este módulo.

## Ideas clave

- Mide lo que espera el usuario después de un clic: a menudo es más de una petición.
- La interfaz optimista muestra al momento el resultado esperado y lo corrige después si hace falta.
- Cada cambio optimista necesita un camino de vuelta y un mensaje cuando falla.
- Las peticiones pueden llegar en cualquier orden. Sincroniza con el servidor cuando termine el último cambio.
- No toda acción debe ser optimista: los pagos y todo lo que decide el servidor deberían mostrar el progreso.
