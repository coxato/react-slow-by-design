# Módulo 4 · Estado del servidor

Los datos del servidor no son como el resto de tu estado. Son de otro, pueden cambiar sin que lo sepas, y muchas partes de la pantalla necesitan el mismo dato a la vez. Trátalos como una caché: una copia compartida por cada dato, una regla clara de cuándo está fresco y los menos viajes posibles al servidor.

## Ejercicios

| Id | Ejercicio | Nivel | Tiempo |
| --- | --- | --- | --- |
| [4a](./4a-every-component-fetches/README.es.md) | Cada componente pide su propia copia | 🟢 Principiante | 35 min |

Pronto habrá más ejercicios en este módulo.

## Ideas clave

- Lee primero el registro de peticiones. La misma URL dos veces seguidas es mala señal.
- Un hook propio comparte código, no datos. Dos componentes que lo llaman guardan dos copias.
- Los datos del servidor necesitan un único dueño que sobreviva a los componentes: una caché indexada por lo que pediste.
- Decide cuánto tiempo siguen frescos los datos, según el tipo de dato. «Pedirlo siempre» y «no pedirlo nunca» también son decisiones.
- Los estados de carga son parte del diseño: muestra uno donde el usuario espera esperar, no seis.
