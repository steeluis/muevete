# Muévete

Juegos con el cuerpo usando la cámara del móvil o del ordenador. La detección de pose usa MediaPipe Pose Landmarker en el navegador; el vídeo no sale del dispositivo.

Juegos: Frutazo, Estrellas, Esquiva, Estatuas, Cohete, Aros y Eco. En el menú se elige levantando la mano y manteniéndola sobre un juego. Usa «Más juegos» para pasar a la segunda página.

## Cómo está organizado

- `index.html`: la página (menú, ajustes y la lista de archivos que carga).
- `core/`: lo común a todos los juegos: `motor.js` (cámara y detección del cuerpo), `avatar.js` (Muvi), `fondos.js`, `interfaz.js` (botones, menú, pausa, resultados), `calibrar.js` (pantalla Colócate), `perfiles.js` (jugadoras), `acciones.js` (movimientos) e `inicio.js` (arranque).
- `juegos/`: un archivo por juego. Cada uno termina con `JUEGOS.push({...})` para aparecer en el menú.

Para añadir un juego, sigue [docs/GUIA-JUEGOS.md](docs/GUIA-JUEGOS.md) y parte de `juegos/_plantilla.js`. Para colaborar, mira [CONTRIBUTING.md](CONTRIBUTING.md).

## Probar esta rama

Abre [index.html](index.html) en un navegador y elige **Modo prueba**. Centra el ratón, mantén S y después A+D para calibrar. Las flechas simulan la inclinación en Aros. En Frutazo, cruza la fruta con el ratón sin hacer clic. Con cámara puedes usar cualquiera de las manos. Cada fruta suma un punto y las que cortes en los 400 ms siguientes valen dos. Para jugar con cámara, usa HTTPS o localhost y conexión para cargar el detector la primera vez.

Consulta la [revisión del plan y las pruebas de salón](docs/REVISION-PLAN.md) y el [análisis de juegos de movimiento para niños](docs/COMPETENCIA.md).

[Versión publicada por zinc-lab](https://zinc-lab.github.io/muevete/). Los cambios de esta rama se prueban en local.

## Licencia

Copyright (C) 2026 zinc-lab. Publicado bajo la licencia [GNU AGPL v3 o posterior](LICENSE): cualquiera puede usarlo, modificarlo y compartirlo, pero cualquier versión modificada, también si se publica como web, debe seguir siendo abierta y bajo esta misma licencia.

La fuente Fredoka se distribuye con su [licencia SIL Open Font License](arte/Fredoka-OFL.txt).
