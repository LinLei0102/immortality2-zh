set -e
mkdir -p .upstream-old
BASE=https://raw.githubusercontent.com/immortalityidle/immortalityidle.github.io/76fdb000
cd immortalityidle.github.io
tail -n +2 ../tools/upstream-files.txt | while IFS= read -r f; do
  out="../.upstream-old/$(echo "$f" | tr '/' '_')"
  curl -fsSL --retry 5 --retry-all-errors --max-time 60 "$BASE/$f" -o "$out" || echo "（新增文件，无旧版）$f"
done
cd ..
ls .upstream-old | wc -l