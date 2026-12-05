#!/usr/bin/env bash
# 一键生成 Windows 离线安装包（需要 electron 依赖已安装、makensis 在 PATH 中）
set -euo pipefail

ROOT=$(cd "$(dirname "$0")/.." && pwd)
GAME=$(cd "$ROOT/.." && pwd)/immortalityidle.github.io/build/browser
OUT="$ROOT/desktop"

[ -f "$GAME/index.html" ] || { echo "缺少构建产物：$GAME/index.html（先跑 ng build）" >&2; exit 1; }
command -v makensis >/dev/null || { echo "缺少 makensis（NSIS 3.x）" >&2; exit 1; }

cd "$OUT"
rm -rf www app payload release
mkdir -p app release

echo "==> 复制站点产物"
cp -r "$GAME" www

echo "==> 组装 app"
cp main.js preload.js package.json app/
cp -r www app/www

echo "==> 组装 payload"
mkdir -p payload
cp -r node_modules/electron/dist payload/runtime
cp -r app payload/app

echo "==> makensis"
makensis installer.nsi

ls -lh release/*.exe
