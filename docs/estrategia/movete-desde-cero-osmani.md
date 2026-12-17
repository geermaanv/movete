# movete desde cero, con el método del artículo

Estado: borrador del 2026-12-17. Nada de esto está construido ni se compiló. Es un ejercicio de rediseño para validar si lo hecho está bien. Base: `docs/investigacion/notas/osmani_ambicion_cuello_de_botella.md`. Las propuestas son mías; las decisiones son del dueño. Hoy el dueño es el único usuario (además de owner y diseñador).

## 1. Hallazgo principal

El objetivo declarado es "estar contento con tu día" y el incentivo es "ver todo verde". Hoy la app mide lo segundo (casillas verdes) y no mide lo primero. Nunca se registró cómo terminó el día. Sin eso no hay forma de saber si la app cumple su objetivo, que es el problema que el artículo llama falta de especificación de qué es "bueno": no hay contra qué chequear.

Segundo hallazgo: se construyó mucho (tablero, dato del día, hitos con fuentes, editor de texto, Lab, Progreso, Semana, detalle con métricas) sin datos de uso. Es inventario según el artículo: trabajo hecho que no se sabe si sirve. Y las pantallas nunca se vieron en pantalla; solo la lógica tiene pruebas.

## 2. En qué escalón estamos (honesto)

Con el cuadro del artículo (2x herramientas, 5x proceso, 10x verificación, 100x decisiones): el desarrollo con agente fue 2x a 5x. Se hicieron más cosas, más rápido, del mismo tipo. Lo que falta para 10x es verificación: especificación de "bueno", pantallas vistas, medición del resultado y uso real. Según el artículo, sin eso más producción es más basura. Regla suya: sumar ceros solo tan rápido como los chequeos.

## 3. La pregunta de partida

"Si construir costara una décima parte, ¿qué haríamos?" y "si empezáramos hoy con las herramientas actuales, ¿haríamos este plan?". Para un solo usuario, la respuesta que sale es otra: no más funciones, sino un instrumento para averiguar qué te deja contento.

## 4. Cómo debería ser el pedido (formato del artículo)

El artículo pide: objetivo grande, límites, definición clara de "hecho", forma de verificar, sin dictar los pasos. Borrador del pedido de movete:

**Objetivo.** Que el dueño termine más días contento y entienda qué lo causa, sin culpa ni obligación.

**Definición de hecho (a confirmar, son propuestas).**
1. Un toque opcional al cierre del día registra cómo terminó (por ejemplo 3 caritas). Sin él no hay resultado que medir.
2. En 4 semanas se puede responder con datos propios: ¿los días con más verdes terminan mejor?
3. El tablero se completa en menos de 1 minuto por vez, y abrir la app no exige leer nada.

**Límites.** Todo local en el teléfono. Sin lenguaje de obligación ("pendiente", "te falta"), sin mensajes de reentrada, sin culpa. Ejercicios sin equipamiento ni peso, con ropa de calle. Datos con fuente verificada.

**Chequeos que hay que construir primero.**
- Ver las pantallas corriendo (captura automática) antes de dar algo por hecho.
- Pruebas de lógica en verde en cada versión (ya existen).
- Un análisis de tu log (días en verde, hora de uso, resultado del día) cada 2 semanas.

**Experimentos con fecha de muerte.** Ver `plan-articulo-aplicado.md` §3. Todo lo nuevo entra como experimental y se mata por defecto si no cumple.

**Lo que no se construye.** Ver §6.

## 5. Tres rediseños posibles

| | Qué es | Escalón | A favor | En contra |
|---|---|---|---|---|
| A. Afinar lo actual | Mantener el tablero y capas, corregir lo que falle | 2x | Casi no cuesta; respeta todo lo decidido | Sigue sin medir el resultado; más inventario |
| B. Núcleo mínimo + cierre del día (recomendada) | Tablero, un toque de cierre del día, y el Lab como motor de experimentos con umbrales y fechas de muerte | 10x | Cierra el hueco de medición; usa lo ya construido (Lab, log); poco para construir | Hay que decidir qué capas se esconden |
| C. Instrumento de autoconocimiento | La app responde "qué hábitos se asocian con mis días buenos": cruza casillas, hora, sueño y cierre del día | 100x (otras preguntas) | Responde la pregunta de fondo y es único en el mercado de rastreadores | Con un usuario y semanas de datos las asociaciones son ruidosas; no es causalidad |

Recomendación: B ahora, y C como lo que B habilita si después de 4 semanas hay datos suficientes. Con n=1 todo es "cómo me sienta", no prueba.

## 6. Qué no construir y qué cuestionar (el producto es lo que se elige no hacer)

Veredicto provisional sobre lo existente. No hay datos de uso, así que "cuestionar" significa "no sumar más y mirar el log antes de decidir":

| Parte | Estado | Razón |
|---|---|---|
| Tablero con contador y casillas | Mantener | Es el núcleo que pediste |
| Cierre del día (toque opcional) | Falta, construir primero | Es el resultado que se quiere medir |
| Lab (experimentos y log) | Mantener y usar | Es el motor de B |
| Dato del día y hitos con fuentes | Cuestionar | Se agotan en semanas; efecto sobre uso sin medir (X2) |
| `% del año` y `veces` en la casilla | Cuestionar | Lo elegiste vos; se mantiene y se mira si lo usás |
| Editor de texto | Cuestionar | Útil para vos; para otros es programar. No sumar |
| Progreso y Semana | Cuestionar | Ver en el log si los abrís |
| "Ahora: 2 minutos" | Experimento X3 | Prototipo en el canvas antes |
| Más contenido, más ejercicios, social, cuentas | No construir | Sin evidencia de necesidad |

## 7. Qué cambia respecto del plan anterior

- Antes: crecer hacia otros usuarios (planes, onboarding, Play). Ahora: un solo usuario, validar que el instrumento funciona para él.
- Antes: sumar motivación. Ahora: primero medir si el día termina mejor; recién después decidir qué motivación sobrevive.
- Orden: chequeos primero (ver pantallas, log, cierre del día), después construir.

## 8. Orden propuesto (sin compilar nada hasta que lo apruebes)

1. Prototipo en el canvas del cierre del día y de cómo se vería el cruce "verdes vs. cierre".
2. Ver la app corriendo: probar el soporte web para sacar capturas (ver `IMPOSSIBLE.md`).
3. Definir con vos los umbrales de la definición de hecho (§4).
4. Recién entonces, una versión con el cierre del día y los experimentos marcados como experimentales.

## 9. Decisiones que necesito del dueño

1. ¿Aceptás el hueco principal: el objetivo (estar contento) no se mide hoy? ¿Querés el toque de cierre del día?
2. ¿Opción A, B o C?
3. Definición de hecho (§4): ¿correcta, o qué cambiás? ¿Cuántas semanas hasta decidir?
4. ¿Qué de la tabla de §6 querés esconder desde ya y qué esperar a ver el log?

## 10. Modelo 2+3: nombres decididos (2026-12-17)

- **Focos**: los 2 hábitos grandes (límite duro de 2). Antes "Anclas"; se descartó porque "ancla" ya se usa en la app para "Lo hago después de…".
- **Extras**: los 2 o 3 hábitos chicos de 1 a 5 min.
- Estados propuestos por el dueño: Rojo (no se cumplió el mínimo), Amarillo (2 extras), Verde (2 focos, o 1 foco y 3 extras), Completo (2 focos y 2 o 3 extras). Prueba con el historial: `docs/investigacion/notas/analisis_historial_loop.md`.
- Pendiente de definir: qué focos y extras, la regla para 1 foco con pocos extras, y cómo cuenta la versión chica de un foco.

## 11. Puntaje del día: decisiones del dueño (2026-12-17)

- Puntos 2:1: Foco = 2 puntos (máximo 2 focos), Extra = 1 punto (máximo 3 extras), máximo 7. Es un método imperfecto: los pesos son un parámetro que se ajusta cuando haya cierre del día.
- Nivel más alto: Celeste (cielo o paraíso). Verde ya es un buen día.
- El estado del día se muestra con estrellas en lugar de colores (también por accesibilidad).
- A partir de 3 estrellas es un buen día (interpretación mía de "a partir de verde es bueno o 3 estrellas"; a confirmar).
- Propuesta de equivalencia, a confirmar: 0 estrellas = 0 a 1 puntos; 1 = 2 puntos; 2 = 3 a 4; 3 = 5 a 6 (buen día); 4 = 7 (día pleno, antes Celeste). Siempre se muestra también el puntaje, por ejemplo 5/7.
- Pruebas con el historial en `docs/investigacion/notas/analisis_historial_loop.md`.

## 12. Estrellas y ciclo de vida de los hábitos (2026-12-17)

Decisiones del dueño: 3 estrellas es un buen día, 4 es excelente, 0 estrellas es el día sin tracción.

Pregunta del dueño: cómo se define qué es foco y qué no, si los hábitos se incorporan con el tiempo (No Azúcar fue hábito en 2025 y en 2026 ya no está; pasará con Sin Pan). Propuesta mía, a confirmar:

**Roles (los elige el dueño, no se calculan):**
- Foco: "si lo hago, el día valió". Va al pool de focos; cada mañana se eligen 2 (opción B, con sugerencia de la app).
- Extra: "suma y sostiene", de 1 a 5 min.
- Un foco del pool que no fue elegido ese día y se hace cuenta como extra (a confirmar).
- Tope de hábitos activos: 4 candidatos a foco y 4 extras (a confirmar). Los demás esperan.

**Ciclo de vida (decisión del dueño, 2026-12-17: sin "En prueba", sin complicaciones):** un hábito está Activo (foco o extra) y puede pasar a Incorporado o a Abandonado. Los dos son archivados, con el motivo y la fecha guardados. Todo reversible.

**Cómo ayuda la app:** si se hizo al menos el 95% de los días en las últimas 8 semanas, pregunta "¿ya lo incorporaste?" (Sí, Todavía no). La decisión es siempre del dueño y también puede archivar a mano, eligiendo Incorporado o Abandonado. El 95% sale de 2 casos (No Azúcar 100%, Ayuno 98%); es borrador. Pregunta opcional a decidir: con 0 hechos en 4 semanas, "¿lo soltás?" (por ejemplo, Meditation y Tai Chi no tienen registros desde el 20-oct).

Cuando un hábito sale, se libera un lugar y la app pregunta qué entra.

Nota: los hábitos nuevos empiezan altos y caen en 2 a 3 semanas (`docs/investigacion/notas/analisis_historial_loop.md`); sin período de prueba, esa caída cuenta en las estrellas.

## 13. Focos definidos por mes (2026-12-17)

Decisión del dueño: los focos se definen una vez por mes, no cada mañana. Focos del mes: Sentadillas, Bici Fija, Daily Steps y Comer Despacio. Se aceptó el tope de 4 candidatos a foco y 4 extras, y que la app pueda preguntar "¿lo soltás?" a las 4 semanas sin hechos (pendiente de confirmar esto último).

Cómo funciona (propuesta mía, a confirmar):
- El mes tiene un conjunto de focos (hoy 4). No se elige nada cada mañana.
- Cada día cuenta lo que se haga, con tope de 2 focos (4 puntos) y 3 extras (3 puntos). Si se hacen 3 o 4 focos, siguen siendo 2 focos para las estrellas.
- El día 1 de cada mes la app pregunta "¿seguís con los mismos focos?" con un toque. Es también la revisión de hábitos: ahí pueden pasar a Incorporado o Abandonado.
- Cambiar los focos a mitad de mes se permite; las estrellas de los días pasados no se recalculan (cada día guarda la definición que tenía).
- La sugerencia de qué foco hacer hoy (por día de la semana, cuál hiciste menos) pasa a ser una pista opcional, no una elección obligatoria.
- Extras: Daily Reading, No Bread, Malasana y White Noise (propuesta mía; falta que el dueño confirme cuáles).

## 14. Focos y extras confirmados, y la pregunta "¿lo soltás?" (2026-12-17)

- Focos del mes: Sentadillas, Bici Fija, Daily Steps y Malasana (Comer Despacio queda fuera de los focos).
- Yoga Flow sigue. Extras: máximo 4. Candidatos: Daily Reading, No Bread, Yoga Flow, White Noise y Comer Despacio (son 5: falta que el dueño elija cuál no entra).
- Pregunta "¿lo soltás?" aceptada para hábitos con 4 semanas sin hechos. El dueño la quiere porque agrega presión útil. Se lleva la cuenta de cuántas veces se responde: cada respuesta se guarda con fecha, hábito y respuesta (Sí, lo suelto; Todavía no). La revisión mensual muestra el total.
- Prueba con el historial (30 días, tope 2 focos y 3 extras): con extras Reading, Bread, Yoga Flow, White Noise: 4★ 10%, 3★ 46%, buen día 56%. Con Comer Despacio en lugar de White Noise: 4★ 6%, buen día 53%.

## 15. Topes de hábitos activos cambiados (2026-12-17)

Decisión del dueño: hasta 4 focos y 6 extras activos (antes 4 y 4). Hoy hay 5 extras candidatos (Daily Reading, No Bread, Yoga Flow, White Noise, Comer Despacio), así que entran todos y queda un lugar libre. El tope diario del puntaje no cambia (2 focos y 3 extras, máximo 7 puntos); a confirmar si se quiere cambiar. Prueba con el historial: 4★ 13%, 3★ 43%, buen día 56%.

## 16. Sin cierre del día (2026-12-17)

Decisión del dueño: no se agrega el toque de cierre del día. Por diseño, un día bueno (3 estrellas o más) es un día en que se sintió bien. Esto reemplaza la recomendación de §1 y §5 de medir el ánimo. Ver `definicion-de-hecho.md` §5.
