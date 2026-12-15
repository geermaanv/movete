# movete — diseño

App personal (Android) de movimiento diario en "snacks" de 2–4 minutos disparados por notificaciones. No es una app de gimnasio.

## Restricciones

- **Médicas (aorta dilatada).** Sin carga externa. Nada de aguantar el aire ni pujar (Valsalva), nada de HIIT ni de sostenidas isométricas exigentes. Hay que poder hablar durante el ejercicio. Fuentes: UW Medicine *Living with an Aortic Aneurysm or Dissection* (07-2024); John Ritter Foundation *Safe weight limits*. El catálogo está pendiente de revisión por el cardiólogo y la app permite bloquear ejercicios.
- **Prácticas.** Sin equipamiento y con ropa de calle: solo pared, silla, marco de puerta o escalón.
- **Objetivos.** Malasana, postura (hombros adelantados), glúteos y sentadillas, y mantener pecho, dorsales y bíceps.

## Snacks y notificaciones (v1.1: preguntar cada hora)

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
2. **Un solo paquete con desbloqueo gradual.** Se arranca con sentadillas, malasana y un ejercicio de postura. Un ejercicio nuevo se desbloquea después de 4 semanas seguidas con al menos 5 de 7 días cumplidos.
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

## Stack

- Expo SDK 58 + TypeScript, Android.
- Desarrollo con Expo Go. Instalación como APK firmado, compilado con Gradle (`scripts/build-apk.sh`) y publicado en Releases de GitHub. Sin cuenta de Expo ni Play Store.
- Se eligió APK en lugar de web app: la web app necesitaría un servidor para mandar los avisos (push web) y "posponer" sería limitado; el APK programa los avisos en el propio teléfono.
- Datos locales (AsyncStorage) con exportación a JSON. Sin cuentas ni backend.
