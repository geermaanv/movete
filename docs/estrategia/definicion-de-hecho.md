# Definición de "hecho" de movete (versión 2, borrador)

Fecha: 2026-12-17. Reúne lo decidido por el dueño en `movete-desde-cero-osmani.md` (secciones 10 a 16) y en el prototipo del canvas (`docs/prototipos/v2.0-estrellas/`). Lo marcado "propuesta" no está decidido. Nada de esto está construido en la app; la lógica pura está en `src/logic/dia.ts` (sin conectar) y se prueba con `npx tsx pruebas/v20_dia.ts`.

Cambios respecto de la versión 1: el estado del día se muestra con **colores** (no estrellas), el título de Hoy es una frase, los focos y extras tienen **lugares fijos** (4 y 6) y un hábito nuevo entra solo en un lugar libre.

## 1. Objetivo

Ayudar al dueño a tener días buenos, día por día, sin culpa ni obligación. La unidad es el día: la app no maneja metas semanales ni mensuales por ahora.

## 2. Día bueno (decidido)

- **Focos:** hasta 4 activos. Hoy: Sentadillas, Bici Fija, Daily Steps, Malasana.
- **Extras:** hasta 6 activos, de 1 a 5 minutos. Hoy: Daily Reading, No Bread, Yoga Flow, White Noise, Comer Despacio (queda un lugar libre).
- **Puntos del día:** cada foco hecho vale 2 y cada extra 1. Cuentan como máximo 2 focos y 3 extras, así que el máximo es 7. Si se hacen más, no suman. Un hábito salteado no suma ni resta. El toque recorre sin marcar, hecho, no, salteado; "no" cuenta como no hecho.
- **Nivel del día y color:** 0 a 1 puntos = gris (sin tracción); 2 = rojo; 3 a 4 = amarillo; 5 a 6 = **verde (buen día)**; 7 = **celeste (excelente)**. Los colores son los del semáforo más el celeste. El nivel interno va de 0 a 4.
- **Frase:** el título de Hoy dice "Hoy" (sin marcar), "Hoy vamos N hábitos" (N = focos y extras hechos; "Hoy vamos 1 hábito" en singular; los datos no cuentan), "Hoy es un buen día" (verde) y "Hoy es un excelente día" (celeste). No hay carita ni contador de puntos en pantalla.
- Cada día guarda los roles que tenían los hábitos ese día; cambiar roles después no recalcula días pasados.

## 3. Ciclo de vida de un hábito (decidido)

Cuatro estados en un solo selector: **Foco, Extra, Incorporado, Abandonado**. Incorporado y abandonado archivan (con fecha). Reversible: un archivado se abre desde Hábitos y se pasa a Foco o Extra si hay lugar.

- **Topes fijos:** 4 focos y 6 extras. Para sumar uno hay que archivar otro; el lugar que queda libre aparece como una casilla "+".
- **Hábito nuevo:** se crea en un lugar libre (nombre y "Crear en este lugar"). No hay forma de superar los topes.
- **Revisión mensual** el día 1 ("¿seguís con los mismos focos?"); "Cambiar" abre la lista de hábitos.
- **"¿Lo soltás?"** a las 4 semanas sin hechos; se cuenta cada respuesta (total y por hábito) pero no se muestra en pantalla.
- **Ayuda opcional (propuesta):** con 95% o más en 8 semanas, "¿ya lo incorporaste?". El 95% es borrador (sale de dos casos: No Azúcar 100% y Ayuno 98%).

## 4. Criterio de éxito (decidido el 2026-12-17)

- **Meta de referencia: 55% de los días en verde o celeste** (unos 4 de cada 7, medidos en períodos de 4 semanas). Reemplaza la propuesta de 5 de 7 (71%), que al dueño le pareció mucho.
- **No es una funcionalidad de la app por ahora.** La app solo ayuda a tener un día bueno, día por día. La meta se mide fuera de la app (script de análisis) y más adelante podría ir al Lab.
- Línea de base: 57% (17 de 30 días) del 16-nov al 15-dic, con los focos y extras actuales. Por semana: 6/7, 5/7, 3/7 y 3/7 (de la más vieja a la más nueva): las dos últimas están por debajo del 55%. Muestra corta y con hábitos nuevos, que suelen empezar altos y caer en 2 o 3 semanas.
- Excelente (celeste): sin meta; es el premio ocasional (4 de 30 días, 13%).

## 5. Decisión de diseño: día bueno = día en que te sentiste bien

Decisión del dueño (2026-12-17): no hay cierre del día ni caritas que pregunten cómo estuvo. Se define por diseño que un día verde o celeste es un día bueno porque el dueño se sintió bien. La definición es simple y clara, y no se valida con un dato aparte.

Consecuencias que se aceptan:
- "Hecho" mide cumplir lo propuesto y por definición eso es un día bueno; la app no comprueba si coincide con cómo se sintió el dueño.
- Los pesos (2 y 1) y los cortes de color se ajustan por criterio del dueño, mirando cómo se siente cada nivel, no con un dato de ánimo.
- Si más adelante el dueño duda de la definición, el cierre del día queda como opción (`movete-desde-cero-osmani.md` §4).

## 5b. Cómo se celebra (decidido en el prototipo)

El fondo de Hoy toma el color del día, con una transición suave. Al marcar, el tilde "salta" y la casilla "respira" una vez. En buen día cae confeti una vez; en excelente cae más y dos veces. Se puede apagar con la opción "alegría" del prototipo. No hay texto de aliento aparte de la frase.

## 5c. Estadísticas (decidido en el prototipo)

Debajo del calendario de Hoy hay dos tarjetas de cuatro números cada una: las del mes que se está mirando y las del año. Cada tarjeta muestra veces, valor general (promedio del % de los 9 hábitos), días verdes o celestes y el hábito más constante. Las etiquetas nombran el período; no hay título. Al cambiar de mes con las flechas cambian las del mes. En cada hábito, la casilla muestra "cantidad / % del año - veces".

## 5d. Experimentos (ver `plan-articulo-aplicado.md`)

Los experimentos se hacen en el Lab, que es una herramienta aparte y no forma parte de la funcionalidad principal. Sus umbrales se expresan en días verdes o celestes por semana y siguen siendo borrador.

## 6. Pruebas de aceptación (ya escritas para la lógica: `pruebas/v20_dia.ts`)

1. Puntaje: 2 focos y 3 extras da 7; 4 focos y 6 extras hechos siguen dando 7; 0 focos y 3 extras da 3; 1 foco y 0 extras da 2.
2. Nivel: cada puntaje de 0 a 7 da el nivel de la sección 2.
3. Cambiar roles no cambia el puntaje de los días anteriores (el día se calcula con su foto de roles).
4. Un hábito archivado guarda fecha y motivo, y no entra en el puntaje de días posteriores pero sí en los anteriores.
5. Cada respuesta a "¿lo soltás?" queda registrada.
6. Con el historial real de Loop, la distribución coincide con `herramientas/analisis/modelo_2mas3.py` (2 días grises, 11 amarillos, 13 verdes y 4 celestes en los últimos 30).
7. Topes: con 4 focos no se pasa un extra a foco; con 6 extras no se crea otro; un archivado vuelve solo si hay lugar.

Pendientes de prueba (necesitan la app): marcar con cantidad, corregir un día anterior, notificaciones y el reemplazo de las pantallas actuales.

## 7. Antes de construir

El prototipo del canvas (versión del 2026-12-17) está recorrido solo con pruebas de lógica, no visualmente. No se compila nada hasta que el dueño lo apruebe. El pedido de la 2.0 está en `pedido-2.0.md`.

## 8. Congelado (propuesta del dueño, 2026-12-17, a confirmar)

Se congela el contenido de datos: dato del día, hitos, próximos hitos, tips de "Para sostenerlo" y tarjetas de fuentes. Congelar significa que no se muestran en la versión 2.0 y no se construye nada nuevo sobre ellos. No se borra: el código (`src/data/motivacion.ts`, `src/logic/motivacion.ts`) y la investigación con fuentes quedan en el repo. Se mantienen las métricas propias de cada hábito en el detalle (registro de 30 días y estadísticas).

También quedan congelados "Lo hago después de…" y el mínimo del ejercicio en el detalle (no se muestran).

Revisión: 4 semanas después de instalar la 2.0. Se reactiva si el dueño lo extraña o si los días buenos se estancan. Mientras tanto, el incentivo es el color del día. El experimento X2 (dato libre vs por meta) queda postergado.
