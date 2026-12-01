#!/usr/bin/env bash
# 把汉化层应用到 Immortality Idle 2 克隆
# 用法: ./scripts/apply.sh [克隆路径] [产物目录]
set -euo pipefail

REPO="${1:-immortalityidle.github.io}"
DIST="${2:-dist}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

[ -d "$REPO" ] || REPO="$ROOT/$REPO"
[ -d "$DIST" ] || DIST="$ROOT/$DIST"
[ -d "$REPO" ] || { echo "目标克隆不存在: $REPO" >&2; exit 1; }
[ -d "$DIST" ] || { echo "产物目录不存在: $DIST" >&2; exit 1; }

echo "目标克隆: $REPO"
mkdir -p "$REPO/src/assets/zh"
cp "$DIST/zh-dict.js" "$DIST/zh-overlay.js" "$REPO/src/assets/zh/"
echo "  已复制 zh-dict.js / zh-overlay.js"

PATCH="$ROOT/patch/zh-localization.patch"
if [ -f "$PATCH" ]; then
  if git -C "$REPO" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    if git -C "$REPO" apply --3way "$PATCH" 2>/dev/null; then
      echo "  已应用源码补丁"
    else
      echo "  补丁未应用（可能已应用过），请手动核对选项面板与 index.html"
    fi
  elif command -v patch >/dev/null 2>&1; then
    # 没有 .git（例如精简过的本地副本）时用 patch 兜底
    if ( cd "$REPO" && patch -p1 --forward --silent < "$PATCH" ); then
      echo "  已用 patch 应用源码补丁"
    else
      echo "  补丁未应用（可能已应用过）"
    fi
  else
    echo "  目标不是 git 仓库且系统无 patch 命令，跳过补丁"
  fi
fi

INDEX="$REPO/src/index.html"
if [ -f "$INDEX" ] && ! grep -q "assets/zh/zh-dict.js" "$INDEX"; then
  node - "$INDEX" <<'NODE'
const fs = require('node:fs');
const p = process.argv[2];
let s = fs.readFileSync(p, 'utf8');
const inject = '  <script src="assets/zh/zh-dict.js"></script>\n  <script src="assets/zh/zh-overlay.js"></script>\n</body>';
s = s.replace('</body>', inject);
fs.writeFileSync(p, s);
NODE
  echo "  已向 index.html 注入脚本标签"
fi

echo ""
echo "完成。启动："
echo "  cd $REPO"
echo "  npm install && npx ng serve --port 4200 --host localhost"
echo "访问 http://localhost:4200/ （必须 localhost）"