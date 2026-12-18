set -e
rm -rf .upstream-cur && mkdir -p .upstream-cur
GH=/c/Users/Administrator/.workbuddy/connectors/github-cli/bin/gh.exe
while IFS= read -r f; do
  out=".upstream-cur/$(echo "$f" | tr '/' '_')"
  "$GH" api "repos/immortalityidle/immortalityidle.github.io/contents/$f?ref=0f2af95f" -H 'Accept: application/vnd.github.raw' > "$out"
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
grep '^--- a/' patch/zh-localization.patch
grep -c '^+' patch/zh-localization.patch