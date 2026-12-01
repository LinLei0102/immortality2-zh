<#
  把生产构建产物发布到 GitHub Pages（推到目标仓库的 gh-pages 分支）。
  用法：
    .\scripts\publish-pages.ps1 -RepoUrl git@github.com:<账号>/immortality2-zh.git
  前置：先构建（在游戏克隆内）
    npx ng build --configuration production --base-href ./
#>
param(
  [Parameter(Mandatory=$true)][string]$RepoUrl,
  [string]$Branch = "gh-pages",
  [string]$Dir = "immortalityidle.github.io/build/browser",
  [string]$Message = "deploy: publish site"
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
if (-not (Test-Path $Dir)) { $Dir = Join-Path $root $Dir }
if (-not (Test-Path $Dir)) { throw "构建产物不存在：$Dir（请先运行 ng build）" }

$tmp = Join-Path $root ".deploy-tmp"
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Force -Path $tmp | Out-Null

Write-Host "复制产物：$Dir → $tmp"
Copy-Item (Join-Path $Dir "*") $tmp -Recurse -Force
New-Item -ItemType File -Force -Path (Join-Path $tmp ".nojekyll") | Out-Null

Push-Location $tmp
try {
  git init -q
  git checkout -q -b $Branch
  git add -A
  git -c user.name="pages-bot" -c user.email="pages-bot@local" commit -q -m $Message
  git remote add origin $RepoUrl
  git push -f origin $Branch
  Write-Host ""
  Write-Host "已推送 $Branch 分支。到仓库 Settings → Pages 选择该分支（目录 /）即可。"
} finally {
  Pop-Location
}