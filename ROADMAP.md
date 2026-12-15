# movete — roadmap

Estado al 2026-12-15. Diseño de detalle en `DISEÑO.md`; cómo compilar en `README.md` y `AGENTS.md`.

## Hecho

- **v1.3.0**: tablero de hoy (3 columnas; tocar = hecho → no → salteado → vacío), detalle al mantener apretado, aviso único a la noche (solo si quedan casillas sin marcar), experimento semanal `noche`, export CSV del tablero.
- **v1.3.1** (versionCode 5): interruptor para activar a mano ejercicios bloqueados (reinicia la cuenta del desbloqueo automático de 4 semanas).
- APKs en la rama `apk`: `https://github.com/geermaanv/movete/raw/apk/movete-<ver>.apk`.

## En curso: v1.4 motivación (prototipo, sin implementar en la app)

Prototipo en el canvas de diseño (artifact `771c2f43-f055-492b-ac71-9959186eb63c`, tablero "1.4 · Dato del día e hitos"). Fuentes del prototipo: `docs/prototipos/v1.4-dato-e-hitos/`.

Decisiones tomadas:
- **Dato del día**: se desbloquea al llegar a la meta del día = día típico + 1 casillas en verde ("difícil pero no imposible"). Se elige entre los hábitos en verde con historial. Mezcla datos propios (de su historial) y curiosidades con fuente, relacionadas con sus hábitos. Todo verde = segundo dato.
- **Hitos**: "a los N días de X, pasa Y", solo con fuente verificada; evidencia observacional redactada como "se asocia con"; lo cardiológico marcado para revisar con el cardiólogo. Hito general a los 66 días (automatismo). Hitos propios cada 100 días en verde.
- **Próximos hitos**: los 4 más cercanos, "en N verdes más".
- **"Lo hago después de…"** (anclar el hábito a una rutina diaria): va en la **pantalla de detalle del hábito** (mantener apretado), no en la casilla. Opciones fijas + "ninguno"; en la app, también texto libre.

Pendiente en el prototipo:
1. Terminar el detalle con "Lo hago después de…" (patch aplicado a `docs/prototipos/v1.4-dato-e-hitos/plantilla.html`, falta probar en node los botones de estado del detalle, publicar y verificar en el emulador).
2. Sumar un tercer tipo de dato: **cómo sostener hábitos**, sobre todo el día después de un "no". Solo datos verificados (verificación en curso → `docs/investigacion/notas/Hitos de hábitos para movete/sostener_habitos.md` (cuando esté)). Excluir lo no verificado.
3. Validación del usuario.

Después, implementar en la app como v1.4.

## Ideas anotadas (sin empezar)

- Cada casilla muestra cómo viene el hábito: recomendado "últimos 30 días + flecha".

## Dónde está cada cosa

- `docs/prototipos/`: todos los prototipos del canvas.
- `docs/investigacion/`: informes y notas con fuentes.
- `pruebas/`: scripts de verificación de la lógica (`npx tsx pruebas/check4.ts`).
- `datos/loop.db`: export original de Loop.
- `herramientas/investigacion/`: scripts para verificar fuentes.
- Fuera del repo, a propósito: la clave de firma (`~/movete-signing`, ver `README.md`).

## Referencias

- Investigación: `docs/investigacion/` (informes y notas con fuentes).
- Restricción médica: ver `DISEÑO.md` § Restricciones. El catálogo de ejercicios sigue pendiente de revisión médica.
