# Aplicar el artículo de Osmani a movete

Estado: borrador del 2026-12-17. Interpretación mía de "usar movete para aplicar y probar el artículo": movete es el caso de prueba del método (objetivo ambicioso, chequeos antes de acelerar, experimentos con umbral y fecha de muerte). Si querías otra cosa, corregir. Fuente y límites: `docs/investigacion/notas/osmani_ambicion_cuello_de_botella.md`. Las fechas y umbrales son propuestas a confirmar.

## 1. Ejercicio "dividir por 30" sobre el plan de dos semanas

Plan actual (`movete-como-startup.md` §5): 2 semanas para que otra persona la use. Dividido por 30: aprox. 11 horas. Qué tendría que ser verdad:

| Pila | Qué hay | Qué hacer |
|---|---|---|
| Real | Conseguir 5 a 15 personas; Play pide 12 testers 14 días seguidos; las llamadas son de a una | Empezar hoy: lista de 10 personas candidatas (tuya). Es el camino crítico, no el código |
| Heredada | "Onboarding de 3 pantallas", "medición opt-in con servidor", "política de privacidad" antes de probar con nadie | Cuestionar: para 5 personas alcanza un APK por link y una planilla a mano. Sin servidor |
| Verificación | Las pantallas nunca se vieron en pantalla; solo la lógica está probada. No hay forma de saber si alguien la entiende sin dársela | Invertir acá: ver la app corriendo (captura o web) y prueba de comprensión con 3 a 5 personas |

Conclusión: programar no es el límite. Lo es conseguir gente y poder ver lo que ven.

## 2. Embudo de pruebas (del artículo, adaptado)

1. Prototipos reales y baratos de las ideas pendientes, en el canvas (como pedís: prototipo antes de cambiar la app): tarjeta "Ahora: 2 minutos", onboarding de 3 preguntas, tramos vivos, dato siempre libre.
2. Uso propio un día cada uno (vos). Se descarta lo que no sobreviva.
3. Prueba con 5 personas (el artículo cita a Nielsen), con la tarea "armá tu día" sin explicar nada. Anotar dónde se traban.
4. Cohorte chica (2 o 3 ideas): versión instalada en 5 a 10 personas, 2 semanas.
5. A/B dentro de tu uso con el Lab (ya existe) para lo que solo te afecta a vos.

## 3. Registro de experimentos (se completa antes de empezar)

Decisión del dueño (2026-12-17): por ahora es el único usuario, además de owner y diseñador. X1 y X4 (otras personas) quedan en pausa hasta que eso cambie. Con n=1 los resultados son "cómo se siente", no prueba estadística. Los umbrales de X2 y X3 siguen siendo borrador.


Regla: cada experimento tiene métrica, umbral y fecha antes de lanzarse. Si no cumple a la fecha, se saca por defecto.

| Id | Idea | Métrica | Umbral (borrador) | Fecha de decisión | Si falla |
|---|---|---|---|---|---|
| X1 (en pausa) | Prueba de comprensión (5 personas) | Completan "armá tu día" sin ayuda | 4 de 5 | 2026-12-31 | Rehacer onboarding antes de otra cosa |
| X2 | Dato siempre libre vs por meta (vos, Lab) | Días con verde por semana | Diferencia de 0,5 días/semana | 2 semanas desde el arranque | Queda lo que ya elegiste (por meta) |
| X3 | Tarjeta "Ahora: 2 minutos" | Bloques marcados por día | +1 bloque por día en promedio | 2 semanas desde el arranque | Se saca; "Ahora" no vuelve |
| X4 (en pausa) | Cohorte chica (5 a 10 personas) | Usan 3 días por semana en la semana 4 | 40% (4 de 10) | 4 semanas desde el arranque | Se descarta el segmento |

Marcar cada función nueva como "experimental" en `ROADMAP.md` con su fecha de muerte, y celebrar el cierre de uno.

## 4. Un indicador por cuello de botella

- Verificación: pruebas de lógica en verde antes de cada APK y errores reportados tras instalar (equivalente a la tasa de reversiones). Anotar en `ROADMAP.md` por versión.
- Decisión: días desde que el log o una persona muestra algo hasta que se decide.
- Matar: experimentos cerrados a su fecha sobre los que no cumplieron el umbral.

Regla del artículo: no sumar otra capa mientras estos indicadores empeoren.

## 5. Lista de imposibles

`IMPOSSIBLE.md` en la raíz: lo intentado que no salió, con el chequeo que falló, para repetirlo cuando cambien las herramientas. Sembrada con lo ya conocido.

## 6. Lo que NO cambia

Las decisiones de diseño tuyas (tablero, "difícil pero no imposible", casilla "21 / % - n", tono sin culpa). Este plan solo agrega cómo probar y cuándo matar.

## 7. Decisiones que necesito

1. ¿Es esta la interpretación correcta?
2. ¿Confirmás los umbrales y fechas de la sección 3, o los cambiás?
3. (En pausa) Personas candidatas: no hacen falta mientras sea el único usuario.

## 8. Nota del 2026-12-17

Los experimentos (X2, X3) se corren en el Lab, no como funcionalidad de la app. La meta de referencia es 55% de días con 3 estrellas o más (`definicion-de-hecho.md` §4), medida fuera de la app.

## 9. Cómo avanzar según el artículo (2026-12-17)

Estado: la especificación de "bueno" está definida (`definicion-de-hecho.md`). Según el artículo, el siguiente cuello de botella es la verificación, no construir.

Orden propuesto:
1. **El pedido para la versión 2.0** en el formato del artículo: objetivo, límites, definición de hecho y chequeos, sin dictar los pasos.
2. **Chequeos antes de construir:** las pruebas de aceptación de `definicion-de-hecho.md` §6 como pruebas ejecutables de la lógica del puntaje (sin pantallas), incluida la repetición con el historial real de Loop.
3. **Poder ver la pantalla:** probar el render web para sacar capturas; si no se puede, queda en `IMPOSSIBLE.md`.
4. **Prototipo en el canvas** de Hoy con estrellas (en paralelo).
5. **Construir** la versión 2.0 recién con (2) en verde y el prototipo aprobado. Sin compilar hasta que el dueño lo apruebe.
6. **Uso propio y medición fuera de la app:** 4 semanas, meta de referencia 55% de días con 3 estrellas o más. Experimentos solo en el Lab.
7. **Decidir qué se retira** al reemplazar el modelo viejo (contador 0/12, meta móvil, desbloqueo a los 8): "lo que elegís no construir es el producto". Cada pieza que se mantenga lleva fecha de revisión.

Indicadores (uno por cuello de botella): verificación = pruebas en verde y errores tras instalar; decisión = días desde que hay evidencia hasta decidir; matar = piezas revisadas a su fecha.
