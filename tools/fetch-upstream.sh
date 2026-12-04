set -e
cd immortalityidle.github.io
BASE=https://raw.githubusercontent.com/immortalityidle/immortalityidle.github.io/24e5758e
fail=0
while IFS= read -r f; do
  mkdir -p "$(dirname "$f")"
  if curl -fsSL --retry 5 --retry-delay 2 --retry-all-errors --max-time 60 "$BASE/$f" -o "$f.tmp"; then
    mv "$f.tmp" "$f"
    printf '%s  %s\n' "$(wc -c < "$f")" "$f"
  else
    echo "失败 $f"; fail=1
  fi
done < ../tools/upstream-files.txt
exit $fail