set -e
cd offline/mobile
rm -rf www
cp -r ../../immortalityidle.github.io/build/browser www
echo 'www 已刷新:' $(du -sh www | cut -f1)
npx cap sync android 2>&1 | tail -8
cd android
./gradlew assembleRelease --console=plain 2>&1 | tail -12
ls -lh app/build/outputs/apk/release/*.apk