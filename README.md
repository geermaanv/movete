# movete

App personal (Android) de snacks de movimiento con notificaciones, progresión por técnica y repeticiones, y hábitos estilo Loop. El diseño completo está en [DISEÑO.md](DISEÑO.md).

## Correr en desarrollo (Mac + celular Android)

```bash
npm install
npx expo start
```

Escaneá el QR con **Expo Go** en el celular (misma red Wi-Fi). Las notificaciones locales funcionan en Expo Go.

## Instalar en el celular (APK)

1. En el Android, abrí la última versión en **Releases** del repo (logueado en GitHub) y descargá `movete-<versión>.apk`.
2. Abrilo. La primera vez Android pide permitir instalar apps desde el navegador ("fuentes desconocidas").
3. Para actualizar, instalá el APK nuevo encima: se conservan los datos.

### Compilar un APK nuevo (Mac)

```bash
SIGNING_DIR=~/movete-signing ANDROID_HOME=~/Library/Android/sdk ./scripts/build-apk.sh
```

Necesita Node, JDK 17+ y Android SDK. `~/movete-signing` tiene la clave de firma (`movete.jks` + `movete-signing.env`). **No va al repo y no se puede perder**: con otra clave Android no deja actualizar y hay que desinstalar, con lo que se pierden los datos. Exportá antes desde Ajustes → Exportar JSON.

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
- `src/screens/`: Hoy, Snack, Semana, Hábitos, Progreso y Ajustes.
