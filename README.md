# movete

App personal (Android) de snacks de movimiento con notificaciones, progresión por técnica y repeticiones, y hábitos estilo Loop. El diseño completo está en [DISEÑO.md](DISEÑO.md).

## Correr en desarrollo (Mac + celular Android)

```bash
npm install
npx expo start
```

Escaneá el QR con **Expo Go** en el celular (misma red Wi-Fi). Las notificaciones locales funcionan en Expo Go.

## Instalar como app (APK)

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

Al terminar, abrí la URL del APK en el celular e instalalo. Requiere una cuenta gratuita de Expo.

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
