#!/usr/bin/env bash
# 把生产构建产物发布到 GitHub Pages（推到目标仓库的 gh-pages 分支）
# 用法: ./scripts/publish-pages.sh <git 仓库地址> [分支] [产物目录]
set -euo pipefail

REPO_URL="${1:?用法: publish-pages.sh <git 仓库地址> [分支] [产物目录]}"
BRANCH="${2:-gh-pages}"
DIR="${3:-immortalityidle.github.io/build/browser}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

[ -d "$DIR" ] || DIR="$ROOT/$DIR"
[ -d "$DIR" ] || { echo "构建产物不存在: $DIR（请先 ng build）" >&2; exit 1; }

TMP="$ROOT/.deploy-tmp"
rm -rf "$TMP"; mkdir -p "$TMP"
cp -a "$DIR"/. "$TMP"/
touch "$TMP/.nojekyll"

cd "$TMP"
git init -q
git checkout -q -b "$BRANCH"
git add -A
git -c user.name=pages-bot -c user.email=pages-bot@local commit -q -m "deploy: publish site"
git remote add origin "$REPO_URL"
git push -f origin "$BRANCH"

echo ""
echo "已推送 $BRANCH。到仓库 Settings → Pages 选择该分支（目录 /）。"