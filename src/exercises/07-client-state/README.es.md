# Módulo 7 · Estado del cliente

Algunos datos son del navegador: un borrador, una selección, un panel abierto, un tablero que editas antes de guardarlo. Su forma decide cuánta pantalla toca un solo cambio. Este módulo trata de dar forma al estado del cliente para que un cambio actualice una sola cosa, y de leerlo para que cada componente se renderice solo cuando cambia su parte. Practicarás con Redux Toolkit, Zustand y React sin librerías.

## Ejercicios

| Id | Ejercicio | Nivel | Tiempo |
| --- | --- | --- | --- |
| [7a](./7a-one-click-whole-board/README.es.md) | Un clic vuelve a renderizar todo el tablero | 🟢 Principiante | 35 min |
| [7b](./7b-inbox-renders-everything/README.es.md) | Seleccionar un mensaje vuelve a renderizar toda la bandeja | 🟡 Intermedio | 45 min |

## Ideas clave

- Un cambio solo debería crear objetos nuevos a lo largo de su propio camino. Todo lo demás mantiene su referencia.
- Guarda una sola copia de cada cosa compartida y apunta a ella por id.
- Un componente debería leer la pieza más pequeña que necesita: un id, una entidad, un número.
- La herramienta importa menos que la forma: la misma idea funciona en Redux Toolkit, Zustand y un reducer sin librerías.
- Los datos del servidor se quedan en la caché de estado del servidor (módulos 4 y 6). El estado del cliente es lo que pertenece al navegador.
