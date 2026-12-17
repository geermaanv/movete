# Nota: "Your Ambition is your Agent's Bottleneck" (Addy Osmani)

Fuente: PDF del artículo que pasó el dueño (X, 2 dic, 16 min de lectura, impreso el 16-12-2026), leído completo en la sesión: texto y las 19 páginas como imagen. Resumen en mis palabras, no es copia. Es opinión de un autor sobre equipos de producto con agentes, no evidencia empírica; lo que se aplica a movete es criterio mío.

Límites de la lectura: en el PDF, la tabla de "validación" (p. 4 a 5), el encabezado de la tabla "Earning each zero" (p. 15 a 16) y el primer prompt del final (p. 17 a 18) quedan cortados por el salto de página. El resto se leyó entero.

## Tesis

- Con los modelos actuales, una versión 10 a 100 veces más ambiciosa de los objetivos suele ser más alcanzable de lo que parece. Hay dos estimaciones que superar: la propia y la del modelo (que hereda la modestia humana sobre alcance y tiempos).
- Cuando se construye casi gratis, el límite pasa a ser verificar, decidir qué vale la pena lanzar y matar lo que no. "10x producción es fácil; 10x producción validada es la meta".
- Analogía: fábricas que cambiaron la máquina de vapor por motores eléctricos sin cambiar la distribución (ejes y correas) no ganaron productividad hasta rediseñar la planta (Paul David, 1990).

## Ideas, por sección

1. **Vos sos el límite.** El trabajo que le das a un agente es el techo de lo que descubrís sobre su capacidad. Pedirle cosas chicas lo hace parecer "bueno para cosas chicas". Dar el objetivo grande, límites y una definición clara de "hecho"; no dictar los pasos.
2. **La basura también escala.** Lo que baja el costo de hacer bien, baja el de hacer mal. Sin una especificación de qué es "bueno", no hay contra qué chequear. Validar incluye rechazo automático (tests, evals, diffs visuales), exposición segura (previews, flags, despliegue gradual, interruptor de apagado), señal real (telemetría confiable, ciclo corto con usuarios) y una especificación escrita antes. Prueba: de 50 funciones razonables, cuántas lanzarías el viernes diciendo "me hago cargo"; esa es la velocidad real.
3. **Escalera 2x, 5x, 10x, 100x.** 2x: lo mismo más rápido (cambian las herramientas; el cuello pasa de tipear a revisar). 5x: cosas distintas en paralelo (cambia el proceso; pasa de revisar a coordinar). 10x: cosas distintas (cambia la verificación; de coordinar a chequear). 100x: preguntas distintas, veinte experimentos en vez de una discusión (cambian las decisiones; de chequear a juicio y gusto). Se pueden saltar escalones pero no los chequeos. Mucha gente está en 2x y cree estar en 10x.
4. **¿Por qué no mañana?** Las estimaciones son recuerdos del pasado. Ejercicio: dividir la estimación por 30 y preguntarse qué tendría que ser verdad para lograrlo. Las respuestas caen en tres pilas: restricciones reales (empezar hoy, en paralelo), heredadas (cuestionar, muchas desaparecen) y de verificación (invertir ahí, es el techo real). Es un experimento, no un compromiso. La velocidad vale porque da evidencia antes, para decidir qué conservar y qué matar.
5. **Ambición de producto 1: vaciar el backlog acordado.** Ordenar por riesgo y por facilidad de verificar: riesgo bajo y fácil de verificar, procesar en lote; bajo y difícil, lanzar a un subconjunto y mirar; alto y fácil, revisar la evidencia; alto y difícil, tu tiempo humano. Que la buena verificación cargue con las 45 tareas rutinarias y el juicio vaya a las 5 que lo necesitan.
6. **Ambición 2: experimentar 20 veces, no discutir una.** Cuando construir lleva menos que la reunión, no hacer la reunión. Más de la mitad de los cambios probados en Amazon no movieron la métrica (Kohavi, según el artículo). Embudo barato: 10 prototipos reales, probar los 10 uno mismo un día (cae la mitad), 5 pruebas con usuarios reales por cada uno de los restantes, prueba de puerta falsa o cohorte chica con 2 o 3, y A/B del último contra la versión actual. "El prototipo es tu especificación; el registro de aprendizaje es tu PRD".
7. **Ambición 3: construir lo que no sabés.** Descubrir es casi gratis, mantener no. Cada función suma soporte, documentación, casos borde y algo más que los usuarios ignoran. Camino: fijar la métrica antes ("si el 15% la usa semanalmente a los 30 días, se queda"), con fecha; fecha de muerte (por defecto se mata); limitar el alcance (cohorte, etiqueta "experimental"); celebrar matar. "El código es barato. Las promesas no."
8. **Ambición 4: el próximo producto.** La pregunta de Grove a Moore: si nos echaran, ¿qué haría el nuevo CEO? Mirar herramientas internas que son productos, los rodeos que hacen los clientes y la startup que te sacaría del mercado: prototiparla en pocas semanas. Distribución, confianza, ventas y soporte siguen siendo difíciles.
9. **Qué frena en 10x y 100x.** Atención del cliente (lanzar versiones coherentes, no producción constante), cadencia de decisión (el trabajo terminado y sin lanzar es "inventario"), el resto de la empresa, colisiones entre flujos paralelos y el gusto. "Lo que elegís no construir es el producto."
10. **Ganar cada cero.** Un indicador por cuello de botella: tasa de reversiones (verificación; "es tu medidor de basura"), tiempo de la evidencia a la decisión (decidir) y proporción de experimentos que no cumplen el umbral y se matan a tiempo (matar). Agregar ceros solo tan rápido como los chequeos.
11. **Lista de imposibles.** Un `IMPOSSIBLE.md` en el repo con lo que el agente intentó y falló (tarea, prompt, contexto y el chequeo que falló); se vuelve a correr con cada modelo nuevo. Muchas cosas "imposibles" están mal especificadas.
12. **Cierre ("mover las máquinas").** Elegir un proyecto grande postergado, dividir la estimación por ~30, anotar lo que lo bloquea, empezar por eso, construir primero los chequeos que faltan, dar al agente el objetivo con límites, definición de hecho y forma de verificar. Antes de pedir "hacelo más rápido", preguntar si harías el mismo plan hoy. Advertencia final: no es una invitación a gastar tokens sin medida; elegir una tarea ambiciosa que enseñe más.

## Qué trae para movete (criterio mío, a decidir con el dueño)

Coincide con lo ya propuesto en `docs/estrategia/propuesta-v2.md`:
- Criterios de abandono con fecha antes de lanzar (sección 6) y la regla "se mata por defecto si no cumple".
- Embudo de prueba: prototipo en el canvas, uso propio, pocas personas reales, cohorte chica. El artículo habla de 5 usuarios; la propuesta decía 3 personas. Se puede subir a 5.
- "Construir para aprender vs. para mantener": respalda congelar funciones hasta leer el log y marcar lo nuevo como experimental.
- "Lo que elegís no construir es el producto": respalda sacar `% del año`, hitos y otras capas si el log no muestra que se usan.

Lo que agrega y todavía no está:
- Un `IMPOSSIBLE.md` para movete (ideas probadas que no funcionaron y por qué).
- Un indicador por cuello de botella. Equivalente en movete: verificación = pruebas de lógica en verde y errores reportados tras cada versión; decisión = días desde que el log muestra algo hasta que se decide; matar = qué experimentos se cerraron a su fecha.
- El ejercicio "dividir por 30" aplicado al plan de dos semanas de `movete-como-startup.md`: qué parte es restricción real (conseguir gente que la pruebe, publicar en Play con 12 testers 14 días), heredada o de verificación.

Cautela: el artículo habla de equipos con agentes y backlogs grandes; movete es una app personal de un solo usuario. Aplicarlo entero sería sobredimensionado. No cambia reglas de diseño del dueño.
