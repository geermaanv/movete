# Ronda 2: riesgo clínico y cumplimiento

No soy médico ni abogado: marco qué debería mirar un profesional antes de que la app llegue a terceros. Todo sale de los archivos leídos (incluye `data/motivacion.ts` y `board.ts:155`). Lo demás es "no verificado".

## 1. Los 8 riesgos principales

1. **"Hecho" asume "pude hablar".** `board.ts:155` guarda `canTalk: true` al tocar la casilla; el feedback es opcional. La condición de seguridad de la progresión se cumple por defecto, sin que nadie la evalúe.
2. **Objetivos sin tope absoluto.** Solo hay `perSetCap` por serie. Con +1 semanal, las sentadillas pasan de 21 a unas 73 por día en un año; malasana (+10 s) llega a 600 s por día. Ningún profesional definió esos números.
3. **El editor saltea los topes.** Los límites rigen solo para líneas `[ex:…]`. Una línea sin corchetes crea un hábito con cualquier unidad, cantidad e incremento ("Flexiones: rep, 50, +5"). Y el tope de "subida por vez" se compara con el valor actual: guardando varias veces se sube sin límite.
4. **Desbloqueo por constancia, no por aptitud.** Cuenta días con al menos un registro (`fulfilledDays`), aunque sea el mínimo. A las 4 semanas entran flexión en pared y remo, los más cercanos a pujar. Sacar el `#` en el editor los activa ya.
5. **Isométricos y agarre.** Malasana con agarre, remo y pectoral (45 s) rozan "sin isométricos exigentes". "Si te cuesta respirar, subí" no equivale a parar. Si el agarre eleva la presión: no verificado, que lo diga el cardiólogo.
6. **Empuje a hacer de más.** Meta "día típico + 1" (`dayTarget`), "todo verde" con segundo dato de premio, "en N verdes más". Sentirse mal no tiene salida visible salvo "no". Tras dos días parados la reentrada es a la mitad del objetivo, sin chequeo de síntomas ni pausa por enfermedad.
7. **Promesas implícitas.** Hitos con cifras ("31% mejor en 28 días", "20% menos mortalidad") de poblaciones que no incluyen aorta dilatada; `verificacion_estrategia.md` ya lo admite. "Tai chi: de lo más seguro que hay" y el yoga "en adultos sanos" se muestran a todos.
8. **Privacidad y regulación.** El log guarda esfuerzo, "no pude hablar" y horarios, y se exporta (JSONL/CSV). Con terceros es dato de salud sensible. No hay política de privacidad. ANMAT y FDA siguen sin resolver.

## 2. Qué revisa quién

**Profesional de la salud (cardiólogo, kinesiólogo):**
- Cada ejercicio, con tope diario y por serie, y contraindicaciones.
- Si "poder hablar" alcanza como regla y qué síntomas obligan a parar.
- Malasana, remo y pectoral para una aorta dilatada.
- Si la reentrada a la mitad es segura tras un parón.
- Orden y criterios de desbloqueo.

**Abogado sanitario:**
- Si cae como software médico (ANMAT u otro país); con lo leído, indeterminado.
- Qué afirmaciones de salud están permitidas y el descargo.
- Consentimiento y política de privacidad para datos de salud.
- Requisitos de Google Play para apps de salud.

## 3. Seis cambios concretos

1. **Topes diarios absolutos** en `exercises.ts`, también aplicados a hábitos rep/seg del editor, sin poder superarlos guardando de a poco.
2. **Sin `canTalk: true` por defecto:** una pregunta de un toque cada tanto; sin respuesta, la semana no sube.
3. **Chequeo de síntomas** al abrir tras un parón o ante esfuerzo: mareo, dolor de pecho o espalda, falta de aire → "hoy no", sin penalidad y con qué hacer.
4. **Desbloqueo con aval:** empuje y tracción solo se activan tras confirmar que el profesional los aprobó; el `#` no alcanza.
5. **Pausa por enfermedad o síntoma** que congela objetivos y metas, sin reentrada automática.
6. **Textos:** descargo en la primera pantalla; sin cifras de beneficio ni "lo más seguro"; aclarar que los datos no incluyen condiciones cardíacas.

## 4. Lo que la app NO debería hacer nunca

- Subir metas porque "viene bien".
- Premiar "todo verde" o hitos si el usuario reportó síntoma o esfuerzo.
- Prometer o insinuar tratamiento o beneficio para una enfermedad.
- Aceptar carga, apnea, pujo o HIIT, ni desde el editor.
- Llamar "seguro" a un ejercicio sin aval profesional.
- Compartir datos de salud sin consentimiento expreso.
