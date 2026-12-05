set -e
cd offline/desktop
rm -rf www release
cp -r ../../immortalityidle.github.io/build/browser www
echo 'www 已刷新:' $(du -sh www | cut -f1)
npx electron-builder --win --x64 2>&1 | tail -25