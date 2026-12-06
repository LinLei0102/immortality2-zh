# 不朽放置 2 简体中文汉化层（Immortality Idle 2 · zh-CN Overlay）

> **在线试玩：<https://linlei0102.github.io/immortality2-zh/>**（GitHub Pages 托管，打开即玩，无需安装）

面向 **[Immortality Idle 2](https://immortalityidle.github.io/)**（v2.0.5）的简体中文汉化层。
采用**运行时 DOM 覆盖**方案：不修改游戏逻辑，只在页面上叠加一层翻译引擎，可在游戏内 **选项 → 简体中文界面** 随时开关。

> 本仓库只包含汉化层、词典与构建脚本，**不包含游戏本体**。游戏版权归原作者所有。

---

## 一键发布（在线 + 离线）

在 `immortalityidle.github.io/` 里执行：

```bash
npm run zh:release     # 词典 → 生产构建 → 发布 gh-pages → 重打 exe/apk
npm run zh:upload      # 把 offline/dist/* 传上 GitHub Release（--clobber 覆盖同名资产）
```

| 子命令 | 作用 |
|---|---|
| `zh:dict` | 由 `tools/zh/*.json` 重建词典并同步 runtime overlay |
| `zh:build` | 生产构建（`--base-href ./`，不触发上游 `prebuild` 的版本自增） |
| `zh:pages` | 增量发布 `gh-pages`（产物树未变时自动跳过） |
| `zh:offline` | 重打 Windows 安装包 + Android apk，生成 `SHA256SUMS.txt` |
| `zh:upload` | 上传离线包到 `v<版本>-zh` Release |

离线打包细节与已知坑见 [`offline/README.md`](offline/README.md)。

---
## 离线版下载（Windows / Android）

不想开浏览器、想断网也能玩的话，这里有两个打包好的离线外壳，内容和在线版完全一致（最近同步：2026-12-05 20:30）：

| 平台 | 文件 | 体积 | 说明 |
|---|---|---|---|
| Windows 10/11 x64 | `ImmortalityIdle2-zh-2.0.5-win64-setup.exe` | 261 MB | Electron 安装包，带桌面快捷方式，可一键卸载 |
| Android 7.0+ | `ImmortalityIdle2-zh-2.0.5-android.apk` | 185 MB | Capacitor 独立应用，资源全内置，自签可直接安装 |

**下载地址**：<https://github.com/LinLei0102/immortality2-zh/releases/latest>

- Windows：装完双击桌面「不朽放置2 汉化」。存档在 `%APPDATA%\immortality-idle-2-zh`。
- Android：允许「安装未知来源应用」即可；仅申请 INTERNET 权限（Capacitor 本地资源加载用）。
- 打包流程与定制点见 [`offline/README.md`](offline/README.md)。

---

## 效果概览

| 指标 | 数值 |
|---|---|
| 词典条目 | 9389 条（含 `<br>` 分段、压平、首字母/全词大写、标签去冒号等自动别名） |
| 正则模板 | 476 条（58 条日志骨架 + 61 条敌人品质 + 界面与数值模板） |
| 覆盖范围 | 全部面板、模态框、tooltip、日志、剧情、成就、商店、战斗、飞升、转世摘要 |
| 人名音译 | 追随者 996 个名字（规则音译 + 常见名人工定译，如 `Khadija → 哈蒂佳`、`Abdullah → 阿卜杜拉`） |
| 保留原文 | `Discord`、`github`、曲名、Material 图标连字、`REBIRTH`/`RESET` 等输入关键词 |

## 截图

| 选项面板（语言开关在首行） | 提示框 | 教程 |
|---|---|---|
| ![](docs/cover-options.png) | ![](docs/cover-tooltip.png) | ![](docs/cover-tutorial.png) |

---
## 在线托管（GitHub Pages）

汉化版可以整站托管，玩家直接在线游玩，无需安装。

### 1. 生产构建

```bash
cd immortalityidle.github.io
npx ng build --configuration production --base-href ./
# 产物：immortalityidle.github.io/build/browser（约 375 MB）
```

> `--base-href ./` 是必须的：GitHub Pages 站点位于 `/<仓库名>/` 子路径下，绝对路径会 404。

### 2. 新建空仓库并推送产物

在 GitHub 建一个空仓库（不要初始化 README），然后：

```powershell
.\scripts\publish-pages.ps1 -RepoUrl git@github.com:<你的账号>/immortality2-zh.git
```

```bash
# 或 bash
./scripts/publish-pages.sh git@github.com:<你的账号>/immortality2-zh.git
```

脚本会把 `build/browser` 复制到临时目录、补上 `.nojekyll`、提交并**强推**到目标仓库的 `gh-pages` 分支。

### 3. 开启 Pages

仓库 **Settings → Pages** → Source 选 `Deploy from a branch` → 分支 `gh-pages` / 目录 `/` → 保存。
几分钟后访问：

```
https://<你的账号>.github.io/<仓库名>/
```

### 托管须知

| 项目 | 说明 |
|---|---|
| 体积 | 约 375 MB（图片 263 MB + 音乐 110 MB + 代码 ~1 MB）。首次推送较慢；GitHub 单文件上限 100 MB、仓库建议 < 1 GB |
| 想更小 | 删除 `assets/music`（省 110 MB，游戏静音运行）或压缩 `assets/images` |
| 存档隔离 | 游戏按 **host + 路径** 生成存档键（如 `...zh-<账号>-<仓库>`），与本地调试存档互不影响 |
| 防盗校验 | 原始游戏在非官方域名会 throw（"someone stole this game!"）导致无法存档；汉化版已改写为宽容处理 |
| 自定义域名 | Pages 支持绑定域名，绑定后存档键随域名变化，属于新档 |

---

## 目录结构

```
dist/                     可直接使用的产物（丢进游戏 assets/zh/ 即可）
  zh-dict.js              词典 + 模板（window.__ZH_DICT / __ZH_PATTERNS）
  zh-overlay.js           翻译引擎（DOM 覆盖 + MutationObserver + 周期兜底）
patch/
  zh-localization.patch   游戏源码改动补丁（选项开关 + 6 处界面文案）
scripts/
  apply.ps1 / apply.sh    一键把 dist + patch 应用到你的游戏克隆
tools/
  zh/                     词典源分片（manifest 对位）+ 正则模板 + 日志骨架
  pending/                对齐基准清单（冻结，勿改）
  build-dict.mjs          构建：分片 + 别名展开 + 模板 → zh-dict.js
  sync-overlay.mjs        同步引擎并给 index.html 打版本参数（防缓存）
  gaps*.mjs               各类缺口扫描器（见下）
  zh-overlay.src.js       引擎源码（唯一真源）
汉化说明.md                技术细节与踩坑记录
```

---

## 快速使用

### 方式 A：直接套到自己的克隆（推荐）

```bash
git clone https://github.com/immortalityidle/immortalityidle.github.io.git
cd immortalityidle.github.io

# 1) 放入汉化资源
mkdir -p src/assets/zh
cp ../dist/zh-dict.js ../dist/zh-overlay.js src/assets/zh/

# 2) 打补丁（选项面板开关 + 界面文案）
git apply ../patch/zh-localization.patch

# 3) 在 src/index.html 的 </body> 前加入两行
#    <script src="assets/zh/zh-dict.js"></script>
#    <script src="assets/zh/zh-overlay.js"></script>

npm install
npx ng serve --port 4200 --host localhost
```

打开 **http://localhost:4200/**（必须是 `localhost`，游戏会校验主机名，用 `127.0.0.1` 会导致存档写入失败）。

### 方式 B：从词典源重新构建

```bash
node tools/build-dict.mjs     # 分片 → immortalityidle.github.io/src/assets/zh/zh-dict.js
node tools/sync-overlay.mjs   # 引擎同步 + index.html 版本参数
```

---

## 检查工具

```bash
node tools/gaps.mjs              # 模板插值 / tooltip 属性 / 纯静态文本 / <br> 分段 / 日志骨架
node tools/gaps-logs.mjs         # log() / injury() / fullLog() 三入口的静态与拼接缺口
node tools/gaps-ts-literals.mjs  # TS 字符串字面量（长句 / 名称）
node tools/gaps-itemnames.mjs    # 物品名（含家具、丹药、材料）
node tools/gaps-monsters.mjs     # 敌人与非玩家名称
node tools/gaps-tooltips.mjs     # 静态 tooltip 属性
node tools/gaps-consts.mjs       # 导出字符串常量（战斗效果、元素、形态）
node tools/check-icons.mjs       # 图标连字与词典冲突检查
```

浏览器端自检（需先启动 dev server）：

```js
window.__ZH_DICT['Wares']   // "货物" → 词典为最新
zhSweepNow()                // 强制整树重扫
zhReport()                  // 返回仍含英文的文本节点（含 tag / class）
```

---

## 本地目录瘦身（可选）

完整环境约 **3.2 GB**，其中真正需要长期保留的只有约 **380 MB**。可安全删除的内容与恢复方式：

| 目录 | 占用 | 说明 | 恢复方式 |
|---|---|---|---|
| `immortalityidle.github.io/docs/` | 1.1 GB | 游戏自带的成品站点副本（含 v1/old/experimental），构建用不到 | 重新 clone 即可 |
| `immortalityidle.github.io/node_modules/` | 526 MB | 构建依赖 | `npm install`（配合 `npm install-scripts approve esbuild @parcel/watcher lmdb msgpackr-extract nx` + `npm rebuild`） |
| `immortalityidle.github.io/.git/` | 462 MB | 游戏仓库历史 | `git clone --depth 1` 重新获取 |
| `immortalityidle.github.io/build/` | 375 MB | 生产构建产物 | `npx ng build --configuration production --base-href ./` |
| `.deploy-tmp/` | ~370 MB | 发布用临时工作副本 | 下次发布自动重建（`blob:none` 只取树对象，很快） |
| `tools/browser/node_modules/` | 33 MB | 浏览器自检脚本依赖 | `cd tools/browser && npm install` |
| `immortalityidle.github.io/.angular/` | 11 MB | 构建缓存 | 自动生成 |

```bash
# 一键瘦身（保留源码与词典）
rm -rf immortalityidle.github.io/{docs,node_modules,.git,build,.angular} \
       .deploy-tmp tools/browser/node_modules
```

> 删掉 `.git` 后 `apply.sh` 会自动改用 `patch -p1` 兜底；需要重新同步上游时用 `git clone --depth 1` 覆盖即可。

## 图片压缩（可选）

游戏素材共 603 张 PNG（260.9 MB）。用 **docsmall 的同款编码器**（其 web worker，档位 `normal`：JPEG/WebP 质量 0.75、PNG 调色板 128 色）在本地批量压缩：

```bash
cd tools/compress && npm i          # 仅需 puppeteer-core
node run.mjs --out compressed/images   # 全量压缩（约 20 秒）
node select.mjs                        # 按画质阈值筛选，输出 compressed/final
```

`select.mjs` 的质量门槛：**PSNR ≥ 30 dB 且体积必须变小**，否则保留原图。

| 指标 | 结果 |
|---|---|
| 压缩率 | 260.9 MB → **71.8 MB（-72.5%）** |
| 替换 | 446 张（平均 PSNR **39.7 dB**） |
| 保留原图 | 157 张（PNG 调色板化后变差或体积反而变大） |
| 线上验证 | `activities/alchemy0.png`：925,955 → **197,922** 字节 |

> 小图标（48×48 的物品图标）调色板化后损失明显（PSNR 25–28 dB），已被阈值拦下，保持原图。

## 已知边界

- **图标绝不翻译**：Material 图标用英文连字（`shield`、`store`）渲染，翻译会退化成文字。
- **原生弹窗按钮**（`confirm/alert/prompt` 的按钮）由浏览器渲染，无法汉化；对话框正文已翻译。
- **缓存**：`index.html` 里的脚本带 `?v=<时间戳>`，每次构建自动刷新；手动替换 `dist` 后请 `Ctrl+F5`。
- 游戏内数值可能为科学计数法（`1.80e+4 Taels`），模板已兼容。

---

## 致谢

- 游戏本体：[Immortality Idle 2](https://immortalityidle.github.io/)（作者 immortalityidle）
- 汉化层、词典与脚本：本项目贡献者

## 许可

- 本仓库的**代码与词典**采用 MIT 许可（见 `LICENSE`）。
- 游戏代码、文本与美术资源的版权归原作者，本仓库仅提供翻译覆盖层，不再分发游戏本体内容。
