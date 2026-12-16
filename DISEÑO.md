# movete — diseño

App personal (Android) de movimiento diario en "snacks" de 2–4 minutos disparados por notificaciones. No es una app de gimnasio.

## Restricciones

- **Médicas (aorta dilatada).** Sin carga externa. Nada de aguantar el aire ni pujar (Valsalva), nada de HIIT ni de sostenidas isométricas exigentes. Hay que poder hablar durante el ejercicio. Fuentes: UW Medicine *Living with an Aortic Aneurysm or Dissection* (07-2024); John Ritter Foundation *Safe weight limits*. El catálogo está pendiente de revisión por el cardiólogo y la app permite bloquear ejercicios.
- **Prácticas.** Sin equipamiento y con ropa de calle: solo pared, silla, marco de puerta o escalón.
- **Objetivos.** Malasana, postura (hombros adelantados), glúteos y sentadillas, y mantener pecho, dorsales y bíceps.

## Tablero de hoy (v1.3)

- Hoy es un **tablero de 3 columnas** con una casilla por ejercicio activo y por hábito (3×3, 3×4 o 3×5 según la lista). Ejercicios primero.
- Cada casilla es binaria, como en Loop. Tocar cicla: **vacío → hecho (verde) → no → salteado → vacío**. Salteado no cuenta en contra (no entra en "N de M" ni en el puntaje).
- Sin contar repeticiones: un ejercicio "hecho" guarda un snack con el objetivo del día (21 sentadillas), así la progresión semanal sigue funcionando. En el detalle se puede indicar, opcional, si costó, si no pudiste hablar o si la técnica fue regular: con eso el objetivo no sube.
- **Incentivo: ver todo verde.** Arriba solo el contador "N de M" (desde la v1.4, sin barra). Sin rachas: un día malo no rompe nada. Si no queda nada vacío pero hay algún "no": "Día cerrado".
- Sin textos de reentrada ni "pendiente".
- **Mantener apretado** abre el detalle: estado del día, cómo se hace (3 líneas), qué tener en cuenta, dato tuyo (día de la semana que mejor te sale), puntaje estilo Loop (m = 0,5^(1/13)), últimos 30 días, total, calendario de 18 semanas (tocar un día lo corrige) y progresión.
- **Abajo de cada casilla** (v1.4.1): "cantidad / % del año - veces del año", p. ej. "21 / 14% - 47". Los hábitos sí/no no muestran cantidad ni "evitar" (el nombre dice qué es cumplir). Elegido por el usuario. El % es sobre los días que cuentan desde el 1 de enero (los salteados no cuentan; hoy, solo si ya está marcado); se reinicia el 1 de enero.
- Debajo, la semana: 7 tableros chicos.

## Hábitos y ejercicios como texto (v1.5)

La pestaña Hábitos es un editor de texto (`src/logic/catalogo.ts`). Una línea por casilla, en el orden del tablero:

```
Sentadillas: rep, 21, +1, semana, mín 5, físico   [ex:sentadilla]
> cómo se hace (opcional, en la línea de abajo)
Pasos: pasos, 8000, +500, semana, físico           [h:…]
Sin pan: sí/no, alimentación                       [h:…]
# Tai chi: sí/no                                   [h:…]
```

- Formato: `Título: unidad, cantidad, +incremento, semana, mín N, grupo`. Cada dato se reconoce por cómo está escrito: unidad = primera palabra (`sí/no` o sin nada = sí/no), cantidad = número, incremento = `+N`, frecuencia = solo `semana`, mínimo en viaje = `mín N` (opcional), grupo = última palabra (etiqueta).
- Hacer o evitar lo dice el nombre ("Sin pan", "Con yogur"): verde = cumplí lo que dice el nombre.
- `[id]` lo pone la app: renombrar no pierde historia. Línea sin `[ ]` = hábito nuevo. `#` adelante o línea borrada = archivado (hábito) o desactivado (ejercicio); nunca se borra historia. Sacar el `#` de un ejercicio lo activa (como el interruptor que había en Ajustes).
- Al guardar se valida todo; con un error no se guarda nada y se indica la línea.
- Seguridad (aorta): los ejercicios son solo los del catálogo, con respiración y técnica fijas (el "cómo se hace" se puede reescribir). Unidad fija del catálogo. Incremento como mucho 2× el del catálogo; el objetivo de un ejercicio no se puede subir a mano (solo bajar): sube por la progresión. Un hábito nuevo con cantidad no pasa por el catálogo y no tiene revisión de seguridad. La progresión sigue exigiendo poder hablar y técnica limpia. Sin incremento escrito, no sube.
- Hábitos numéricos con incremento: suben si la semana anterior se cumplió al menos 4 días (`MIN_DAYS_MET`).
- La casilla muestra la cantidad del hábito numérico ("8000 pasos").

## Motivación (v1.4)

Lógica en `src/logic/motivacion.ts`; datos con fuente en `src/data/motivacion.ts` (copiados del prototipo `docs/prototipos/v1.4-dato-e-hitos/`, verificados en `docs/investigacion/`).

- **Meta del día** = día típico + 1 verdes. Día típico: mediana de verdes de los últimos 28 días con al menos un verde (sin hoy); con menos de 7 días, la mitad del tablero. Nunca más que las casillas que cuentan.
- **Contador "N de M"**: gris hasta la meta; verde (como la tarjeta del dato del día) al llegar; negro con ✓ (como la tarjeta del segundo dato) con todo verde.
- **Dato del día**: al llegar a la meta se destapa un dato de una casilla en verde (preferentemente con historial), rotando por día. Queda guardado en `reveals[día]`. Con todo verde, un **segundo dato**. Cada tarjeta trae una línea tuya ("N de los últimos 30 días en verde") y la fuente.
- **Hitos**: cuando el total de días en verde de una casilla llega a un hito con fuente (o al día 66, o a cada 100), aparece la tarjeta del hito. Debajo del tablero, **Próximos hitos**: los 4 más cercanos, "en N verdes más".
- **Un día que no**: con un "no" hoy (o ayer, si esa casilla todavía no está en verde hoy), tarjeta con los días en verde que siguen ahí y un dato verificado sobre volver. **Comienzo**: los lunes y el día 1.
- **Detalle**: progresión (objetivo de hoy, semana que viene si sigue así, mínimo en viaje, cambios anteriores), resumen (puntaje, vs. hace un mes, últimos 30 días, total), calendario, puntaje por mes, días por mes, por día de la semana (últimos 4 meses), tramos más largos (un salteado no corta), **Lo hago después de…** (opciones fijas, texto libre o ninguno; guardado en `anchors`), "Para sostenerlo" o "Un día que no" según la marca de hoy, y el próximo hito.
- Eventos nuevos en el log: `dato_destapado`, `ancla`.

## Aviso de la noche (v1.3)

- Un solo aviso por día, a la hora configurada (21 por defecto), **solo si quedan casillas sin marcar**. Dice cuántas hay en verde y cuáles faltan marcar. Tocarlo abre el tablero.
- Se puede silenciar hoy, 3 o 7 días. Reemplaza los avisos por hora de la v1.1–1.2 (y sus botones 1 min / 3 min / posponer).

## Snacks y notificaciones (v1.1–1.2, reemplazado por el tablero en la v1.3)

- Aviso cada hora, de 9 a 19 (configurable): **"¿Para qué estás?"**, con lo que falta del día ("Te falta: 12 sentadillas · 40 s malasana").
- Botones: **1 min** (mínimo: 5 sentadillas y 30 s de malasana), **3 min** (abre las opciones) y **+30 min**. Descartar el aviso no se registra.
- Las opciones se ordenan por lo que más falta hoy. Cantidad por snack: al menos un tercio del objetivo diario (unas 3 tandas) o lo que falta repartido en los avisos que quedan, con tope por serie.
- Al terminar un snack: **"¿Otro?"**, que ofrece lo siguiente que más falta, o "Listo por ahora". Con el día completo, cierre del día y no hay más avisos ese día.
- Con 3 avisos seguidos sin respuesta, el resto del día pasa a uno cada dos horas. Se recalcula al abrir la app: si nunca se abre, los avisos ya programados siguen siendo cada hora.
- Cada ejercicio tiene un **objetivo diario total** (por ejemplo sentadillas 21/día).
- **Modo llamada/viaje:** silencia 1 h, 2 h o hasta mañana. En viaje, un solo aviso con el mínimo.

## Progresión: técnica y repeticiones, nunca peso

- Cada ejercicio tiene niveles de técnica (rango, control, alineación, respiración) que se autoevalúan con un toque.
- +1 repetición por semana (o +5–10 s) si la semana anterior cumple tres condiciones: al menos 4 días con el objetivo cumplido, siempre "pude hablar" y técnica limpia.
- Si 2 o más series costaron o no pudiste hablar, retrocede 2 incrementos.
- Techo por serie: al llegarlo, el objetivo se reparte en más snacks. Nunca se pasa a una variante con más carga.

## Motivación (según el análisis del historial de Loop Habits)

Hallazgos:
- Alta adherencia en hábitos de restricción o pasivos; baja en los que requieren una sesión.
- Altas en lote que se abandonan en lote (septiembre–octubre 2026).
- Combinar sentadillas y malasana funcionó (noviembre 2026 fue el mejor mes).
- El movimiento se cae en bloque cuando se viaja.
- Ningún hábito tenía recordatorio.

Mecanismos:
1. **Mínimo innegociable.** 1 snack corto (por ejemplo 5 sentadillas y 30 s de malasana) cuenta como día cumplido. Regla: nunca dos días seguidos sin hacer nada.
2. **Un solo paquete con desbloqueo gradual.** Se arranca con sentadillas, malasana y un ejercicio de postura. Un ejercicio nuevo se desbloquea después de 4 semanas seguidas con al menos 5 de 7 días cumplidos. Desde la v1.3.1 también se puede activar cualquiera a mano en Ajustes (queda registrado como desbloqueo manual y el conteo de 4 semanas vuelve a empezar).
3. **Semanas, no rachas.** La métrica principal es "semanas con ≥5 de 7 días". Se compara contra el propio récord (noviembre 2026). Al volver de un viaje hay un día de reentrada con el objetivo a la mitad.

## Recompensa: rompecabezas de descubrimientos

- Cada semana hay un **mosaico de 7 piezas**. La imagen se genera a partir de los datos de la semana: cada pieza es una visualización del día (horas, repeticiones, técnica).
- Cada día cumplido con el mínimo destapa una pieza, y cada pieza trae un **descubrimiento sobre vos**, calculado localmente con tus datos.
- Las piezas tapadas muestran un adelanto: "🔒 algo sobre tus martes".
- Con 5 de 7 días cumplidos se arma el mosaico y se revela el **descubrimiento de la semana**: el más grande, con récord, tendencia o proyección.
- Un día salteado no pierde la pieza: se recupera haciendo 2 snacks otro día de la misma semana.
- Los mosaicos completos se acumulan en una **galería** (el año en imágenes).
- El historial de Loop Habits (sentadillas y malasana) se importa para que haya datos desde el día 1.

### Catálogo de descubrimientos (v1)

| Tipo | Ejemplo | Datos mínimos |
|---|---|---|
| Acumulado | "Llevás 1.240 sentadillas desde el 21/09/2026" | 1 día |
| Equivalencia | "Es como subir 31 pisos" | 1 día |
| Mejor hora | "Tu snack más cumplido es el de las 11" | 2 semanas |
| Día fuerte / débil | "Los jueves nunca fallás; los domingos, la mitad" | 3 semanas |
| Progreso | "Pasaste de 21 a 26 sentadillas/día en 5 semanas" | 2 semanas |
| Técnica | "El 92% de tus series fueron con técnica limpia" | 1 semana |
| Posponer | "Lo que más posponés es el snack de las 15" | 2 semanas |
| Combinación | "Los días que hacés malasana, hacés un 30% más de sentadillas" | 3 semanas |
| Récord | "Esta semana superaste tu mejor semana de noviembre 2026" | historial |
| Proyección | "A este ritmo llegás a 30/día el 10 de marzo" | 4 semanas |
| Reentrada | "Volviste en 1 día después del viaje; antes tardabas 6" | historial |

## Hábitos propios (estilo Loop)

- La app combina dos cosas: de Loop Habits, la grilla de días ■· y la "fuerza del hábito"; del gimnasio, el registro de series, repeticiones y técnica en cada snack.
- Hábitos propios de dos tipos: **hacer** (leer, caminar) o **evitar** (sin pan, sin azúcar). Se marcan sí o no por día; tocando la grilla se corrigen días anteriores.
- Aviso diario configurable (21:00 por defecto) para marcarlos.
- Los hábitos no suman piezas al mosaico, que es solo de movimiento, pero alimentan descubrimientos: "los días sin pan te movés el X%".
- Fuerza del hábito: promedio exponencial con vida media de unas 2 semanas (0–100). Es una fórmula propia de movete, no la de Loop.

## Laboratorio (v1.2): vos sos el experimento

Basado en el informe `Hábitos por curiosidad para movete`: la curiosidad sirve como gancho pero se gasta en semanas, y nadie midió la dosis de avisos ni el efecto de posponer. En vez de adivinar, la app prueba con vos.

**Regla de seguridad:** los experimentos solo tocan la motivación (avisos, intervalo, mosaico). Nunca la carga, las repeticiones máximas ni la progresión.

### Log completo local
- SQLite, una fila por evento, nunca se edita (una corrección es un evento nuevo). Cada evento lleva hora UTC, diferencia horaria, día local, versión de la app y experimentos activos.
- **Puntos de decisión:** cada hora prevista se registra, haya aviso o no, con el motivo (pausa, día completo, ya respondido, raleo, sin aviso por sorteo). Sin las horas sin aviso no hay contra qué comparar.
- La app no corre cuando llega la hora (está cerrada): al programar se guarda el plan de cada hora futura (tabla `plan`); cuando la hora pasa y se abre la app, lo último programado pasa al log. Así lo registrado es exactamente lo que se programó.
- Snacks con origen (aviso, botón 1/3 min, pospuesto, app, "¿otro?"), hora de inicio y de fin, contexto opcional ("¿dónde estás?").
- También: respuestas a avisos (demora desde la hora prevista y desde la entrega), elecciones y cierres de "¿Para qué estás?", snacks abandonados, hábitos marcados, cambios de configuración, progresión, aperturas de la app, pantallas, visitas al mosaico, notas del cuaderno.
- Resultado principal (definido antes de mirar): **snack empezado dentro de los 30 min de la hora**, venga de donde venga.
- Límites: con la app cerrada no se puede confirmar que Android entregó el aviso; "ignorado" se deduce (sin respuesta en 30 min). Los avisos se programan 3 días adelante: si la app no se abre en 3 días, no hay avisos ni puntos de decisión.

### Experimentos
- **v1.3:** sin avisos por hora, las plantillas "¿el aviso te mueve?" e "intervalo" ya no se ofrecen (un experimento activo de esas se cierra solo). Nueva plantilla semanal **¿el aviso de la noche ayuda?** (semanas con y sin aviso). La métrica semanal pasa a ser el **porcentaje de casillas en verde por día** (corazonada: ≥10 puntos).
- **Por hora** (micro-aleatorizado): en cada hora elegible se sortea si llega el aviso (30% sin aviso). Sorteo reproducible (hash de semilla + día + hora). Las horas sin aviso no cuentan como "ignoradas" para el raleo.
- **Semanal**: semanas de a pares desde un lunes; dentro de cada par el orden A/B se sortea. Se compara dentro del par.
- Máximo uno de cada tipo a la vez. Hipótesis escrita antes de empezar (obligatoria). Línea de base sugerida de 14 días antes del primero.
- Plantillas: ¿el aviso te mueve? (por hora), ¿cada 1 h o cada 2? (semanal, fija el intervalo de la semana), ¿el mosaico suma? (semanal, oculta el mosaico hasta el domingo en las semanas B).
- **Análisis:** por hora, diferencia de proporciones con prueba de permutación (2000 permutaciones); semanal, prueba exacta de cambio de signo por pares. Veredictos: todavía no alcanza (mínimo 20 horas por condición o 3 pares) · sin diferencia · corazonada (≥10 puntos o ≥1 día/semana) · diferencia clara (p < 0,05). Con pares de semanas hacen falta 6 pares (12 semanas) para poder llegar a "clara".
- Al cerrar: decisión (adoptar, descartar, repetir) + resultado congelado. El resultado se convierte en descubrimiento del mosaico (el de la semana si es reciente).
- Exportación: log JSONL, tabla de horas (CSV) y tabla de snacks (CSV) para analizar en la Mac.

## Stack

- Expo SDK 58 + TypeScript, Android.
- Desarrollo con Expo Go. Instalación como APK firmado, compilado con Gradle (`scripts/build-apk.sh`) y publicado en la rama `apk` del repo. Sin cuenta de Expo ni Play Store.
- Se eligió APK en lugar de web app: la web app necesitaría un servidor para mandar los avisos (push web) y "posponer" sería limitado; el APK programa los avisos en el propio teléfono.
- Datos locales: estado en AsyncStorage y log de eventos en SQLite (expo-sqlite). Exportación con el menú de compartir (expo-sharing). Sin cuentas ni backend.
