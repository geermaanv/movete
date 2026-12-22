# movete — roadmap

Estado al 2026-12-17. Diseño de detalle en `DISEÑO.md`; cómo compilar en `README.md` y `AGENTS.md`.

## Hecho

- **v1.3.0**: tablero de hoy (3 columnas; tocar = hecho → no → salteado → vacío), detalle al mantener apretado, aviso único a la noche (solo si quedan casillas sin marcar), experimento semanal `noche`, export CSV del tablero.
- **v1.3.1** (versionCode 5): interruptor para activar a mano ejercicios bloqueados (reinicia la cuenta del desbloqueo automático de 4 semanas).
- **v1.4.0** (versionCode 6): motivación. Dato del día al llegar a la meta (día típico + 1), segundo dato con todo verde, hitos y próximos hitos, "Un día que no", "Comienzo", contador con color, Hoy sin barra ni ayudas; en el detalle, métricas completas, "Lo hago después de…" y datos para sostenerlo. Prueba: `npx tsx pruebas/v14_motivacion.ts`.
- **v1.4.1** (versionCode 7): la casilla muestra "cantidad / % del año - veces del año" (p. ej. "21 / 14% - 47"; "Sin pan": "75% - 260", sin "evitar"). El % es sobre los días que cuentan desde el 1 de enero (sin salteados; hoy cuenta solo si está marcado).
- **v1.5.0** (versionCode 8): Hábitos es un editor de texto (`Título: unidad, cantidad, +incremento, semana, mín N, grupo`, `> cómo se hace`, `#` = archivado). Reemplaza el alta de hábitos y el interruptor de ejercicios de Ajustes. Tipos: sí/no y numérico; hacer/evitar lo dice el nombre. Prueba: `npx tsx pruebas/v15_editor.ts`.
- APKs en GitHub Releases (tag `v<ver>`): `https://github.com/geermaanv/movete/releases/latest`. Desde la 2.0.6; antes estaban en la rama `apk`.

## v1.4 motivación: decisiones (implementado en la app en la v1.4.0)

Prototipo en el canvas de diseño (artifact `771c2f43-f055-492b-ac71-9959186eb63c`, tablero "1.4 · Dato del día e hitos"). Fuentes del prototipo: `docs/prototipos/v1.4-dato-e-hitos/`.

Decisiones tomadas:
- **Dato del día**: se desbloquea al llegar a la meta del día = día típico + 1 casillas en verde ("difícil pero no imposible"). Se elige entre los hábitos en verde con historial. Mezcla datos propios (de su historial) y curiosidades con fuente, relacionadas con sus hábitos. Todo verde = segundo dato.
- **Hitos**: "a los N días de X, pasa Y", solo con fuente verificada; evidencia observacional redactada como "se asocia con"; lo cardiológico marcado para revisar con el cardiólogo. Hito general a los 66 días (automatismo). Hitos propios cada 100 días en verde.
- **Próximos hitos**: los 4 más cercanos, "en N verdes más".
- **Hoy sin explicaciones**: sin barra ni texto de meta; el contador "N de M" toma el color de la tarjeta que destapa: gris hasta la meta, verde con el dato del día, negro con todo verde (segundo dato, con ✓). Sin texto de "tocá / mantené apretado": se aprende.
- **"Lo hago después de…"** (anclar el hábito a una rutina diaria): va en la **pantalla de detalle del hábito** (mantener apretado), no en la casilla. Opciones fijas + "ninguno"; en la app, también texto libre.
- **Métricas en el detalle** (como Loop y la pantalla de detalle de la app): progresión del ejercicio (objetivo de hoy, semana que viene, mínimo en viaje), resumen (puntaje, vs. hace un mes, últimos 30 días, total), calendario de 18 semanas, puntaje por mes, días por mes, por día de la semana (últimos 4 meses) y tramos más largos. El verde de hoy suma al instante.
- **Cómo sostener hábitos** (13 datos verificados, sin "21 días" ni lo no verificado): tarjeta "Un día que no" al marcar un no (en la app, también al día siguiente); en el detalle, "Para sostenerlo" o "Un día que no" según el estado, y el dato del ancla (Keller 2021) bajo "Lo hago después de…"; "Comienzo" solo los lunes o el día 1.

Prototipo publicado (versión 1797372011-d09d) y probado: `node pruebas/proto14_test.js`.

Validado por el usuario e implementado en la app (v1.4.0). Pendiente: que lo pruebe en el teléfono.

## Para retomar (2026-12-17)

Estado: instalada la 1.5.1 (editor de texto de hábitos y ejercicios). La rama `main` tiene un cambio sin compilar (progresión sin "pude hablar"). La 2.0 está **diseñada pero no construida**: no se compila nada hasta que el dueño apruebe.

Dónde está lo de la 2.0:
- `docs/estrategia/pedido-2.0.md`: el pedido (alcance, qué se retira, decisiones abiertas con propuesta, plan de construcción).
- `docs/estrategia/definicion-de-hecho.md` (versión 2): puntos, colores, ciclo de vida, criterio de éxito (55% de días verdes o celestes).
- `docs/prototipos/v2.0-estrellas/`: prototipo del canvas (artifact `771c2f43-f055-492b-ac71-9959186eb63c`, "Estrellas.dc.html"). README con el historial de cambios y cómo regenerarlo (`plantilla.html` más los JSON de `herramientas/analisis/estrellas_json.py`).
- `src/logic/dia.ts` y `pruebas/v20_dia.ts`: lógica pura del día.
- `src/logic/estado2.ts` y `pruebas/v20_estado.ts`: **paso 1 del pedido hecho (2026-12-17)**: estado 2.0 (`AppState.dia2`) con estado de cada hábito, foto de roles por día y respuestas a "¿lo soltás?". Se migra solo al cargar (`storage.ts`), sin tocar marcas ni historial. 
- **Pasos 1 a 5 del pedido hechos (2026-12-17), sin compilar y sin verse en un teléfono:** `Hoy2Screen` (focos, extras, fondo y frase, pop y confeti, tarjetas de repaso y "¿lo soltás?", calendario con día elegible, estadísticas de mes y año), `Habitos2Screen` (lista, lugares libres, hábito nuevo, archivados), `Detalle2Screen` (estado, estadísticas, 30 días, Ajustes), `estadisticas2.ts`, `ajustes2.ts`. Progresión: sube con 5 de 7 días, sin "costó". Retirados: pantallas Semana, Progreso, el editor de texto y el detalle viejo (la lógica y los datos siguen, con prueba de que no se pierde nada). Quedan las pestañas Hoy, Hábitos, Lab y Ajustes (la barra no se ve en Hoy). Paso 6: chequeos pasados (tsc, lint, pruebas, bundle de Android con `expo export`); falta la aprobación del dueño para compilar.

Pendiente del usuario:
- Recorrer el prototipo en el canvas (solo se probó con pruebas de lógica, nunca visualmente).
- Confirmar los grupos de cada hábito (Malasana ya es 60 s, +10; las decisiones de la sección 5 del pedido ya están respondidas el 2026-12-17; lo no visto en el prototipo queda congelado).
- Aprobar el pedido y, después, la compilación.

Pendiente mío, en este orden (cuando el dueño apruebe el pedido): pasos 1 a 6 de la sección 6 del pedido.

Brecha conocida: no se pudo ver la app ni el prototipo en pantalla; la lógica está probada, las pantallas no.

## Ideas anotadas (sin empezar)

- Frecuencia de los hábitos: todos diarios. Si hace falta "3 por semana", es un cambio aparte (afecta puntaje, meta del día y contador).

## Dónde está cada cosa

- `docs/prototipos/`: todos los prototipos del canvas.
- `docs/investigacion/`: informes y notas con fuentes.
- `docs/estrategia/`: movete como startup (borrador) y `desafios.md` (crítica y preguntas a verificar).
- `pruebas/`: scripts de verificación de la lógica (`npx tsx pruebas/v14_motivacion.ts`, `node pruebas/proto14_test.js`).
- `datos/loop.db`: export original de Loop.
- `herramientas/investigacion/`: scripts para verificar fuentes.
- `firma/`: clave de firma, commiteada a propósito (ver `README.md`).

## Referencias

- Investigación: `docs/investigacion/` (informes y notas con fuentes).

## Corazón verde del día (2.1, en la app; sin compilar)

- Reemplaza la tarjeta "Propuesta para llegar a verde hoy" (2.0.5 a 2.0.7), que el dueño dejó de usar a los 3 días por obvia. Lógica en `src/logic/corazon.ts`.
- Una tarjeta de hábito por día lleva el corazón: se hace bien ese día de la semana (40% o más de las últimas 12 semanas) y hace 3 días o más que no se hace. Cambia de un día a otro. Marcar hoy no lo mueve.
- Realce (combo 1+2+3+5 del prototipo): borde verde con halo que respira, corazón blanco en círculo verde con latido, la tarjeta va primera de su grupo, y la línea de dato dice "hace N días" (en focos, también "% los jueves"). Al hacerlo, el corazón salta y queda verde oscuro; no pasa a otro hábito.
- Aviso opcional (Ajustes, "Corazón del día"; activo por defecto): uno por día a las 9:00 con el dato, por ejemplo "♥ Sentadillas / Hace 5 días. Tus jueves: 67%." No sale si ya se marcó un hábito ese día. Se apaga solo tras 7 días ignorados seguidos (aviso que salió, sin toque y sin ningún hábito marcado ese día).
- Se sacó el aviso de las 18:00 y la tarjeta del plan.
- Pendiente: medir si el corazón cambia lo que se hace (semanas con y sin corazón).

## Festejos variables (2.0.8)

- Al llegar a verde sale un festejo distinto cada día (`src/logic/festejos.ts`): 14 comunes (confeti, ositos, globos, donas, estrellas, pizzas, fuegos artificiales, gatitos, ola de color, ranitas, meteoritos, flores, luciérnagas, burbujas) elegidos por la fecha, sin repetir el del día anterior. En celeste, el mismo festejo más grande. Cerca de 1 de cada 10 días sale el raro: lluvia de monedas, con la frase "Hoy llueven monedas".
- Con cada hábito marcado, destello corto en la tarjeta.
- Emojis del sistema, sin imágenes ni personajes con derechos.
- Pendiente: ver cómo se ven en el teléfono (las animaciones y los emojis dependen del dispositivo).

## Dos estados: hecho o no hecho (2.0.9)

- Cada casilla de hábito está en no hecho (tarjeta blanca, sin nada) o hecho (verde con ✓). Un toque alterna, hoy y en días pasados. Se eliminan el salteado, el "no" y el fondo gris.
- Para el % no hay salteado: un día no hecho cuenta (el % de un hábito es veces hechas sobre todos los días). Las marcas viejas "no" y "salteado" se leen como no hecho; no se borra ningún dato. Hoy sin hacer todavía no baja el % del año en la tarjeta hasta que se hace.
- Se quitó la tarjeta "Un día que no" de las motivaciones viejas.

## Ideas a futuro (no ahora)

- Poder apagar el corazón en las tarjetas (hoy solo se apaga el aviso).
