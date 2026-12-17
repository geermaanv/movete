# movete: reglas del proyecto

App Android personal de movimiento y hábitos (Expo / React Native). Estado y hoja de ruta: `ROADMAP.md`. Diseño: `DISEÑO.md`. Estrategia: `docs/estrategia/`. Lo genérico de Expo está en `AGENTS.md`.

## Restricciones que no se negocian

- **Catálogo:** los ejercicios no usan equipamiento ni peso, se hacen con ropa de calle y progresan por técnica y repeticiones. Es un criterio para elegir qué ejercicios entran; no condiciona el funcionamiento de la app.
- **Tono:** sin "pendiente", "te falta" ni obligación. Sin mensajes de reentrada ("¡Volviste!"). Sin rachas. El incentivo es ver todo verde.
- **Datos y fuentes:** solo datos con fuente verificada (`docs/investigacion/`). Lo observacional se dice "se asocia con". Lo no verificado no entra.
- **Privacidad:** todo se guarda en el teléfono. Nada personal sale sin consentimiento.

## Forma de trabajar

- Prototipo en el canvas antes de los cambios grandes de diseño (`docs/prototipos/`).
- Todo lo producido va al repo (prototipos, investigación, pruebas, datos, scripts). Excepción: la clave de firma, que vive fuera (`~/movete-signing`, `*.jks` ignorado).
- Commit y push directo a `main`. Los APK no se commitean: van como asset de una Release de GitHub (tag `v<versión>`).
- Antes de dar algo por hecho: `npx tsc --noEmit`, `npx expo lint` y las pruebas.

## Comandos

- Tipos y lint: `npx tsc --noEmit` y `npx expo lint`.
- Pruebas de lógica: `npx tsx pruebas/v14_motivacion.ts`, `npx tsx pruebas/v15_editor.ts`, `node pruebas/proto14_test.js`, `node pruebas/proto20_test.js`, `npx tsx pruebas/v20_dia.ts`, `npx tsx pruebas/v20_estado.ts`, `npx tsx pruebas/v20_estadisticas.ts`, `npx tsx pruebas/v21_plan.ts`.
- APK: `export ANDROID_HOME=$HOME/android-sdk JAVA_HOME=$(dirname $(dirname $(readlink -f $(which java)))) SIGNING_DIR=$HOME/movete-signing && ./scripts/build-apk.sh`. Subir versión en `app.json` (`version` y `versionCode`) antes. Siempre firmar con la misma clave (certificado SHA-256 `d56b4a07f8e87fef363615734f4adf96bd1e428765b315de0eacf68c6de0c1c0`).
- Después de compilar: verificar la firma con `apksigner verify --print-certs`. Esta sesión no puede crear Releases (GitHub lo rechaza): el APK queda en `dist/` y el dueño publica la Release a mano (Releases, New release, tag `v<versión>` sobre `main`, adjuntar `movete-<versión>.apk`). Después verificar: release publicada (no Draft), el APK listado en Assets, y que `https://github.com/geermaanv/movete/releases/download/v<versión>/movete-<versión>.apk` descargue (con GET; un HEAD da 401) y tenga el mismo sha256 que `dist/`. Las versiones anteriores quedan como Releases anteriores (volver atrás = bajar el asset del tag anterior).
- `/android` se genera (CNG): no se edita a mano.

## Preferencias del dueño

- Español rioplatense, conciso y neutro.
- Citar solo fuentes leídas en la sesión; marcar incertidumbre.
- Sin "——" como separador.

## Límites en el código

- Los ejercicios son solo los del catálogo (`src/data/exercises.ts`). El editor de texto (`src/logic/catalogo.ts`) no permite cambiar unidad ni técnica, limita el incremento a 2 veces el del catálogo y no deja subir el objetivo a mano (solo bajar).
- La progresión semanal sube si la semana tuvo al menos 5 de 7 días cumplidos (2.0). No hay "costó" ni retroceso automático.
