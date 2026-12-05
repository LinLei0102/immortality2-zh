#!/usr/bin/env bash
# 把 offline/dist 里的离线包上传到 GitHub Release（同标签资产会被覆盖）
# 用法: bash tools/upload-release.sh [--dry-run]
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
VER=$(grep -m1 '"version"' "$ROOT/immortalityidle.github.io/package.json" | sed 's/.*: *"//; s/".*//')
TAG="v${VER}-zh"
DIST="$ROOT/offline/dist"

FILES=(
  "$DIST/ImmortalityIdle2-zh-$VER-win64-setup.exe"
  "$DIST/ImmortalityIdle2-zh-$VER-android.apk"
  "$DIST/SHA256SUMS.txt"
)
for f in "${FILES[@]}"; do
  [ -f "$f" ] || { echo "缺少产物：$f（先跑 npm run zh:offline）" >&2; exit 1; }
done

GH=${GH_BIN:-}
if [ -z "$GH" ]; then
  if command -v gh >/dev/null 2>&1; then GH=gh
  elif [ -x "/c/Users/$USERNAME/.workbuddy/connectors/github-cli/bin/gh.exe" ]; then GH="/c/Users/$USERNAME/.workbuddy/connectors/github-cli/bin/gh.exe"
  else echo '找不到 gh，可用 GH_BIN=/path/to/gh 指定' >&2; exit 1; fi
fi

echo "==> 目标 Release: $TAG"
if [ "${1:-}" = "--dry-run" ]; then
  echo "$GH release upload $TAG ${FILES[*]} --clobber --repo LinLei0102/immortality2-zh"
  exit 0
fi
"$GH" release upload "$TAG" "${FILES[@]}" --clobber --repo LinLei0102/immortality2-zh
echo '==> 上传完成'