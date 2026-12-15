#!/usr/bin/env bash
# Compila el APK firmado de movete.
#
# Requisitos: Node, JDK 17+ y Android SDK (ANDROID_HOME).
# Firma: carpeta con movete.jks y movete-signing.env (NO van al repo; guardalos aparte).
#   SIGNING_DIR=~/movete-signing ./scripts/build-apk.sh
# Siempre hay que firmar con la MISMA clave: si cambia, Android no deja actualizar
# y hay que desinstalar (se pierden los datos de la app).
set -euo pipefail

cd "$(dirname "$0")/.."
SIGNING_DIR="${SIGNING_DIR:-$HOME/movete-signing}"
# shellcheck disable=SC1091
source "$SIGNING_DIR/movete-signing.env"
: "${ANDROID_HOME:?Definí ANDROID_HOME (ruta del Android SDK)}"

npm install --no-audit --no-fund
npx expo prebuild --platform android --no-install --clean
echo "sdk.dir=$ANDROID_HOME" > android/local.properties

(cd android && ./gradlew assembleRelease --no-daemon --max-workers=2 -PreactNativeArchitectures=arm64-v8a \
  -Pandroid.injected.signing.store.file="$SIGNING_DIR/$MOVETE_KEYSTORE" \
  -Pandroid.injected.signing.store.password="$MOVETE_STORE_PASSWORD" \
  -Pandroid.injected.signing.key.alias="$MOVETE_KEY_ALIAS" \
  -Pandroid.injected.signing.key.password="$MOVETE_STORE_PASSWORD")

VERSION=$(node -p "require('./app.json').expo.version")
mkdir -p dist
cp android/app/build/outputs/apk/release/app-release.apk "dist/movete-$VERSION.apk"
echo "APK: dist/movete-$VERSION.apk"
