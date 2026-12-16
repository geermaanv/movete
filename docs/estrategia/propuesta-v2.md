# movete: propuesta pulida (v2 de la estrategia)

Estado: borrador del 2026-12-16 después de dos rondas de desafío (`desafios.md` sección 8 y `revisiones/ronda2-*.md`). Nada de esto está implementado salvo lo marcado "hecho". Las decisiones de diseño que el dueño ya tomó no se cambian sin su acuerdo: se marcan como **Decisión tuya**.

## 1. Qué se mantiene

- Tablero de casillas como centro de Hoy, con contador y "todo verde" como incentivo (decisión del dueño).
- Sin culpa: sin "pendiente", sin mensajes de reentrada.
- Datos con fuente y nivel de evidencia.
- Todo en el repo y pruebas de la lógica.
- Restricciones de seguridad (CLAUDE.md).

## 2. Qué cambia (resumen de lo que coincidieron los revisores)

| # | Hallazgo | Quién lo vio | Cambio propuesto |
|---|---|---|---|
| 1 | Un solo usuario (el diseñador) y sin datos de uso de la 1.4 y la 1.5 | inversor, conducta | Congelar funciones nuevas hasta tener 2 semanas de log y revisarlo (los arreglos de seguridad no se congelan) |
| 2 | "Sin rachas" renuncia al efecto positivo de la racha viva | inversor, conducta (con Silverman y Barasch 2023) | **Decisión tuya:** mostrar "tramos vivos" y conteo semanal solo cuando están intactos; nunca destacar lo roto |
| 3 | La app registra pero no guía; la evidencia es de bloques cortos repetidos en el día | inversor, usuario | Tarjeta "Ahora: 2 minutos" opcional que sugiere un ejercicio y, al terminar, marca la casilla |
| 4 | El editor de texto permitía subir un ejercicio guardando varias veces | riesgo | **Hecho:** a mano solo se puede bajar; sube por la progresión |
| 5 | "Pude hablar" se guarda en verdadero al tocar "hecho": la condición de seguridad nunca se evalúa | riesgo | Una pregunta semanal ("¿pudiste hablar durante todo?") que gobierna la progresión, en lugar del valor fijo |
| 6 | La meta "día típico + 1" puede ser un trinquete; la mediana ignora los días en cero | conducta | **Decisión tuya:** probar meta fija contra móvil |
| 7 | El dato del día solo aparece al llegar a la meta | conducta | **Decisión tuya:** probar dato siempre disponible contra con meta (2 semanas, con el Lab) |
| 8 | Tras una pausa la meta baja a la mitad y nada celebra la vuelta | conducta (Milkman 2021) | Marcar "volviste" con un verde y sin texto de reentrada: solo contar la vuelta como logro neutro |
| 9 | Primera sesión de un usuario nuevo: ceros, jerga (malasana, snack, Lab, hitos), editor como programar | usuario | Onboarding de 3 preguntas, plan inicial de 3 casillas, y esconder Lab, Progreso, Semana y editor detrás de "Más" |
| 10 | "21 / 14% - 47" ilegible el día 1 | usuario | **Decisión tuya** (la elegiste vos): dejarlo en tu app; para otros, ocultar el % hasta tener 14 días de datos |
| 11 | Hitos de poblaciones sanas mostrados a todos ("lo más seguro que hay", "adultos sanos") | riesgo | Quitar o reescribir las frases absolutas; marcar la población del estudio |
| 12 | Sin chequeo de síntomas ni pausa por enfermedad | riesgo | Texto fijo de parada ("si sentís mareo, dolor de pecho o falta de aire: pará y consultá") y botón "pausa por enfermedad" que no cuenta en contra. Los textos los tiene que revisar un profesional |
| 13 | El desbloqueo por constancia no mide aptitud | riesgo | **Decisión tuya y del cardiólogo:** desbloqueo solo con aval o a mano, nunca automático |
| 14 | Contenido finito: el dato del día se repite en semanas | conducta, inversor | Decidir con el log si hace falta más contenido; no ampliar antes |
| 15 | La estrategia de negocio depende de tareas que no son programar | inversor | Primero 3 pruebas sin desarrollo (sección 4) |

## 3. Dirección de producto (opciones)

| Opción | Qué es | A favor | En contra |
|---|---|---|---|
| A. Registro afinado | Tablero actual, pulido para otros | Cumple lo que pediste; menos trabajo | Mercado saturado; la evidencia de micro-bloques no se aprovecha |
| B. Tablero + "Ahora" (recomendada) | A más una sugerencia de 2 minutos que marca la casilla | Usa la evidencia a favor; guía a quien no sabe qué hacer; mantiene tu diseño | Más cosas que probar; riesgo de sentirse insistente |
| C. Coach de micro-movimiento | Se invierte: primero la sugerencia, después el registro | Diferencial más claro | Es dejar el tablero; no lo pediste |

Recomendación: B, probada primero en el usuario 0 como experimento de 2 semanas (con el Lab ya existente), sin convertirla en la pantalla principal.

## 4. Pruebas sin desarrollo (hacer antes de construir más)

1. **Mirar el log del usuario 0** (exportar desde Lab) después de una semana de uso de la 1.5: días marcados, hora, cuántas veces abre el detalle, qué hace tras llegar a la meta, qué pasa con los "no".
2. **Prueba de comprensión con 3 personas** del segmento B: darles el teléfono con la tarea "armá tu día" y mirar dónde se traban. Sin explicar nada.
3. **Consulta con un kinesiólogo y con un abogado sanitario** para saber qué se puede decir y a quién. Es un costo, pero define el segmento.

## 5. Experimentos con el usuario 0 (2 semanas cada uno, uno por vez)

| Experimento | Pregunta | Medida |
|---|---|---|
| E1. Dato libre vs. por meta | ¿El dato siempre disponible sostiene igual o mejor? | Días con verde por semana |
| E2. Meta fija vs. móvil | ¿La meta móvil frustra o aburre? | Días en los que llega a la meta; "cerrar el día en verde" |
| E3. Tramos vivos | ¿Mostrar el tramo vivo ayuda? | Días con verde por semana; si deja de marcar al romperse |
| E4. "Ahora: 2 minutos" | ¿La sugerencia genera más bloques por día? | Bloques marcados por día |
| E5. Porcentaje del año visible u oculto | ¿Lo mira? ¿Lo desmotiva en enero? | Lo que diga el usuario y los cambios de uso |

## 6. Criterios de abandono (borrador para confirmar con el dueño antes de empezar)

No son hechos: son propuestas que hay que fijar antes de ver datos.

- Si con 15 personas reclutadas menos de 6 usan la app 3 días o más en la semana 4, se descarta el segmento.
- Si dos semanas con la versión mínima (solo tablero y contador) rinden igual que la completa, se saca lo que no suma.
- Si el 3 de la sección 4 muestra que menos de 2 de 3 personas completan "armá tu día" sin ayuda, se rehace el onboarding antes de cualquier otra cosa.
- Si el profesional de la salud o el abogado dice que no se puede ofrecer a personas con una condición cardíaca, el segmento A se descarta.

## 7. Orden de trabajo propuesto

1. (Hecho) Arreglo del editor: el objetivo de un ejercicio no se sube a mano.
2. Pregunta semanal "¿pudiste hablar durante todo?" y quitar el verdadero fijo (requiere tu acuerdo: cambia la progresión).
3. Revisión de textos de seguridad y de los hitos con frases absolutas.
4. Exportación del log y su análisis.
5. Prototipo de la tarjeta "Ahora: 2 minutos" y del onboarding en el canvas (antes de tocar la app).
6. Pruebas con personas (sección 4).

## 8. Decisiones que necesito del dueño

1. Rachas vivas: ¿sí o no?
2. ¿Congelar funciones nuevas hasta revisar el log?
3. ¿Opción A, B o C?
4. ¿Pregunta semanal "pude hablar" en lugar del valor fijo?
5. ¿Desbloqueo solo manual o con aval?
6. ¿Quién es el profesional de la salud que revisa y quién el abogado?
7. ¿Qué significa "la mejor app de hábitos" en una frase?

## 9. Cambios de la ronda 3 (ver `revisiones/ronda3-premortem.md`)

- Experimentos: solo E1 (dato libre vs por meta) y E4 ("Ahora"). E2, E3 y E5 pasan a observación y preguntas de una línea.
- Pregunta semanal de seguridad con opción "a veces me costó" que mantiene o baja la meta sin mensaje de falla.
- "Ahora" vive solo en Hoy, sin notificación nueva; "Hoy no" no cuenta en contra.
- Para el segmento A, la sección 6 son puertas: sin respuesta del profesional de la salud y del abogado, la app no sale a terceros.
- Antes de otro prototipo: leer 2 semanas de log de la 1.5.
- Los criterios de la sección 6 son borrador hasta que el dueño los confirme.
