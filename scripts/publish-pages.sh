#!/usr/bin/env bash
# 把生产构建产物发布到 GitHub Pages（增量：只取树对象，只上传变更文件）
# 用法: ./scripts/publish-pages.sh <git 仓库地址> [分支] [产物目录]
set -euo pipefail

REPO_URL="${1:?用法: publish-pages.sh <git 仓库地址> [分支] [产物目录]}"
BRANCH="${2:-gh-pages}"
DIR="${3:-immortalityidle.github.io/build/browser}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

[ -d "$DIR" ] || DIR="$ROOT/$DIR"
[ -d "$DIR" ] || { echo "构建产物不存在: $DIR（请先 ng build）" >&2; exit 1; }
DIR="$(cd "$DIR" && pwd)"
touch "$DIR/.nojekyll"

TMP="$ROOT/.deploy-tmp"
if [ ! -d "$TMP/.git" ]; then
  rm -rf "$TMP"
  mkdir -p "$TMP"
  git -C "$TMP" init -q
  git -C "$TMP" remote add origin "$REPO_URL"
fi

if git -C "$TMP" fetch --depth 1 --filter=blob:none origin "$BRANCH" >/dev/null 2>&1; then
  PARENT="$(git -C "$TMP" rev-parse FETCH_HEAD)"
else
  PARENT=""
fi

cd "$TMP"
REL="$(realpath --relative-to="$PWD" "$DIR")"
git read-tree --empty
git --work-tree="$REL" add -A .
TREE="$(git write-tree)"

if [ -n "$PARENT" ] && [ "$(git rev-parse "$PARENT^{tree}")" = "$TREE" ]; then
  echo "内容无变化，跳过发布"
  exit 0
fi

if [ -n "$PARENT" ]; then
  COMMIT="$(git -c user.name=pages-bot -c user.email=pages-bot@local commit-tree "$TREE" -p "$PARENT" -m "deploy: publish site")"
else
  COMMIT="$(git -c user.name=pages-bot -c user.email=pages-bot@local commit-tree "$TREE" -m "deploy: publish site")"
fi

git push origin "$COMMIT:refs/heads/$BRANCH"
echo "已发布 $BRANCH"