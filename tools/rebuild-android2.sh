set -e
DIR=$(dirname $(ls ~/.gradle/wrapper/dists/gradle-8.11.1-all/*/*.part | head -1))
echo "dist dir: $DIR"
rm -f "$DIR"/*.part "$DIR"/*.lck
curl -fL --retry 6 --retry-all-errors --max-time 900 -o "$DIR/gradle-8.11.1-all.zip" https://mirrors.cloud.tencent.com/gradle/gradle-8.11.1-all.zip
ls -lh "$DIR"/gradle-8.11.1-all.zip
touch "$DIR/gradle-8.11.1-all.zip.ok"
cd offline/mobile/android
./gradlew assembleRelease --console=plain 2>&1 | tail -15
ls -lh app/build/outputs/apk/release/*.apk