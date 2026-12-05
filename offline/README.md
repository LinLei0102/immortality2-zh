# 离线版打包（Windows exe / Android apk）

把 `immortalityidle.github.io/build/browser` 的整站产物套进原生外壳，得到两份可离线运行的分发包：

| 目录 | 外壳 | 产物 |
|---|---|---|
| `desktop/` | Electron 33 + 自定义 `app://` 协议 | Windows x64 安装包（NSIS，约 252 MB） |
| `mobile/` | Capacitor 7 + WebView（本地资源） | Android apk（约 185 MB） |

> 前置：先构建出 `immortalityidle.github.io/build/browser`。
> 本目录**不包含**游戏本体与构建产物，全部由脚本生成（`offline/dist/` 与各 `www/` 已在 `.gitignore` 中）。

---

## 一键重建（推荐）

在 `immortalityidle.github.io/` 目录下：

```bash
npm run zh:release      # = 词典 → 生产构建 → 发布 Pages → 重打 exe + apk
```

或单独跑：

| 命令 | 作用 |
|---|---|
| `npm run zh:dict` | 由 `tools/zh/*.json` 重建 `zh-dict.js` 并同步 overlay |
| `npm run zh:build` | `ng build --configuration production --base-href ./`（不触发上游的 `prebuild` 版本自增） |
| `npm run zh:pages` | 增量发布到 `gh-pages`（树未变化时自动跳过） |
| `npm run zh:offline` | 重建 `offline/dist/` 下的 exe + apk 并生成 `SHA256SUMS.txt` |
| `npm run zh:upload` | `gh release upload v<版本>-zh offline/dist/* --clobber` |

底层脚本是 `tools/rebuild-offline.sh`，它做三件事：刷新两个 `www/` → `electron-builder --win --x64` → `cap sync` + `gradlew assembleRelease --offline`，最后归档并用 `sha256sum` 记账。

---

## 两个已知坑（已在仓库里修好）

1. **Gradle 分发下载被重置**：`~/.gradle/wrapper/dists/gradle-8.11.1-all/…` 可能只剩 `.part`，构建会静默卡住。
   处理：从 `https://mirrors.cloud.tencent.com/gradle/gradle-8.11.1-all.zip` 下载完整 zip 放进同一目录，`touch gradle-8.11.1-all.zip.ok` 后重跑（脚本已用 `--offline` 构建）。
2. **中文路径被拒**：报 `Your project path contains non-ASCII characters`。`android/gradle.properties` 里必须有 `android.overridePathCheck=true`。

---

## Windows：Electron

```bash
cd offline/desktop
npm install                     # 安装 electron / electron-builder
bash ../scripts/build-desktop.sh   # 生成 www、app、payload 并调用 makensis 打包
```

脚本做四件事：

1. `build/browser` → `desktop/www`（整站静态资源，186 MB，含音乐与图片）
2. `main.js / preload.js / package.json` + `www` → `desktop/app`（Electron 的 app 目录）
3. `node_modules/electron/dist` → `payload/runtime`，`app` → `payload/app`
4. `makensis installer.nsi` → `release/ImmortalityIdle2-zh-<版本>-setup.exe`

安装包会装到 `%LOCALAPPDATA%\Programs\ImmortalityIdle2-zh`，快捷方式的命令行是
`runtime\electron.exe "<安装目录>\app"`——**必须带 app 目录参数**：Electron 的“打包模式”
（`resources\app`）在部分 Windows 11 预览版上会在 browser 进程初始化阶段直接崩溃（0x80000003），
而显式传 app 路径走的是开发模式加载路径，实测稳定。

### 外壳做了什么

- `main.js` 注册 `app://game` 自定义协议（standard + secure + 支持 fetch/range），把整站挂上去，
  于是 `localStorage` 有稳定的 origin（存档不会因为端口变化而丢）。
- 静态服务自己实现 Range/206（音乐拖动进度条）、MIME 表、目录穿越防护。
- 单实例锁、外链走系统浏览器、菜单（重载 / 缩放 / 全屏 / 开发者工具 / 导出存档目录）。
- `SMOKE_TEST=1` 启动时会把页面状态写进 `smoke-out.txt`（标题、中文占比、localStorage 读写），
  用于打包后的自动化冒烟。

```bash
# 冒烟（会把结果写进 app/smoke-out.txt）
SMOKE_TEST=1 ./runtime/electron.exe app
```

## Android：Capacitor

```bash
cd offline/mobile
npm install
npx cap sync android        # 把 www 同步进 android/app/src/main/assets/public
cd android && ./gradlew assembleRelease
# 产物：android/app/build/outputs/apk/release/app-release.apk
```

已预置的改动（`android/` 目录已在仓库里，只忽略产物与 186 MB 的 `assets/public`）：

| 文件 | 改动 |
|---|---|
| `android/app/build.gradle` | `versionCode 20050` / `versionName 2.0.5`、读 `keystore.properties` 的 release 签名 |
| `android/app/src/main/AndroidManifest.xml` | `largeHeap` + `hardwareAccelerated`（110 MB 音乐 + 大量图片） |
| `res/values/strings.xml` | 应用名 `不朽放置2 汉化` |
| `res/mipmap-*` | 自适应图标（金环 + 不朽 II），由 `scripts/gen_app_assets.py` 生成 |
| `res/drawable*/splash.png` | 深色启动图，同脚本生成 |
| `android/gradle.properties` | `-Xmx4096m`、`android.overridePathCheck=true` |

### 签名

```bash
keytool -genkeypair -keystore offline/mobile/keystore/release.jks \
  -alias immortality2zh -keyalg RSA -keysize 2048 -validity 10950 \
  -storepass <你的口令> -keypass <你的口令> \
  -dname "CN=Immortality Idle 2 zh, OU=Fan Localization, O=LinLei0102, C=CN"
```

`android/keystore.properties`（**不入库**）：

```properties
storeFile=../../keystore/release.jks
storePassword=...
keyAlias=immortality2zh
keyPassword=...
```

> 升级必须沿用同一个 keystore，否则用户已装版本无法覆盖安装。

### 无 Android Studio 的构建环境

只需要四样东西：JDK 21、Gradle 8.11.1、Android SDK 的 `platform-tools`+`platforms;android-35`+`build-tools;35.0.0`。
把 SDK 解到任意目录，写 `android/local.properties` 的 `sdk.dir`，再导出：

```bash
export JAVA_HOME='C:\Program Files\Java\jdk-21.0.10'
export ANDROID_HOME=D:\android-sdk
export ANDROID_SDK_ROOT=D:\android-sdk
```

**项目路径必须是纯 ASCII**——AGP 检测到非 ASCII 路径会直接报错（`Your project path contains non-ASCII characters`），
所以从中文目录构建时，先把 `offline/mobile` 拷到 `D:\imm-apk` 之类的路径再跑 Gradle。

## 产物

```
offline/dist/
  ImmortalityIdle2-zh-2.0.5-win64-setup.exe   261 MB
  ImmortalityIdle2-zh-2.0.5-android.apk       185 MB
```

两个包都由 `scripts/gen_app_assets.py` 生成的同一套图标/启动图，共用同一份站点产物，
所以汉化内容与 Pages 在线版完全一致。
