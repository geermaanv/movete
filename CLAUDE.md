# movete: reglas del proyecto

App Android personal de movimiento y hábitos (Expo / React Native). Estado y hoja de ruta: `ROADMAP.md`. Diseño: `DISEÑO.md`. Estrategia: `docs/estrategia/`. Lo genérico de Expo está en `AGENTS.md`.

## Restricciones que no se negocian

- **Catálogo:** los ejercicios no usan equipamiento ni peso, se hacen con ropa de calle y progresan por técnica y repeticiones. Es un criterio para elegir qué ejercicios entran; no condiciona el funcionamiento de la app.
- **Tono:** sin "pendiente", "te falta" ni obligación. Sin mensajes de reentrada ("¡Volviste!"). Sin rachas. El incentivo es ver todo verde.
- **Datos y fuentes:** solo datos con fuente verificada (`docs/investigacion/`). Lo observacional se dice "se asocia con". Lo no verificado no entra.
- **Privacidad:** todo se guarda en el teléfono. Nada personal sale sin consentimiento.

## Forma de trabajar

- Prototipo en el canvas antes de los cambios grandes de diseño (`docs/prototipos/`).
- Todo lo producido va al repo (prototipos, investigación, pruebas, datos, scripts). La clave de firma también va al repo, a propósito (`firma/`: app personal; así GitHub Actions firma sin secretos).
- Commit y push directo a `main`. Los APK no se commitean: van como asset de una Release de GitHub (tag `v<versión>`).
- Antes de dar algo por hecho: `npx tsc --noEmit`, `npx expo lint` y las pruebas.

## Comandos

- Tipos y lint: `npx tsc --noEmit` y `npx expo lint`.
- Pruebas de lógica: `npx tsx pruebas/v14_motivacion.ts`, `npx tsx pruebas/v15_editor.ts`, `node pruebas/proto14_test.js`, `node pruebas/proto20_test.js`, `npx tsx pruebas/v20_dia.ts`, `npx tsx pruebas/v20_estado.ts`, `npx tsx pruebas/v20_estadisticas.ts`, `npx tsx pruebas/v21_corazon.ts`, `npx tsx pruebas/v21_festejos.ts`.
- APK: `export ANDROID_HOME=$HOME/android-sdk JAVA_HOME=$(dirname $(dirname $(readlink -f $(which java)))) && ./scripts/build-apk.sh`. Subir versión en `app.json` (`version` y `versionCode`) antes. Siempre firmar con la misma clave (certificado SHA-256 `d56b4a07f8e87fef363615734f4adf96bd1e428765b315de0eacf68c6de0c1c0`).
- Publicar: subir `version` y `versionCode` en `app.json` y commit a `main`. Después lanzar el workflow `.github/workflows/release.yml`: en la web, Actions, Release APK, Run workflow (crea el tag `v<versión>` solo). Corre las pruebas, compila, firma, verifica el certificado y publica la Release con el APK. Esta sesión no puede crear Releases ni subir tags (GitHub lo rechaza). El dueño autorizó (2026-12-17) intentar lanzar el workflow una sola vez en la próxima versión con `gh api -X POST repos/geermaanv/movete/actions/workflows/release.yml/dispatches -f ref=main`; si se bloquea, no buscar rodeos: avisar y que el dueño apriete Run workflow. Resultado (2026-12-19, versión 2.0.8): el intento funcionó, la sesión pudo lanzar el workflow con ese comando (el workflow corrió sobre el commit de la versión). Se puede repetir en cada versión. Si el workflow falla, compilar acá (`dist/`) y publicar la Release a mano. Verificar el enlace con GET (un HEAD da 401): `https://github.com/geermaanv/movete/releases/download/v<versión>/movete-<versión>.apk`. Volver atrás = bajar el asset del tag anterior.
- `/android` se genera (CNG): no se edita a mano.

## Preferencias del dueño

- Español rioplatense, conciso y neutro.
- Citar solo fuentes leídas en la sesión; marcar incertidumbre.
- Sin "——" como separador.

## Límites en el código

- Los ejercicios son solo los del catálogo (`src/data/exercises.ts`). El editor de texto (`src/logic/catalogo.ts`) no permite cambiar unidad ni técnica, limita el incremento a 2 veces el del catálogo y no deja subir el objetivo a mano (solo bajar).
- La progresión semanal sube si la semana tuvo al menos 5 de 7 días cumplidos (2.0). No hay "costó" ni retroceso automático.
