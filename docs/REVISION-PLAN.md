# Muévete para 5–12 años · revisión del plan

**Mantendría el motor y cambiaría el primer criterio de éxito.** La prueba decisiva es que alguien que aún no lee pueda elegir un juego, entender el gesto, conseguir su primer acierto y pedir otra ronda. La precisión de la cámara es una parte de esa prueba. Otra es que el juego deje claro por qué se ha ganado o perdido un punto.

Base revisada en [48be466](https://github.com/zinc-lab/muevete/tree/48be466ca260f0244f8246ebf9e82303b2c5f378). La rama es un piloto para el salón. Las [cinco referencias de diseño](COMPETENCIA.md) proceden de sus autores. Las propuestas y criterios de prueba son propios.

## Qué conservar y qué cambiar

| Decisión del plan | Revisión y motivo |
| --- | --- |
| Seguir con Canvas, JavaScript y MediaPipe | De acuerdo. Ya hay calibración, perfiles locales, diagnóstico, pausa y ejemplos de gestos. Mantener el código y los dibujos propios. |
| Separar reglas y dibujo en el próximo juego | Aplicado a Aros y Eco con [ronda](../core/interfaz.js). Las reglas reciben milisegundos desde el inicio y las entradas que usan. Ninguna necesita deltas de física. Se puede inyectar el azar para repetir secuencias. |
| Dejar intactos los cuatro juegos | Separar los cambios por commits. Había problemas que ya afectaban a una partida. La pausa tapaba vidas y zancadas, Estatuas aceptaba muñecas de baja confianza y Esquiva podía quitar vidas sin ver a la persona. |
| Usar Semáforo como piloto | Mantener la mecánica y llamarla **Aros**. El cohete y el aro muestran el destino. Alternar izquierda y derecha no corresponde al significado habitual de un semáforo. Añadir también **Eco** para probar memoria y música, además de reflejos. |
| Cuatro fichas por página | El quinto botón anterior ocupaba del 81 al 107 % de la altura. Con la incorporación de Frutazo se pasa a dos páginas de hasta cuatro fichas. Comprobar el alcance de «Más juegos» y «Volver» en TV. |
| Carga diferida | Aplazar. Los cuatro scripts de partida originales sumaban 12 438 bytes sin comprimir. Medir carga en frío hasta menú y primera partida cuando se incorporen fondos o sonidos más pesados. |
| Worker de pose | Aplazar. [El motor](../core/motor.js) llama a la detección en la página. Medir primero el tiempo de detección, el tiempo entre dibujos y la edad de la pose. Comparar el mismo gesto con el móvil solo y al duplicar en TV. Si la detección bloquea, probar una imagen en vuelo y conservar el proveedor actual como respaldo. |

## Una colección que se pueda reconocer sin leer

Muvi presenta los juegos y enseña los movimientos. Las fichas combinan dibujo, nombre y verbo. La estrella y el cohete reaparecen dentro de sus partidas. El fondo se guarda por tamaño y las ilustraciones de la portada se sirven desde el propio proyecto. Se conserva el selector de cámara para quien prepara el salón.

| Juego | Cambio jugable en esta rama | Qué observar |
| --- | --- | --- |
| Frutazo · 45 s | Cortar sandías, naranjas y kiwis con un barrido. Las tandas pasan de una fruta a grupos de dos o tres. | ¿El ejemplo ayuda a distinguir entre tocar y cortar? ¿Se pueden combinar dos frutas con un gesto cómodo? |
| Estrellas | Primeros 7 segundos sin bombas, estrellas con cara y puntuación mínima de cero. | ¿Se aprende a tocar antes de tener que esquivar? |
| Esquiva | Flecha hacia el hueco, destino iluminado y flecha hacia abajo para la barra. | ¿Se apartan hacia el lado libre o siguen el bloque? |
| Estatuas | Muvi blanco demuestra cada pose. Un círculo marca el medio segundo que hay que mantenerla. | ¿Copian el brazo correcto sin que nadie lea la instrucción? |
| Cohete | Estela ligada al ritmo y una meta cada 200 metros, también con braceo. | ¿Entienden cómo llegar al planeta siguiente sin ver las piernas? |
| Aros · 36 s | Inclinarse hacia el aro, volver al centro y repetir. Un gesto sostenido da un solo punto. | ¿Inclinan el tronco o dan un paso? Si se desplazan, mejorar primero la demostración. |
| Eco · 45 s | Ver y escuchar de una a cuatro notas. Tocar las figuras en orden con cualquier mano. Al fallar vuelve la misma secuencia. | ¿Distinguen cuándo mirar y cuándo tocar? ¿Se entiende con el sonido apagado? |

## Qué probar antes de integrar

1. **Con dos alturas y a 1–1,5 m**, comprobar alcance de las siete fichas, ajuste de cámara, cambio de perfil, pausa, reinicio y salida sin tocar el móvil. Comparar con los 1,5–2 m que recomienda la portada. Anotar los límites reales antes de fijar una distancia.
2. **De 5 a 7 años**, empezar por Estatuas y Estrellas sin explicar las reglas. Observar si se llega al primer acierto en 10 segundos. Si hace falta ayuda, anotar en qué gesto y ofrecerla. Comparar Estatuas con la versión original, alternando el orden entre participantes.
3. **De 8 a 9 años**, alternar Aros y Eco. Comprobar si se vuelve al centro, si se suelta la tecla y si se entiende el reintento tras un fallo. Probar una ronda sin sonido.
4. **De 10 a 12 años**, proponer superar una marca en Cohete o repetir una secuencia larga de Eco. Dejar después la elección libre. Preguntar qué cambiarían y observar si eligen una segunda partida sin sugerírselo.
5. **En el Note 9 con TV durante 20 minutos**, comparar el comienzo y el final. Salir del encuadre, volver y comprobar que el reloj y los puntos esperan. Observar si una persona que está jugando ya ha terminado un gesto cuando Muvi empieza a hacerlo. Separar fallos de detección, retraso de pantalla y dudas sobre las reglas.

Registrar únicamente franja de edad, dispositivo, navegador, conexión a TV, distancia, juego, segundos hasta el primer acierto, ayuda, errores y repetición voluntaria. Sin nombres ni grabaciones. Son hipótesis para orientar una prueba familiar, sin resultados de menores todavía.

**Siguiente decisión.** Si los pequeños necesitan leer, probar una demostración que espere a que la imiten. Si los mayores entienden la regla y se aburren, probar secuencias combinadas o un modo de reto opcional. Aplazar multijugador, progresión diaria y 3D hasta saber qué quieren repetir.

## Comprobaciones reproducibles sin cámara

Desde la raíz, ejecutar `node pruebas/acciones.test.js`, `node pruebas/partida.test.js`, `node pruebas/juegos.test.js` y `node pruebas/frutazo.test.js`. Cubren gestos, pérdida y congelación de vídeo sintético, reloj, botones y reglas de los tres juegos añadidos.

En Chromium, abrir la portada y elegir **Modo prueba**. Centrar el ratón, mantener S y después A+D según la guía. Crear un perfil y apartar el cursor tras cada elección. Comprobar que una mano quieta no activa la pantalla siguiente. Jugar una ronda de cada ficha, usar la pausa, seguir, reiniciar, terminar, repetir y salir. En Aros usar las flechas y soltar entre señales. En Eco sacar el cursor de las tres figuras y tocar la que se ilumina cuando llegue el turno.

En esta rama se completó el recorrido con reloj y entradas simulados en Chromium y se comprobó la portada en tamaños desde 360 × 740 hasta 1920 × 1080. Quedan pendientes las pruebas de cámara, salón y diversión descritas arriba.
