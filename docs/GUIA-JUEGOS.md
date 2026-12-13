# Guía para crear juegos en Muévete

Esta guía es la referencia común para diseñar y programar juegos. Se actualiza cada vez que el motor gana una función nueva, para que ningún juego empiece de cero.

- **Para quién es:** juegos para niñas y niños delante de una TV, con el móvil como cámara a 1–2 m.
- **Cómo se juega:** con el cuerpo o, en la modalidad sin cámara, con dedo o ratón.
- **Dónde está el código común:** `core/`. Cada juego es un solo archivo en `juegos/`.

## 1. Reglas de diseño

1. **El modo cámara debe poder jugarse de principio a fin con el cuerpo.** Para elegir, la mano se mantiene sobre un botón hasta que se llena.
2. **Debe funcionar de cintura para arriba.** No hay que depender de ver pies o rodillas. Si se usan, hay que tener una alternativa con los brazos, como hace Cohete.
3. **Nada de gestos finos.** A 2 m la cámara no distingue dedos ni puños. Se usan manos, brazos, cabeza y tronco.
4. **Partidas cortas:** 30–60 s (`ROUND_S`), con cuenta atrás al empezar y pantalla de resultado al acabar.
5. **Siempre se puede salir:** el botón «II Pausa» lo pone el motor solo, así que no hay que tapar la zona de arriba en el centro.
6. **Las dos manos valen igual,** salvo que el juego pida una concreta.
7. **Avisar si no se ve al jugador:** llamar a `noBodyWarning()` en cada fotograma.
8. **Textos cortos, grandes y en español sencillo:** se leen desde el sofá.

## 2. Puntos del cuerpo

`body` es una lista de 33 puntos `{x, y, v}`, o `null` si no se ve a nadie.

- `x` e `y` van de 0 a 1 sobre la pantalla, ya ajustados al alcance del jugador (ver «Calibración»). 0,0 es arriba a la izquierda.
- `v` (de 0 a 1) indica cuánto se fía la cámara de ese punto.
- La imagen va en espejo: la mano izquierda del jugador sale a la izquierda de la pantalla.

| Constante | Punto | Uso típico |
| --- | --- | --- |
| `NOSE` (0) | Nariz | Altura de la cabeza, agacharse |
| `LSH`, `RSH` (11, 12) | Hombros | Centro del cuerpo, tamaño del jugador |
| `LEL`, `REL` (13, 14) | Codos | Brazos doblados |
| `LWR`, `RWR` (15, 16) | Muñecas (manos) | Tocar cosas, botones |
| `LHIP`, `RHIP` (23, 24) | Caderas | Inclinarse (si se ven) |
| `LKN`, `RKN` (25, 26) | Rodillas | Correr en el sitio (si se ven) |
| `LANK`, `RANK` (27, 28) | Tobillos | Saltar (si se ven) |

Ayudas:

- `vis(i)`: el punto `i` se ve con confianza.
- `handVis(i)`: lo mismo con una exigencia mayor, que descarta manos escondidas.
- `handsList()`: las manos visibles, como lista de puntos.
- `rawBody`: los puntos sin el ajuste de alcance. Casi nunca hace falta.
- Si la cámara pierde a la jugadora menos de 0,4 s (`TOLERANCIA_PERDIDA_MS`), `body` mantiene la última postura en vez de pasar a `null`.
- Todos los puntos llegan ya suavizados contra temblores (filtro «One Euro» en `core/motor.js`, con nivel elegible en Ajustes).

**Medida útil:** el ancho de hombros, `Math.abs(body[RSH].x - body[LSH].x)`, sirve como «regla» para que los umbrales se adapten al tamaño de cada persona. No hay que usar números fijos de pantalla para detectar posturas.

## 3. Acciones (movimientos)

Los movimientos los detecta `core/acciones.js` y significan lo mismo en todos los juegos. Se ajustan a cada jugadora: se miden en «anchos de hombros» desde su postura de pie, que se toma en la pantalla «Colócate». Un juego solo tiene que leer `ACC`, que se actualiza en cada fotograma.

| Acción | Cómo se lee en el código | Cómo se detecta |
| --- | --- | --- |
| Agacharse | `ACC.agachado`, `ACC.evento("agacharse")` | La cabeza baja 0,7 anchos de hombros respecto a estar de pie |
| Saltar | `ACC.enElAire`, `ACC.evento("salto")` | Los hombros suben 0,3 anchos de hombros respecto a estar de pie |
| Inclinarse | `ACC.inclinacion` (-1, 0, 1) | La cabeza se aparta 0,45 anchos de hombros del centro de los hombros |
| Moverse de lado | `ACC.carril` (0, 1, 2) | Tercio de la pantalla donde están los hombros (Esquiva usa además la posición exacta con margen) |
| Brazos arriba | `ACC.brazosArriba` | Las dos manos por encima de la nariz |
| Correr en el sitio | `ACC.evento("paso")`, `ACC.pasos`, `ACC.ritmo` | Rodillas que suben por turnos; si no se ven, manos que suben y bajan por turnos |
| Tocar con la mano | `handsList()` | La mano entra en el radio de un objeto (cada juego decide el radio) |
| Posturas | `POSES` en `juegos/estatuas.js` | Brazos arriba, en cruz, una mano arriba o manos abajo |

- `ACC.evento(...)` vale `true` solo en el fotograma en que empieza el movimiento. Sirve para sumar puntos una sola vez.
- Los umbrales están juntos en `UMBRAL`, al principio de `core/acciones.js`. Si una acción cuesta demasiado o salta sola, se ajusta ahí y cambia en todos los juegos.
- Agacharse y saltar llevan **histéresis** (para dejar de estar agachada hay que subir más de lo que bastó para agacharse) y **confirmación**: el gesto tiene que verse en `UMBRAL.fotogramas` fotogramas seguidos. Así un temblor no cuenta como salto.
- El detector de movimientos (`ACC`) usa los puntos **sin suavizar** (`crudo`): el suavizado frena los gestos rápidos como correr o bracear. El suavizado solo se usa para dibujar a Muvi y para el cursor.
- Si se crea una acción nueva, va en `core/acciones.js` y en esta tabla, no dentro de un juego.

## 4. Funciones del motor

**Escenas y partidas**

- `withCountdown(nombre, comoSeJuega, run, fondo)`: muestra la cuenta atrás y luego llama a `run(t0)`, que devuelve `{ draw(now) }`.
- `resultScreen(nombre, puntos, funcionDelJuego)`: pantalla final con Otra vez y Menú. Guarda el récord.
- `scene = ...`: cambia de pantalla. La pausa la añade el motor (`play`).
- `JUEGOS.push({ label, sub, color, make })`: hace que el juego aparezca en el menú.

**Dibujo** (posiciones y tamaños en fracciones de pantalla, de 0 a 1)

- `drawBg(tipo, now)`: fondo ilustrado. Tipos: `"menu"`, `"stars"`, `"dodge"`, `"poses"`, `"rocket"` o `"tropical"`.
- `drawSkeleton(colorResaltado, opacidad)`: dibuja a Muvi copiando al jugador.
- `text(texto, x, y, tamaño, color, alineación)`: texto con sombra que siempre cabe en pantalla.
- `hud(puntos, segundosRestantes, extra)`: marcador arriba.
- `holdButtons(botones, now)` y `BTN(x, y, texto, alElegir, color, ancho, alto)`: botones que se pulsan con la mano.
- `ctx`, `W`, `H`: el lienzo y su tamaño en píxeles, para dibujar cosas propias.

**Utilidades:** `rand(a, b)`, `clamp(v, a, b)`, `ROUND_S`.

## 5. Crear un juego nuevo, paso a paso

1. Copia `juegos/_plantilla.js` con un nombre nuevo, por ejemplo `juegos/globos.js`.
2. Cambia el nombre de la función y los textos.
3. Añade en `index.html` la línea `<script src="juegos/globos.js"></script>`, antes de `core/inicio.js`.
4. Pruébalo en el ordenador con «Modo prueba»: el ratón apunta con la mano derecha y desplaza el cuerpo lateralmente, A/D levantan un brazo, S pone los brazos en cruz, C agacha, J salta y pulsar espacio varias veces es correr.
5. Pruébalo en el móvil con la cámara, a 1,5 m, con alguien de otra altura.
6. Si has creado una acción nueva, apúntala en la tabla de la sección 3.

## 6. Jugadoras y calibración

Al empezar (y con «Cambiar jugadora») primero se mide a quien está delante, y después dice quién es en «¿Quién juega?» (`core/perfiles.js`, `empezarSesion()`). La medida nueva se guarda en esa jugadora. Cada perfil guarda su color de Muvi, sus récords y su última calibración. La pantalla «Colócate» mide la postura de pie y el alcance de los brazos (`CAL`). Desde entonces `body` está ajustado para que con los brazos estirados se llegue a los bordes de la pantalla. Un juego no tiene que hacer nada: basta con usar `body` y `handsList()`.

## Ventanita de encuadre

En la esquina de abajo a la derecha aparece, si las ayudas están activadas, una ventanita con la silueta de la jugadora tal cual la ve la cámara (`core/encuadre.js`). El borde va en verde si está bien colocada y en amarillo si no. Si el problema dura más de 1,5 s, sale un consejo al lado («Da un paso hacia atrás», «Acércate un poco»…). Durante un juego la ventanita es más pequeña, va abajo a la **izquierda** y solo enseña las partes del cuerpo que ese juego usa: ponlas en `puntos` al añadirlo a `JUEGOS` (`cabeza`, `hombros`, `brazos`, `manos`, `piernas`, `tronco`). Si una pantalla no la quiere, añade `sinEncuadre: true` al objeto que devuelve (la calibración lo hace porque ya da sus propios consejos). No pongas botones ni objetos importantes en esas esquinas.

## Instrucción de arriba

Cada juego dice arriba en el centro, con pocas palabras, qué movimiento toca **ahora**: `instruccion("¡Agáchate!", color)` en cada fotograma. Que sea corta (2-4 palabras), con verbo y en el momento justo (por ejemplo, cuando el obstáculo ya se acerca).

## Sombra de ejemplo en la cuenta atrás

Durante el 3-2-1, un Muvi blanco y transparente hace el movimiento del juego con una sola palabra encima (`core/demo.js`), para que las niñas lo entiendan sin leer. Al añadir el juego a `JUEGOS` pon `demo:` con uno de los de `DEMOS` (`manos`, `agacharse`, `posturas`, `correr`) o crea uno nuevo allí: una lista de pasos `{ palabra, pose(f) }`.

## Cuando no te ve bien

Si la postura no es creíble (cabeza por debajo de los hombros, hombros cruzados, tamaño imposible...) o los puntos salen de la imagen, se trata como si no te viera (`posturaFiable()` en `core/motor.js`): `body` pasa a `null` y Muvi desaparece. Si en un juego no te ve más de 1,5 s, el juego se pausa solo. Los juegos deben comprobar `body` antes de usarlo y no castigar a la jugadora cuando es `null`.

## Reloj y entrada de partida

Usa el `now` que recibe el juego. El reloj se congela al pausar o perder la pose. Si la cámara deja de enviar imágenes, la postura también caduca. `poseValida` permite mantener la interacción entre detecciones. `poseNueva` indica una medición distinta, imprescindible para confirmar un acierto. Los eventos de `ACC` ya se borran entre mediciones. Puedes devolver `interrumpir()` junto a `draw(now)` para soltar una postura o exigir volver al centro tras una pausa o pérdida de señal.

En Modo prueba, las flechas izquierda y derecha simulan la inclinación sin desplazar los hombros. Comprueba los gestos con `node pruebas/acciones.test.js` y la pausa, el vídeo congelado y la recuperación con `node pruebas/partida.test.js`.

## Fichas y portada

El menú agrupa automáticamente cuatro fichas por página según el orden de los scripts de juegos. «Más juegos» avanza y «Volver» regresa a la primera. Al salir de la partida se conserva la página elegida. Para la ficha usa `icono` (nombre de una ilustración en `core/arte.js`) y un verbo breve en `sub`. Los dibujos de `figura(tipo, x, y, radio, giro)` usan píxeles y radianes. La portada usa SVG propios y [Fredoka](https://github.com/hafontia/Fredoka-One) local con [licencia OFL](../arte/Fredoka-OFL.txt).

## Reglas que se pueden probar por separado

[Aros](../juegos/aros.js) y [Eco](../juegos/eco.js) usan `ronda`. El adaptador conserva la cuenta atrás, el marcador, el reloj de `play` y la pantalla de resultado. Puedes seguir usando `withCountdown` si necesitas dibujarlos de otra manera.

- `crear()` devuelve el estado inicial con `puntos`. Acepta una función de azar opcional para reproducir una partida en pruebas.
- `entrada()` lee solo los gestos o manos que necesita el juego.
- `actualizar(estado, {ms, nueva, valida, ...entrada})` cambia el estado y puede devolver el nombre de un sonido. Al interrumpir la partida recibe solo `{valida:false}`. En ese caso anula el gesto pendiente y vuelve sin tocar los puntos.
- `dibujar(estado, ms, entrada)` pinta la escena. El adaptador ya ha puesto el fondo. Al terminar el tiempo ya no se evalúan aciertos.

Ejecuta `node pruebas/juegos.test.js` para comprobar los dos juegos con señales artificiales.

## Cortes de Frutazo

En [Frutazo](../juegos/frutazo.js) cada muñeca conserva su propio rastro de 160 ms. Un barrido se compara con el desplazamiento de la fruta en el mismo intervalo entre las dos últimas detecciones. Así se puede cortar una fruta entera de un lado al otro incluso con pocas imágenes de cámara. Una muñeca oculta pierde su rastro y una interrupción borra ambos. El modo de prueba solo usa la mano del ratón, porque el movimiento del ratón también arrastra el cuerpo simulado.

La demostración admite un dibujo opcional `dibujar(f, cx)` sobre Muvi, sincronizado con `pose(f)`. Frutazo lo usa para partir la sandía cuando la mano cruza el centro. Prueba los gestos y la puntuación con `node pruebas/frutazo.test.js`.

## Controles táctiles, ayudas y música

- Usa `BTN` y `holdButtons` en los menús. El mismo rectángulo sirve para dibujar, tocar y elegir con la mano. Se amplía al cambiar el tamaño de pantalla si el área visible mide hasta 940 píxeles CSS de ancho o 500 de alto. El toque es inmediato. Con la mano se puede elegir en 1,1, 1,8 o 3 segundos.
- Añade una indicación a `AYUDA_TACTIL` en [tacto.js](../core/tacto.js) y, si el juego requiere algo más que apuntar, adapta `controlTactil`. En esta modalidad `handsList()` devuelve solo el contacto real. Los juegos que acumulan récords pasan por `resultScreen`, que separa ambas modalidades.
- Usa `instruccion(texto, color)` para pistas opcionales. Si un mensaje es parte de las reglas, como el cambio de turno en Eco, pasa `true` como tercer argumento. Mantén visibles los objetivos, los controles y los avisos de pérdida de cámara al desactivar las ayudas.
- En [motor.js](../core/motor.js), las muñecas necesitan una visibilidad superior a 0,65. Un salto brusco requiere confirmación. Una muestra rechazada pierde su validez para los gestos antes del filtro One Euro. [avatar.js](../core/avatar.js) limita las proporciones al dibujar, sin alterar las colisiones. Prueba los casos sintéticos con `node pruebas/seguimiento.test.js`.
- El acompañamiento a 136 pulsos por minuto y los efectos comparten Web Audio y tienen controles independientes. [sonido.js](../core/sonido.js) atenúa el fondo durante Eco y lo silencia en pausa o al ocultar la página. Los juegos siguen usando `sonido(nombre)` para sus efectos.
