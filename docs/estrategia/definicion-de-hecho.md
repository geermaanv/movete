# Definición de "hecho" de movete (versión 1, borrador)

Fecha: 2026-12-17. Reúne lo decidido por el dueño en las secciones 10 a 15 de `movete-desde-cero-osmani.md`. Lo marcado "propuesta" no está decidido. Nada de esto está construido.

## 1. Objetivo

Que el dueño tenga más días buenos, sin culpa ni obligación, y que se pueda comprobar con datos propios.

## 2. Día bueno (decidido)

- **Focos:** hasta 4 activos, definidos por mes. Hoy: Sentadillas, Bici Fija, Daily Steps, Malasana.
- **Extras:** hasta 6 activos, de 1 a 5 minutos. Hoy: Daily Reading, No Bread, Yoga Flow, White Noise, Comer Despacio (queda un lugar libre).
- **Puntos del día:** cada foco hecho vale 2 y cada extra 1. Cuentan como máximo 2 focos y 3 extras, así que el máximo es 7. Si se hacen más, no suman.
- **Estrellas:** 0 a 1 puntos = 0 estrellas (día sin tracción); 2 = 1; 3 a 4 = 2; 5 a 6 = 3 (**buen día**); 7 = 4 (**excelente**). Se muestra siempre también el puntaje, por ejemplo 5/7.
- Cada día guarda la definición de focos y extras que tenía; cambiar los focos no recalcula días pasados.

## 3. Ciclo de vida de un hábito (decidido)

Activo (foco o extra) → Incorporado o Abandonado (archivado, con fecha y motivo). Reversible. Revisión mensual el día 1 ("¿seguís con los mismos focos?"). Pregunta "¿lo soltás?" a las 4 semanas sin hechos, y se lleva la cuenta de las respuestas. Ayuda opcional: con 95% o más en 8 semanas, "¿ya lo incorporaste?" (el 95% es borrador).

## 4. Criterio de éxito (propuesta, a confirmar)

- Línea de base en 30 días de tu historial (16-nov al 15-dic): 56% de los días con 3 estrellas o más, unos 4 de cada 7.
- Meta propuesta: llegar a 5 días buenos por semana (71%) en 8 semanas, sin subir los topes. Es un número mío; el dueño lo decide.
- Excelente (4 estrellas): sin meta; es el premio ocasional (hoy 13%).

## 5. Lo que todavía no está validado

- **Que 3 estrellas sea un día en que te sentiste bien.** Hoy "bueno" es una definición por conducta. Para comprobarlo hace falta el cierre del día (un toque, opcional, tres caritas). Propuesta de prueba: 4 semanas de cierre y comparar el ánimo promedio en días de 3 o más estrellas contra los demás. Con un solo usuario es una pista, no una prueba.
- **Que los pesos (2 y 1) y los cortes sean los correctos.** Son parámetros; se ajustan con el cierre del día.
- Sin el cierre del día, "hecho" mide si cumpliste lo que te propusiste, no si estás contento.

## 5b. Experimentos (ver `plan-articulo-aplicado.md`)

Los umbrales de X2 y X3 se expresan ahora en estas unidades: días con 3 estrellas o más por semana. Siguen siendo borrador.

## 6. Pruebas de aceptación para cuando se construya (verificables sin ver la pantalla)

1. Puntaje: 2 focos y 3 extras da 7; 4 focos y 6 extras hechos siguen dando 7; 0 focos y 3 extras da 3; 1 foco y 0 extras da 2.
2. Estrellas: cada puntaje de 0 a 7 da la cantidad de estrellas de la sección 2.
3. Cambiar de foco un día no cambia el puntaje de los días anteriores.
4. Un hábito archivado guarda fecha y motivo, y no entra en el puntaje de días posteriores pero sí en los anteriores.
5. Cada respuesta a "¿lo soltás?" queda registrada y la revisión mensual muestra el total.
6. Con el historial real de Loop, la distribución de estrellas coincide con `herramientas/analisis/modelo_2mas3.py`.

## 7. Antes de construir

Prototipo en el canvas del tablero con estrellas y del cierre del día (preferencia del dueño). No se compila nada hasta que lo apruebe.
