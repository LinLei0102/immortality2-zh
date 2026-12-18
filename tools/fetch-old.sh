set -e
mkdir -p .upstream-old
GH=/c/Users/Administrator/.workbuddy/connectors/github-cli/bin/gh.exe
grep '^src/' tools/upstream-new-files.txt | while IFS= read -r f; do
  [ -z "$f" ] && continue
  out=".upstream-old/$(echo "$f" | tr '/' '_')"
  "$GH" api "repos/immortalityidle/immortalityidle.github.io/contents/$f?ref=24e5758e" -H 'Accept: application/vnd.github.raw' > "$out" 2>/dev/null || echo "失败 $f"
done
ls .upstream-old | wc -l