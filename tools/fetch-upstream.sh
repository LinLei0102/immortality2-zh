set -e
cd immortalityidle.github.io
GH=/c/Users/Administrator/.workbuddy/connectors/github-cli/bin/gh.exe
fail=0
while IFS= read -r f; do
  [ -z "$f" ] && continue
  mkdir -p "$(dirname "$f")"
  if "$GH" api "repos/immortalityidle/immortalityidle.github.io/contents/$f?ref=0f2af95f" -H 'Accept: application/vnd.github.raw' > "$f.tmp" 2>/dev/null && [ -s "$f.tmp" ]; then
    mv "$f.tmp" "$f"
    printf '%8s  %s\n' "$(wc -c < "$f")" "$f"
  else
    echo "失败 $f"; rm -f "$f.tmp"; fail=1
  fi
done < ../tools/upstream-new-files.txt
echo EXIT=$fail