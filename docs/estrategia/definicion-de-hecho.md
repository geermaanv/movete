# Definición de "hecho" de movete (versión 1, borrador)

Fecha: 2026-12-17. Reúne lo decidido por el dueño en las secciones 10 a 15 de `movete-desde-cero-osmani.md`. Lo marcado "propuesta" no está decidido. Nada de esto está construido.

## 1. Objetivo

Ayudar al dueño a tener días buenos, día por día, sin culpa ni obligación. La unidad es el día: la app no maneja metas semanales ni mensuales por ahora.

## 2. Día bueno (decidido)

- **Focos:** hasta 4 activos, definidos por mes. Hoy: Sentadillas, Bici Fija, Daily Steps, Malasana.
- **Extras:** hasta 6 activos, de 1 a 5 minutos. Hoy: Daily Reading, No Bread, Yoga Flow, White Noise, Comer Despacio (queda un lugar libre).
- **Puntos del día:** cada foco hecho vale 2 y cada extra 1. Cuentan como máximo 2 focos y 3 extras, así que el máximo es 7. Si se hacen más, no suman.
- **Estrellas:** 0 a 1 puntos = 0 estrellas (día sin tracción); 2 = 1; 3 a 4 = 2; 5 a 6 = 3 (**buen día**); 7 = 4 (**excelente**). Se muestra siempre también el puntaje, por ejemplo 5/7.
- Cada día guarda la definición de focos y extras que tenía; cambiar los focos no recalcula días pasados.

## 3. Ciclo de vida de un hábito (decidido)

Activo (foco o extra) → Incorporado o Abandonado (archivado, con fecha y motivo). Reversible. Revisión mensual el día 1 ("¿seguís con los mismos focos?"). Pregunta "¿lo soltás?" a las 4 semanas sin hechos, y se lleva la cuenta de las respuestas. Ayuda opcional: con 95% o más en 8 semanas, "¿ya lo incorporaste?" (el 95% es borrador).

## 4. Criterio de éxito (decidido el 2026-12-17)

- **Meta de referencia: 55% de los días con 3 estrellas o más** (unos 4 de cada 7, medidos en períodos de 4 semanas). Reemplaza la propuesta de 5 de 7 (71%), que al dueño le pareció mucho.
- **No es una funcionalidad de la app por ahora.** La app solo ayuda a tener un día bueno, día por día. La meta se mide fuera de la app (el script de análisis) y más adelante podría ir al Lab.
- Línea de base: 56% de los días en los 30 días del 16-nov al 15-dic. Por semana: 6/7, 5/7, 3/7 y 3/7 (de la más vieja a la más nueva): las dos últimas están por debajo del 55%. Muestra corta y con hábitos nuevos, que suelen empezar altos y caer en 2 o 3 semanas.
- Excelente (4 estrellas): sin meta; es el premio ocasional (hoy 13%).

## 5. Decisión de diseño: día bueno = día en que te sentiste bien

Decisión del dueño (2026-12-17): no hay cierre del día ni caritas. Se define por diseño que un día de 3 estrellas o más es un día bueno porque el dueño se sintió bien. La definición es simple y clara, y no se valida con un dato aparte.

Consecuencias que se aceptan:
- "Hecho" mide cumplir lo propuesto y por definición eso es un día bueno; la app no comprueba si coincide con cómo se sintió el dueño.
- Los pesos (2 y 1) y los cortes de las estrellas se ajustan por criterio del dueño, mirando cómo se siente cada nivel, no con un dato de ánimo.
- Si más adelante el dueño duda de la definición, el cierre del día queda como opción (`movete-desde-cero-osmani.md` §4).

## 5b. Experimentos (ver `plan-articulo-aplicado.md`)

Los experimentos se hacen en el Lab, que es una herramienta aparte y no forma parte de la funcionalidad principal. Sus umbrales se expresan en días con 3 estrellas o más por semana y siguen siendo borrador.

## 6. Pruebas de aceptación para cuando se construya (verificables sin ver la pantalla)

1. Puntaje: 2 focos y 3 extras da 7; 4 focos y 6 extras hechos siguen dando 7; 0 focos y 3 extras da 3; 1 foco y 0 extras da 2.
2. Estrellas: cada puntaje de 0 a 7 da la cantidad de estrellas de la sección 2.
3. Cambiar de foco un día no cambia el puntaje de los días anteriores.
4. Un hábito archivado guarda fecha y motivo, y no entra en el puntaje de días posteriores pero sí en los anteriores.
5. Cada respuesta a "¿lo soltás?" queda registrada y la revisión mensual muestra el total.
6. Con el historial real de Loop, la distribución de estrellas coincide con `herramientas/analisis/modelo_2mas3.py`.

## 7. Antes de construir

Prototipo en el canvas del tablero con estrellas (preferencia del dueño). No se compila nada hasta que lo apruebe.

## 8. Congelado (propuesta del dueño, 2026-12-17, a confirmar)

Se congela el contenido de datos: dato del día, hitos, próximos hitos, tips de "Para sostenerlo" y tarjetas de fuentes. Congelar significa que no se muestran en la versión 2.0 y no se construye nada nuevo sobre ellos. No se borra: el código (`src/data/motivacion.ts`, `src/logic/motivacion.ts`) y la investigación con fuentes quedan en el repo. Se mantienen las métricas propias de cada hábito en el detalle.

Revisión: 4 semanas después de instalar la 2.0. Se reactiva si el dueño lo extraña o si los días buenos se estancan. Mientras tanto, el incentivo es ver las estrellas. El experimento X2 (dato libre vs por meta) queda postergado.
