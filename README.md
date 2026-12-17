# movete

App personal (Android): tablero diario de ejercicios y hábitos estilo Loop (hecho / no / salteado), un aviso a la noche y progresión por técnica y repeticiones. El diseño completo está en [DISEÑO.md](DISEÑO.md).

## Correr en desarrollo (Mac + celular Android)

```bash
npm install
npx expo start
```

Escaneá el QR con **Expo Go** en el celular (misma red Wi-Fi). Las notificaciones locales funcionan en Expo Go.

## Instalar en el celular (APK)

1. En el Android, logueado en GitHub, abrí `https://github.com/geermaanv/movete/releases/latest` y bajá la APK de Assets (o directo: `https://github.com/geermaanv/movete/releases/download/v<versión>/movete-<versión>.apk`).
2. Abrilo. La primera vez Android pide permitir instalar apps desde el navegador ("fuentes desconocidas").
3. Para actualizar, instalá el APK nuevo encima: se conservan los datos.

### Compilar un APK nuevo (Mac)

```bash
ANDROID_HOME=~/Library/Android/sdk ./scripts/build-apk.sh
```

Necesita Node, JDK 17+ y Android SDK. La carpeta `firma/` tiene la clave de firma (`movete.jks` + `movete-signing.env`), commiteada a propósito (app personal; así GitHub Actions firma sin secretos). **No se puede cambiar**: con otra clave Android no deja actualizar y hay que desinstalar, con lo que se pierden los datos. Exportá antes desde Ajustes → Exportar estado y Lab → Log completo.

La carpeta `android/` se genera sola (`expo prebuild`) y no se commitea.

## Verificaciones

```bash
npx tsc --noEmit
npx expo lint
```

## Estructura

- `src/data/exercises.ts`: catálogo de ejercicios (pendiente de revisión médica).
- `src/data/loopHistory.ts`: días de sentadillas y malasana importados de Loop Habits.
- `src/logic/board.ts`: tablero de hoy (casillas, estados, todo verde, puntaje estilo Loop, estadísticas del detalle).
- `src/logic/plan.ts`: días cumplidos, semanas, mosaico, progresión y desbloqueos.
- `src/logic/discoveries.ts`: descubrimientos calculados con tus datos.
- `src/logic/notifications.ts`: aviso de la noche (solo si quedan casillas sin marcar).
- `src/logic/decisions.ts`: qué pasa con el aviso de cada noche (aviso, sin aviso y por qué). Lo usan los avisos y el log.
- `src/logic/eventlog.ts`: log local en SQLite (eventos y plan de horas).
- `src/logic/events.ts`: tipos de eventos y eventos deducidos de cambios de estado.
- `src/logic/experiments.ts`: experimentos N-de-1 (plantillas, sorteo, semanas de a pares).
- `src/logic/analysis.ts`: análisis (permutación) y tablas CSV para exportar.
- `src/screens/`: Hoy (tablero), Detalle, Semana, Hábitos, Progreso, Lab y Ajustes.

## Analizar los datos exportados

Desde Lab → Exportar:
- `movete-tablero-*.csv`: una fila por día y casilla marcada (`ok`, `no`, `skip`; de hoy también `vacio`).
- `movete-log-*.jsonl`: un evento por línea (`ts` UTC en ms, `tz` en minutos, `dia` local, `tipo`, `datos`, `v` versión, `exp` experimentos activos).
- `movete-avisos-*.csv`: una fila por aviso previsto (por hora hasta la v1.2, a la noche desde la v1.3), con o sin aviso: elegible, motivo, condición, respuesta.
- `movete-snacks-*.csv`: una fila por snack (desde la v1.3, origen `tablero`: un ejercicio marcado como hecho), con series y feedback.

```python
import pandas as pd
t = pd.read_csv('movete-tablero-2027-03-01.csv')
t = t[t.estado != 'skip']
(t.estado == 'ok').groupby(t.dia).mean().rolling(7).mean().plot()  # % en verde por día
```
