<#
  把汉化层应用到 Immortality Idle 2 克隆。
  用法：
    .\scripts\apply.ps1 -Repo "D:\path\immortalityidle.github.io"
    .\scripts\apply.ps1 -Repo ".." -Dist "dist" -NoPatch
#>
param(
  [string]$Repo = "immortalityidle.github.io",
  [string]$Dist = "dist",
  [switch]$NoPatch
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$nl = [Environment]::NewLine

function Resolve-Path2($p) {
  if (Test-Path $p) { return (Resolve-Path $p).Path }
  $alt = Join-Path $root $p
  if (Test-Path $alt) { return (Resolve-Path $alt).Path }
  throw "路径不存在：$p"
}

$repoPath = Resolve-Path2 $Repo
$distPath = Resolve-Path2 $Dist
Write-Host "目标克隆：$repoPath"
Write-Host "资源目录：$distPath"

$zhDir = Join-Path $repoPath "src/assets/zh"
New-Item -ItemType Directory -Force -Path $zhDir | Out-Null

foreach ($f in @("zh-dict.js", "zh-overlay.js")) {
  $src = Join-Path $distPath $f
  if (-not (Test-Path $src)) { throw "缺少产物：$src" }
  Copy-Item $src (Join-Path $zhDir $f) -Force
  Write-Host "  已复制 $f"
}

if (-not $NoPatch) {
  $patch = Join-Path $root "patch/zh-localization.patch"
  if (Test-Path $patch) {
    Push-Location $repoPath
    try {
      git rev-parse --is-inside-work-tree 2>$null | Out-Null
      if ($LASTEXITCODE -eq 0) {
        git apply --3way $patch
        if ($LASTEXITCODE -ne 0) {
          Write-Warning "补丁未完全应用（可能已应用过），请手动核对选项面板与 index.html。"
        } else {
          Write-Host "  已应用源码补丁"
        }
      } else {
        Write-Warning "目标不是 git 仓库，跳过补丁（请手动添加选项开关）"
      }
    } finally { Pop-Location }
  }
}

$index = Join-Path $repoPath "src/index.html"
if (Test-Path $index) {
  $html = Get-Content $index -Raw
  if ($html -notmatch "assets/zh/zh-dict") {
    $inject = '  <script src="assets/zh/zh-dict.js"></script>' + $nl + '  <script src="assets/zh/zh-overlay.js"></script>' + $nl + '</body>'
    $html = $html -replace "</body>", $inject
    Set-Content -Path $index -Value $html -NoNewline
    Write-Host "  已向 index.html 注入脚本标签"
  } else {
    Write-Host "  index.html 已含脚本标签"
  }
}

Write-Host ""
Write-Host "完成。启动："
Write-Host "  cd $repoPath"
Write-Host "  npm install; npx ng serve --port 4200 --host localhost"
Write-Host "访问 http://localhost:4200/ （必须 localhost，127.0.0.1 会导致存档失败）"