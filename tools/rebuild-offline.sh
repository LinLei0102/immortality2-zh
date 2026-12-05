#!/usr/bin/env bash
# 一键重建离线版（Windows exe + Android apk）并归档到 offline/dist/
# 前置：已跑过 npx ng build --configuration production --base-href ./
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
GAME="$ROOT/immortalityidle.github.io/build/browser"
VER=$(grep -m1 '"version"' "$ROOT/immortalityidle.github.io/package.json" | sed 's/.*: *"//; s/".*//')
[ -f "$GAME/index.html" ] || { echo "缺少构建产物：$GAME（先 ng build）" >&2; exit 1; }
echo "==> 目标版本 $VER"

echo "==> [1/3] 刷新 www"
rm -rf "$ROOT/offline/desktop/www" "$ROOT/offline/mobile/www"
cp -r "$GAME" "$ROOT/offline/desktop/www"
cp -r "$GAME" "$ROOT/offline/mobile/www"

echo "==> [2/3] Windows（electron-builder）"
( cd "$ROOT/offline/desktop" && npx electron-builder --win --x64 >/dev/null 2>&1 )
mkdir -p "$ROOT/offline/dist"
cp "$ROOT/offline/desktop/release/ImmortalityIdle2-zh-$VER-setup.exe" "$ROOT/offline/dist/ImmortalityIdle2-zh-$VER-win64-setup.exe"

echo "==> [3/3] Android（capacitor + gradle）"
( cd "$ROOT/offline/mobile" && npx cap sync android >/dev/null 2>&1 )
( cd "$ROOT/offline/mobile/android" && ./gradlew assembleRelease --offline --no-daemon --console=plain >/dev/null 2>&1 )
cp "$ROOT/offline/mobile/android/app/build/outputs/apk/release/app-release.apk" "$ROOT/offline/dist/ImmortalityIdle2-zh-$VER-android.apk"

echo "==> 校验"
( cd "$ROOT/offline/dist" && sha256sum "ImmortalityIdle2-zh-$VER-win64-setup.exe" "ImmortalityIdle2-zh-$VER-android.apk" | tee SHA256SUMS.txt )
ls -lh "$ROOT/offline/dist"
echo "上传：gh release upload v$VER-zh offline/dist/* --clobber --repo LinLei0102/immortality2-zh"