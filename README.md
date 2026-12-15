# movete

App personal (Android) de snacks de movimiento con notificaciones, progresión por técnica y repeticiones, y hábitos estilo Loop. El diseño completo está en [DISEÑO.md](DISEÑO.md).

## Correr en desarrollo (Mac + celular Android)

```bash
npm install
npx expo start
```

Escaneá el QR con **Expo Go** en el celular (misma red Wi-Fi). Las notificaciones locales funcionan en Expo Go.

## Instalar en el celular (APK)

1. En el Android, logueado en GitHub, abrí `https://github.com/geermaanv/movete/raw/apk/movete-<versión>.apk` (rama `apk` del repo).
2. Abrilo. La primera vez Android pide permitir instalar apps desde el navegador ("fuentes desconocidas").
3. Para actualizar, instalá el APK nuevo encima: se conservan los datos.

### Compilar un APK nuevo (Mac)

```bash
SIGNING_DIR=~/movete-signing ANDROID_HOME=~/Library/Android/sdk ./scripts/build-apk.sh
```

Necesita Node, JDK 17+ y Android SDK. `~/movete-signing` tiene la clave de firma (`movete.jks` + `movete-signing.env`). **No va al repo y no se puede perder**: con otra clave Android no deja actualizar y hay que desinstalar, con lo que se pierden los datos. Exportá antes desde Ajustes → Exportar estado y Lab → Log completo.

La carpeta `android/` se genera sola (`expo prebuild`) y no se commitea.

## Verificaciones

```bash
npx tsc --noEmit
npx expo lint
```

## Estructura

- `src/data/exercises.ts`: catálogo de ejercicios (pendiente de revisión médica).
- `src/data/loopHistory.ts`: días de sentadillas y malasana importados de Loop Habits.
- `src/logic/plan.ts`: reparto diario, días cumplidos, semanas, mosaico, progresión y desbloqueos.
- `src/logic/discoveries.ts`: descubrimientos calculados con tus datos.
- `src/logic/notifications.ts`: programación de notificaciones locales con botones.
- `src/logic/decisions.ts`: qué pasa en cada hora (aviso, sin aviso y por qué). Lo usan los avisos y el log.
- `src/logic/eventlog.ts`: log local en SQLite (eventos y plan de horas).
- `src/logic/events.ts`: tipos de eventos y eventos deducidos de cambios de estado.
- `src/logic/experiments.ts`: experimentos N-de-1 (plantillas, sorteo, semanas de a pares).
- `src/logic/analysis.ts`: análisis (permutación) y tablas CSV para exportar.
- `src/screens/`: Hoy, Snack, Semana, Hábitos, Progreso, Lab y Ajustes.

## Analizar los datos exportados

Desde Lab → Exportar:
- `movete-log-*.jsonl`: un evento por línea (`ts` UTC en ms, `tz` en minutos, `dia` local, `tipo`, `datos`, `v` versión, `exp` experimentos activos).
- `movete-avisos-*.csv`: una fila por hora prevista, con o sin aviso: elegible, motivo, condición del sorteo, respuesta y si hubo snack en 30 min.
- `movete-snacks-*.csv`: una fila por snack: inicio, fin, origen (aviso, botón, app, "¿otro?"), contexto, series y feedback.

```python
import pandas as pd
a = pd.read_csv('movete-avisos-2027-01-10.csv')
a[a.elegible == 1].groupby('condicion').snack_30min.agg(['mean', 'count'])
```
