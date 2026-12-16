# Desafíos a la estrategia de movete

Revisión crítica de `movete-como-startup.md` y de las decisiones de la app, escrita por quien propuso la estrategia. Para retomar: contestar cada punto con evidencia o con una prueba, y registrar qué se descartó.

## 1. Desafíos a la ambición

1. **"La mejor app de hábitos" no es un segmento.** Hay muchas apps de hábitos [verificar cuántas y cuáles tienen más usuarios]. Es improbable ganar por funciones. Si hay una oportunidad, es una promesa estrecha (movimiento seguro, sin culpa), no ser mejor en general.
2. **"La mejor" ¿según qué medida?** Sin medida, cualquier cambio parece una mejora. Hay que elegir una: retención a 4 semanas, días activos por semana, resultado percibido, o satisfacción de un grupo concreto.
3. **Pasar de un usuario a un producto cambia las reglas.** Lo que se pidió fue para una persona. Lo que funciona para el usuario 0 puede ser un defecto para otros (editor de texto, importación de Loop, tono).

## 2. Desafíos a las hipótesis de producto

1. **n = 1.** Todo lo aprendido viene de una persona, que además es quien diseña. No hay evidencia de que alguien más la use.
2. **No hay datos de uso de las versiones nuevas.** La 1.4 y la 1.5 se instalaron hace horas. Antes de construir más, mirar el log del propio usuario (exportable desde Lab): ¿marca todos los días? ¿abre el detalle? ¿se desbloquea el dato del día? ¿qué pasa con los días en "no"?
3. **"Sin rachas" fue una preferencia, no un hallazgo.** La investigación citada (Lally 2010, Milkman 2021) apoya que un día salteado no arruina el hábito y que premiar la vuelta funciona, pero no demuestra que quitar rachas mejore la retención. Las rachas son comunes en apps de hábitos y a muchas personas les sirven [verificar evidencia]. Hay que probarlo, no suponerlo.
4. **El contenido de curiosidad es finito.** Con 13 datos sobre sostener hábitos y un puñado de datos por hábito, el "dato del día" se repite en semanas. La novedad se gasta. Hace falta una fuente de contenido o aceptar que el efecto decae.
5. **La meta "día típico + 1" puede frustrar o aburrir.** No se probó. Con un día típico de 4 verdes, la meta de 5 puede ser trivial; con hábitos nuevos puede variar mucho.
6. **Mucha funcionalidad para el tiempo de uso.** Hoy hay Hoy, Semana, Hábitos, Progreso, Lab, Ajustes, detalle, tarjetas, hitos y editor. Falta saber cuáles se usan.
7. **Casilla recargada.** "21 / 14% - 47" es informativo pero denso; no se probó si se entiende de un vistazo ni si el porcentaje del año ayuda o desmotiva en enero.

## 3. Desafíos a la parte de negocio

1. **Retención antes que todo.** Si 4 de 10 no siguen a las 4 semanas, ningún modelo de negocio importa.
2. **Distribución en Android por APK** es una barrera para cualquier persona que no sea el dueño. Las tiendas tienen requisitos propios [verificar].
3. **Capacidad de una sola persona:** soporte, entrevistas, privacidad, revisión médica. "Dos semanas" ignora el costo de conseguir y entrevistar usuarios.
4. **Monetización sin evidencia:** ninguna hipótesis de pago fue probada.
5. **Competencia:** no se comparó con alternativas en detalle fuera de la investigación de mecánicas de curiosidad (`docs/investigacion/`). Falta una comparación por segmento B.

## 4. Desafíos a la parte médica y legal

1. **Catálogo sin revisión profesional**, incluso para el usuario 0. Para terceros, el riesgo es mayor.
2. **Qué cuenta como consejo médico** depende del país y de lo que se prometa [verificar con un profesional].
3. **Los topes del editor** (incremento máximo, objetivo sin saltos) protegen contra errores de tipeo, pero no sustituyen una revisión clínica.
4. **Poder hablar mientras te movés** es una regla práctica; no está validada por el equipo médico del usuario.

## 5. Qué la falsificaría (escribir antes de empezar)

Completar con números antes de la primera prueba con usuarios:

- Retención: si menos de 6 de 15 personas marcan (borrador) 3 días por semana en la semana 4, se descarta el segmento.
- Incentivo: si el grupo con dato del día no marca más días que el grupo sin él (diferencia menor a 0,5 días por semana, borrador), se saca la motivación.
- Activación: si más de 30 % no marcan (borrador) un verde en la primera sesión, se rehace el onboarding.
- Resultado: si menos de 50 % dicen (borrador) terminar el día más contentos, se replantea la promesa.

## 6. Preguntas para investigar (con fuentes verificadas)

1. Retención típica de apps de hábitos y de salud a 4 semanas, y qué funciona para sostenerla.
2. Evidencia sobre rachas: cuándo ayudan, cuándo perjudican, y qué pasa al romperlas.
3. Requisitos de Google Play para publicar una app nueva (pruebas cerradas, políticas de salud).
4. Regulación de apps de ejercicio para personas con condiciones cardíacas en Argentina y, si se amplía, en EE. UU. y la Unión Europea.
5. Comparación de alternativas para el segmento B (pausas activas, micro-ejercicio, postura).
6. Evidencia de micro-ejercicio ("exercise snacks") en mayores de 45 (ya hay una base en `docs/investigacion/`).

## 7. Qué probaría primero, con poco costo

1. **Una semana de uso del usuario 0 con el log activo y revisar los números.** Cero desarrollo.
2. **Mostrar la app a 3 personas del segmento B** con una tarea concreta ("armá tu día") y mirar dónde se traban. Cero desarrollo.
3. **Comparar la 1.5 con una versión mínima** (solo el tablero y el contador) en el propio usuario durante dos semanas. Si la mínima rinde igual, todo lo demás es peso.

## 8. Ronda 1: qué cambia con la evidencia leída

Detalle y límites en `docs/investigacion/notas/verificacion_estrategia.md`.

1. **"Sin rachas" renuncia a lo que sí ayuda.** Silverman y Barasch (2023) encontraron que mostrar una racha intacta aumenta el compromiso y que destacar una rota lo reduce. No dicen que las rachas sean malas. Propuesta a decidir: mostrar tramos en verde solo cuando están vivos (por ejemplo, "días en verde esta semana"), contar por semana, y no mencionar nunca lo roto. Conserva la regla de no culpa y recupera el efecto positivo. Es una decisión del dueño porque cambia una regla de diseño.
2. **La evidencia de micro-ejercicio es de bloques cortos repetidos en el día, y la app los dejó de empujar.** Hoy hay un tablero diario y un aviso a la noche. Si el valor real está en varios bloques por día, el producto debería ayudar a que ocurran, no solo a registrarlos. Hay que decidir si movete es un registro de hábitos (mercado saturado) o un coach de micro-movimiento (la evidencia lo respalda). La estrategia actual mezcla las dos cosas.
3. **La meta de retención era poco realista y mal comparada.** El mercado retiene 3 a 8% a los 30 días (medida de instalaciones masivas). Para un grupo reclutado, la señal útil es otra: cuántos siguen usándola a la semana 4 sin que se les insista. Fijar el umbral después de las primeras entrevistas, no antes, y no compararlo con el mercado.
4. **Publicar en Google Play exige 12 personas durante 14 días seguidos** (cuentas personales nuevas). Es un obstáculo, pero también es el primer grupo de usuarios: conviene reclutar 15 a 20 para no quedar debajo de 12.
5. **La parte regulatoria sigue abierta.** Con lo leído no se puede afirmar ni descartar que una app para personas con una condición cardíaca caiga bajo normas de software médico. Hasta tener una opinión profesional: no apuntar al segmento A, no afirmar beneficios sobre ninguna enfermedad, y usar el segmento B con lenguaje de bienestar general.
6. **Ninguna evidencia cubre una aorta dilatada.** Los estudios incluyen subir escaleras y otras tareas que no son aptas para el usuario 0. Lo que la app dice de seguridad viene de las guías médicas citadas en `DISEÑO.md`, no de estos estudios.
