#!/usr/bin/env bash
set -euo pipefail

# Builds a real installable Android APK for NEWS BUDDY AI using Capacitor.
# Prerequisites: Node.js 20+, Java 17 (JDK), and Android SDK (ANDROID_HOME set).

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT_APK="$ROOT_DIR/apk/news-buddy-ai.apk"

if ! command -v java >/dev/null 2>&1; then
  echo "Error: Java (JDK 17+) is required to compile an Android APK."
  exit 1
fi

if [ -z "${ANDROID_HOME:-}" ]; then
  echo "Error: ANDROID_HOME is not set. Install Android SDK or use apk/build-apk.yml on GitHub Actions."
  exit 1
fi

cd "$ROOT_DIR"

echo "1/4 Building production web bundle..."
npm run build

echo "2/4 Installing Capacitor Android dependencies..."
npm install --no-save @capacitor/core @capacitor/cli @capacitor/android

echo "3/4 Syncing Android project..."
cp "$ROOT_DIR/apk/capacitor.config.json" "$ROOT_DIR/capacitor.config.json"
if [ ! -d "$ROOT_DIR/android" ]; then
  npx cap add android
fi
npx cap sync android

echo "4/4 Compiling debug APK with Gradle..."
cd "$ROOT_DIR/android"
./gradlew assembleDebug

cp "$ROOT_DIR/android/app/build/outputs/apk/debug/app-debug.apk" "$OUT_APK"
echo "Done! Installable APK saved to: $OUT_APK"
