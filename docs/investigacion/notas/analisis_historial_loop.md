# Análisis del historial de Loop: qué es un día completo

Fecha: 2026-12-17. Datos: `datos/loop.db` (export de Loop, hasta el 2026-12-15). Script: `herramientas/analisis/loop_dia_bueno.py`; salida completa en `analisis_historial_loop_salida.txt`. Solo lee datos. Criterio de "hecho": valor 2 o 3, o valor numérico mayor a 3. Un día sin registro cuenta como no hecho.

Límites: lo que se hizo desde que se usa movete queda en la app, no en este export. Ventanas cortas (30 y 60 días), por eso las diferencias son débiles. No hay ningún dato sobre cómo terminó cada día, así que no se puede decir si un día completo fue un día bueno.

## Resultados

1. **Hoy un día completo casi no ocurre.** Con los 9 hábitos vigentes en los últimos 30 días (desde 2026-11-16): 0 días con 9 de 9. El máximo fue 8 de 9 (1 día). Mediana: 4 de 9.
2. **Tasas en los últimos 60 días** (desde el inicio de cada hábito): Daily Steps 75%, No Bread 75%, Sentadillas 58%, Bici Fija 56% (desde el 5-nov), Daily Reading 55%, Malasana 45%, White Noise 20%, Comer Despacio 7%, Yoga Flow 3%, Meditation 0%, Tai Chi 0%. Meditation y Tai Chi no tienen registros después del 2026-10-20.
3. **Los hábitos casi no se agrupan.** Correlaciones entre pares (phi, desde enero) entre −0,10 y +0,22; la más alta, Malasana con Meditation (+0,22). No hay un hábito que arrastre a los demás de forma clara. Los más cercanos: cuando No Bread está hecho, los otros hábitos se cumplen 36% vs 27% cuando no lo está; Meditation hecho, otros 58% vs 46% (solo 30 días con ella). Es asociación, no causa.
4. **Fines de semana más bajos.** Promedio de hábitos hechos: sáb 3,0 y dom 2,0, contra jue 5,2 y vie 5,0 (4 o 5 días por cada día de la semana: es poco).
5. **Núcleo de 4** (los más constantes en 60 días: Daily Steps, No Bread, Sentadillas, Bici Fija): 4 de 4 en 12 días de 60 (20%), 3 o más en 31 de 60 (52%). Semanas completas desde el 2026-09-21: 0 a 4 días con 4 de 4. Las semanas del 21-sep al 26-oct tienen 0 días con 4/4 en parte porque Bici Fija todavía no existía.

## Lectura

- "Todos en verde" con 9 o más hábitos es un objetivo aspiracional, no un día típico. Si "día bueno" fuera eso, casi ningún día lo sería.
- Como los hábitos son prácticamente independientes, "todos hechos" mezcla cosas que no se mueven juntas. Un núcleo chico definido por vos tiene más sentido que el total.
- La cantidad de hábitos subió en pocos meses (de 5 a 11) y 3 se cayeron. Cada hábito nuevo baja la probabilidad de un día completo.
- Falta lo principal: sin el cierre del día no se sabe qué días se sintieron buenos.

## Modelo 2+3 (Anclas y Mantenimiento) probado con el historial

Propuesta del dueño: 2 Anclas y 2 o 3 de Mantenimiento; estados Rojo, Amarillo, Verde y Completo; una Ancla puede pasar a su versión chica en días de baja energía. Script: `herramientas/analisis/modelo_2mas3.py`, salida en `modelo_2mas3_salida.txt`. Los mapeos de hábitos a Ancla o Mantenimiento son hipotéticos, solo para probar las reglas. Ventana: 30 días (16-nov al 15-dic), poca muestra.

| Mapeo (Anclas) | Completo | Verde | Amarillo | Rojo |
|---|---|---|---|---|
| Sentadillas + Bici Fija | 30% | 16% | 40% | 13% |
| Sentadillas + Daily Steps | 33% | 13% | 30% | 23% |
| Malasana + Bici Fija | 36% | 10% | 33% | 20% |

Lectura:
- Con "todos los hábitos" hubo 0 días completos en esos mismos 30 días. Con 2+3 hay entre 30% y 36% de días Completos y entre 40% y 49% entre Verde y Completo: el objetivo pasa a ser alcanzable sin bajar el nivel de lo que se pide.
- Hueco en las reglas: una Ancla hecha con menos de 2 chicas, o 1 Ancla con 2 chicas, no llega a Verde. Un día con 1 Ancla y 0 o 1 chicas es Rojo. En los mapeos probados fueron 2 a 5 días de 30 (Rojo con al menos una Ancla hecha).
- Falta resolver qué cuenta la versión chica: si una Ancla pasada a su versión chica cuenta como chica o como Ancla.
- Sigue sin medirse si Verde o Completo coincide con un día que se sintió bueno (falta el cierre del día).

## Pool de focos candidatos (decisión del dueño, 2026-12-17)

El dueño propone que Sentadillas, Bici Fija, Daily Steps y Malasana puedan ser focos, y que un hábito sea foco un día y otro día no. Prueba con "cuenta lo que se haga" (cualquier 2 de los 4 hechos son 2 focos; extras: Daily Reading, No Bread, White Noise). 30 días desde el 16-nov, poca muestra:

| Regla de 1 foco + 1 extra | Completo | Verde | Amarillo | Rojo |
|---|---|---|---|---|
| Rojo (reglas originales) | 33% | 30% | 13% | 23% |
| Amarillo (regla corregida) | 33% | 30% | 30% | 6% |

Días hechos por cada foco en los 30 días: Daily Steps 23, Sentadillas 18, Malasana 14, Bici Fija 13.

Lectura: con 4 candidatos entre Verde y Completo suman 63%. Es alcanzable, pero puede ser demasiado fácil frente a "difícil pero no imposible". Se puede subir la vara (por ejemplo, Verde pide 2 focos y al menos 1 extra). Sin cierre del día no se sabe cuál nivel se corresponde con un día bueno.

## Reglas de la tabla que pasó el dueño (2026-12-17)

Verde = 2 focos (con o sin extras); Amarillo = al menos 1 foco o al menos 2 extras; Rojo = 0 focos y 0 o 1 extras. Completo (2 focos y 2 o más extras) como subnivel de Verde. La tabla deja ambiguo si 1 foco + 2 o 3 extras es Amarillo o Verde. Prueba con el pool de 4 focos (Sentadillas, Bici Fija, Daily Steps, Malasana) y extras Daily Reading, No Bread y White Noise, 30 días desde el 16-nov:

| 1 foco + 3 extras es… | Completo | Verde | Amarillo | Rojo |
|---|---|---|---|---|
| Amarillo | 33% | 26% | 33% | 6% |
| Verde | 33% | 30% | 30% | 6% |

Lectura: resuelve el hueco anterior (un foco hecho nunca es Rojo). Con 4 candidatos y Verde = 2 focos, Verde más Completo son 59% a 63% de los días. Los extras solo cambian el resultado en Amarillo y Completo.

## Modelo de puntos 2:1 con 5 colores (propuesta del dueño, 2026-12-17)

Foco = 2 puntos (máximo 2 focos), Extra = 1 punto (máximo 3 extras), máximo 7. Celeste 7, Verde 5 a 6, Amarillo 3 a 4, Naranja 2, Rojo 0 a 1. Prueba con 30 días desde el 16-nov (poca muestra):

| Focos y extras | Celeste | Verde | Amarillo | Naranja | Rojo |
|---|---|---|---|---|---|
| Pool de 4 focos; extras Reading, Bread, White Noise | 10% | 46% | 36% | 0% | 6% |
| Focos Sentadillas y Bici Fija; extras Reading, Bread, Steps | 13% | 33% | 30% | 16% | 6% |

Lectura: Verde más Celeste son 46% a 56%, menos que con "Verde = 2 focos" (59% a 63%), y el Celeste ocurre entre 1 de cada 10 y 1 de cada 8 días. Se acerca más a "difícil pero no imposible". Con el pool de 4, el Naranja no aparece en 30 días. Riesgo de diseño: "verde" pasa a significar dos cosas, la casilla de un hábito y el color del día.

## Ciclo de vida de los hábitos (2026-12-17)

Script: `herramientas/analisis/ciclo_de_vida_habitos.py`; salida en `ciclo_de_vida_habitos_salida.txt`. Tasa de hechos en la primera mitad de la vida de cada hábito y en sus últimas 8 semanas de actividad.

Dos patrones de final distintos:
- **Incorporados** (según el dueño): No Azúcar++ (493 días) pasó de 48% a 100% en las últimas 8 semanas; Ayuno >12h (365 días) de 68% a 98%. Los dos se archivaron el 2025-12-31. Son 2 casos: es una pista, no una regla.
- **Soltados:** Kettlebell (10% a 5%), Plank (23% a 12%), y Flexiones, Biceps y Colgarse (16 a 21 días de vida, empezaron en 78%, 56% y 91% y bajaron a 53%, 38% y 67%).

Hábitos nuevos: empiezan altos y caen en 2 o 3 semanas (Bici Fija 90% a 56%, Colgarse 91% a 67%, Flexiones 78% a 53%).

No Bread: 79% en las últimas 8 semanas, constante desde 2025 (75% a 79%); todavía no tiene la firma de un hábito incorporado.

## Focos del mes y estrellas (2026-12-17)

Prueba con los 4 focos elegidos por el dueño (Sentadillas, Bici Fija, Daily Steps, Comer Despacio) y extras Daily Reading, No Bread, Malasana, White Noise; tope 2 focos y 3 extras por día. 30 días desde el 16-nov (poca muestra):

| Focos | 4★ | 3★ | 2★ | 1★ | 0★ | Buen día (3★ o más) |
|---|---|---|---|---|---|---|
| Con Comer Despacio | 26% | 33% | 33% | 0% | 6% | 60% |
| Con Malasana en lugar de Comer Despacio | 13% | 43% | 36% | 0% | 6% | 56% |

Comer Despacio se hizo 2 de 30 días (7%), así que casi no aporta: los focos que sostienen el día son Daily Steps, Sentadillas y Bici Fija. Con 4 candidatos y 4 extras el nivel excelente es fácil (26%); se puede ajustar topes o puntos.

## Focos Sentadillas, Bici, Steps, Malasana con Yoga Flow como extra (2026-12-17)

Tope 2 focos y 3 extras, 30 días desde el 16-nov (poca muestra):

| Extras | 4★ | 3★ | 2★ | 1★ | 0★ | Buen día |
|---|---|---|---|---|---|---|
| Reading, Bread, Yoga Flow, White Noise | 10% | 46% | 36% | 0% | 6% | 56% |
| Reading, Bread, Yoga Flow, Comer Despacio | 6% | 46% | 40% | 0% | 6% | 53% |

Yoga Flow se hizo 2 de 60 días (3%) y Comer Despacio 2 de 30 (7%): como extras casi no suman, así que en la práctica los 3 extras que cuentan son Daily Reading, No Bread y White Noise.

## Pool de 4 focos y 6 extras (2026-12-17)

Con los 5 extras candidatos (Reading, Bread, Yoga Flow, White Noise, Comer Despacio), tope diario 2 focos y 3 extras, 30 días: 4★ 13%, 3★ 43%, 2★ 36%, 1★ 0%, 0★ 6%; buen día (3★ o más) 56%.
