# movete — roadmap

Estado al 2026-12-16. Diseño de detalle en `DISEÑO.md`; cómo compilar en `README.md` y `AGENTS.md`.

## Hecho

- **v1.3.0**: tablero de hoy (3 columnas; tocar = hecho → no → salteado → vacío), detalle al mantener apretado, aviso único a la noche (solo si quedan casillas sin marcar), experimento semanal `noche`, export CSV del tablero.
- **v1.3.1** (versionCode 5): interruptor para activar a mano ejercicios bloqueados (reinicia la cuenta del desbloqueo automático de 4 semanas).
- **v1.4.0** (versionCode 6): motivación. Dato del día al llegar a la meta (día típico + 1), segundo dato con todo verde, hitos y próximos hitos, "Un día que no", "Comienzo", contador con color, Hoy sin barra ni ayudas; en el detalle, métricas completas, "Lo hago después de…" y datos para sostenerlo. Prueba: `npx tsx pruebas/v14_motivacion.ts`.
- **v1.4.1** (versionCode 7): la casilla muestra "cantidad / % del año - veces del año" (p. ej. "21 / 14% - 47"; "Sin pan": "75% - 260", sin "evitar"). El % es sobre los días que cuentan desde el 1 de enero (sin salteados; hoy cuenta solo si está marcado).
- **v1.5.0** (versionCode 8): Hábitos es un editor de texto (`Título: unidad, cantidad, +incremento, semana, mín N, grupo`, `> cómo se hace`, `#` = archivado). Reemplaza el alta de hábitos y el interruptor de ejercicios de Ajustes. Tipos: sí/no y numérico; hacer/evitar lo dice el nombre. Prueba: `npx tsx pruebas/v15_editor.ts`.
- APKs en la rama `apk`: `https://github.com/geermaanv/movete/raw/apk/movete-<ver>.apk`.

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

## Para retomar (2026-12-16)

Estado: v1.5.0 publicada (editor de texto de hábitos y ejercicios), v1.4.1 con casilla "cantidad / % del año - veces". El usuario instaló la 1.4; la 1.5.0 todavía no la probó.

Hecho mientras estabas en el avión (3 rondas de desafío): ver `docs/estrategia/propuesta-v2.md` (propuesta pulida, decisiones en su sección 8), `docs/estrategia/revisiones/` (rondas 2 y 3) y `docs/investigacion/notas/verificacion_estrategia.md`. Arreglo de seguridad ya en `main` (sin APK): el editor no deja subir a mano el objetivo de un ejercicio del catálogo (solo bajar). Falta compilar 1.5.1 con ese arreglo, si lo aprobás.

Pendiente del usuario:
- Responder las decisiones de `propuesta-v2.md` sección 8 (rachas vivas, congelar funciones, opción A/B/C, pregunta semanal "pude hablar", desbloqueo, quién revisa).
- Probar la 1.5.0 (sobre todo el editor de Hábitos) y decir qué falla.
- Responder las 4 preguntas del objetivo: horizonte, qué sería "mejor", si registrar cómo termina el día, qué lo haría abandonar.
- Decidir las preguntas de `docs/estrategia/movete-como-startup.md` sección 10.
- Frecuencia de hábitos distinta de diaria (decisión aparte).
- Revisión del catálogo por el cardiólogo.

Pendiente mío, en este orden:
1. (Hecho) Revisar y desafiar `docs/estrategia/` en 3 rondas.
2. Mirar el log de uso del usuario (Lab, exportar) antes de construir más.
3. Armar un script `npm run check` (tsc, lint, pruebas) y un script de publicación del APK.
4. Ver si se puede renderizar la app en web para sacar capturas (falta instalar `react-native-web` y `react-dom`; no se sabe si todas las pantallas funcionan en web).
5. Con las respuestas del usuario, reescribir esta hoja de ruta como resultados con criterio de "hecho".

Brecha conocida: no se pudo ver la app en pantalla; la lógica está probada, las pantallas no.

## Ideas anotadas (sin empezar)

- Frecuencia de los hábitos: todos diarios. Si hace falta "3 por semana", es un cambio aparte (afecta puntaje, meta del día y contador).

## Dónde está cada cosa

- `docs/prototipos/`: todos los prototipos del canvas.
- `docs/investigacion/`: informes y notas con fuentes.
- `docs/estrategia/`: movete como startup (borrador) y `desafios.md` (crítica y preguntas a verificar).
- `pruebas/`: scripts de verificación de la lógica (`npx tsx pruebas/v14_motivacion.ts`, `node pruebas/proto14_test.js`).
- `datos/loop.db`: export original de Loop.
- `herramientas/investigacion/`: scripts para verificar fuentes.
- Fuera del repo, a propósito: la clave de firma (`~/movete-signing`, ver `README.md`).

## Referencias

- Investigación: `docs/investigacion/` (informes y notas con fuentes).
- Restricción médica: ver `DISEÑO.md` § Restricciones. El catálogo de ejercicios sigue pendiente de revisión médica.
