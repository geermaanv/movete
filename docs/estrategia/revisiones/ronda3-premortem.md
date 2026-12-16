# Ronda 3: pre-mortem de propuesta-v2

Ejercicio: es dentro de 3 meses y el proyecto fracasó. ¿Por qué? Se critica `propuesta-v2.md`, no la app anterior. Autor: Claude (sin subagente), 2026-12-16. Son hipótesis, no hechos.

## Causas probables de fracaso

1. **Se hacen las pruebas fáciles y se evitan las incómodas.** La sección 4 (3 personas, kinesiólogo, abogado) depende de otros. Lo cómodo es programar la tarjeta "Ahora" y los experimentos E1 a E5. Mitigación: el orden de trabajo pone las pruebas con personas antes del prototipo de "Ahora", y ningún experimento nuevo arranca sin haber leído el log.
2. **Demasiados experimentos para un solo usuario.** Cinco experimentos de 2 semanas son 10 semanas con n=1, con ruido de viajes, enfermedad y estación. Ninguno va a dar una diferencia distinguible del ruido. Mitigación: máximo 2 experimentos (E1 dato libre vs por meta, E4 "Ahora"), y tratarlos como "cómo se siente", no como prueba estadística. E2, E3 y E5 se pasan a preguntas de una línea al dueño.
3. **La pregunta semanal "¿pudiste hablar?" se vuelve un trámite.** Si se responde siempre "sí" para que suba, no mide nada, igual que el valor fijo. Mitigación: formularla como pregunta de seguridad con la opción "a veces me costó" que mantiene o baja la meta sin ningún mensaje de falla, y no mostrarla como condición de progreso.
4. **La tarjeta "Ahora: 2 minutos" interrumpe y se vuelve el mismo recordatorio que ya se ignora.** La app ya manda avisos por hora. Mitigación: que "Ahora" viva solo dentro de Hoy, sin notificación nueva, y que "Hoy no" no cuente en contra.
5. **Segmento A (cardíaco) sin respaldo profesional.** Seguir adelante sin cardiólogo ni abogado expone a daño real. Mitigación: la app para otros usuarios no sale (ni siquiera a testers externos) hasta tener esa respuesta; el criterio de abandono de la sección 6 se convierte en puerta, no en indicador.
6. **Los criterios de abandono están escritos antes de saber si son realistas** (ej. "6 de 15 usan 3 días"). Mitigación: son borrador; el dueño los confirma o cambia antes del primer tester.
7. **Congelar funciones choca con el entusiasmo del dueño** ("quiero la mejor app"). Mitigación: congelar es una opción, no una orden. Lo que sí no se congela: seguridad y errores.
8. **Retención de fondo: el dato del día se repite.** Un solo usuario lo nota a las 2 semanas. Mitigación: medir si deja de abrir el dato; no ampliar contenido hasta que se vea.
9. **Evidencia sobreinterpretada.** La racha viva (Silverman y Barasch) viene de estudios con apps de idiomas y encuestas; el efecto en movimiento cardíaco no está medido. Los snacks de ejercicio no cubren aorta dilatada. Mitigación: cada vez que se cite, decir "en otros contextos".

## Cambios a la propuesta tras la ronda 3

- Experimentos reducidos a E1 y E4 (los otros tres, solo observación).
- La pregunta semanal se reformula (punto 3).
- "Ahora" sin notificación nueva.
- La sección 6 pasa de "indicadores" a "puertas" para el segmento A.
- Antes de cualquier prototipo nuevo: leer el log de 2 semanas de la 1.5.

## Qué no se puede resolver sin el dueño

Rachas vivas (sí/no), meta fija o móvil, opción A/B/C, quién revisa (profesional y abogado), y qué es "mejor" para él en una frase. Están en la sección 8 de `propuesta-v2.md`.
