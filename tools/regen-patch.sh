set -e
rm -rf .upstream-cur && mkdir -p .upstream-cur
BASE=https://raw.githubusercontent.com/immortalityidle/immortalityidle.github.io/24e5758e
while IFS= read -r f; do
  out=".upstream-cur/$(echo "$f" | tr '/' '_')"
  curl -fsSL --retry 5 --retry-all-errors --max-time 60 "$BASE/$f" -o "$out"
done < tools/patched-files.txt
: > patch/zh-localization.patch
while IFS= read -r f; do
  old=".upstream-cur/$(echo "$f" | tr '/' '_')"
  if ! diff -q "$old" "immortalityidle.github.io/$f" >/dev/null; then
    diff -u --label "a/$f" --label "b/$f" "$old" "immortalityidle.github.io/$f" >> patch/zh-localization.patch || true
  fi
done < tools/patched-files.txt
echo '补丁行数:'; wc -l < patch/zh-localization.patch
echo '涉及文件:'; grep -c '^--- a/' patch/zh-localization.patch