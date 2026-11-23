# 새 컴퓨터(사무실 등)에서 김치복 홈페이지 작업 준비 — "새 컴퓨터 세팅.bat"이 실행함
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
function Refresh-Path { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') + ';C:\Program Files\Git\cmd;C:\Program Files\GitHub CLI;C:\Program Files\nodejs' }
function Has($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }
function Ok($t) { Write-Host "  [OK] $t" -ForegroundColor Green }
function Bad($t) { Write-Host "  [없음] $t" -ForegroundColor Red }
function PyOk { try { $v = & python --version 2>&1; return ($LASTEXITCODE -eq 0 -and "$v" -match 'Python 3') } catch { return $false } }
Refresh-Path

Write-Host ''
Write-Host '=== 김치복 홈페이지 · 새 컴퓨터 세팅 ===' -ForegroundColor Yellow
Write-Host "폴더: $root"
Write-Host ''

# 1) 프로그램 확인
$need = @()
Write-Host '1. 필요한 프로그램 확인' -ForegroundColor Cyan
if (Has git) { Ok ("Git  " + (git --version)) } else { Bad 'Git (필수: 저장·배포)'; $need += @{ n = 'Git'; id = 'Git.Git' } }
if (Has node) { Ok ("Node.js  " + (node --version)) } else { Bad 'Node.js (필수: 미리보기·테스트 서버·배포)'; $need += @{ n = 'Node.js'; id = 'OpenJS.NodeJS.LTS' } }
if (Has gh) { Ok 'GitHub CLI' } else { Bad 'GitHub CLI (배포 확인용, 있으면 좋음)'; $need += @{ n = 'GitHub CLI'; id = 'GitHub.cli' } }
if (PyOk) { Ok ("Python  " + (python --version 2>&1)) } else { Bad 'Python (그림 정리 스크립트용, 있으면 좋음)'; $need += @{ n = 'Python'; id = 'Python.Python.3.13' } }
$chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($chrome) { Ok 'Chrome' } else { Bad 'Chrome (테스트 서버 창용, 없으면 기본 브라우저로 열림)'; $need += @{ n = 'Chrome'; id = 'Google.Chrome' } }

if ($need.Count -gt 0) {
  Write-Host ''
  if (Has winget) {
    $names = ($need | ForEach-Object { $_.n }) -join ', '
    $a = Read-Host "없는 프로그램($names)을 지금 설치할까요? (Y = 설치 / 엔터 = 건너뛰기)"
    if ($a -match '^[Yy]') {
      foreach ($p in $need) {
        Write-Host "  → $($p.n) 설치 중... (설치 허용 창이 뜨면 '예'를 눌러 주세요)" -ForegroundColor Yellow
        winget install --id $p.id -e --accept-package-agreements --accept-source-agreements
      }
      Refresh-Path
    }
  } else {
    Write-Host '  winget이 없어서 직접 설치해야 해요:' -ForegroundColor Yellow
    Write-Host '   Git: https://git-scm.com  /  Node.js(LTS): https://nodejs.org  /  GitHub CLI: https://cli.github.com  /  Python: https://python.org'
  }
}

# 2) 파이썬 부품 (그림 정리 스크립트용)
Write-Host ''
Write-Host '2. 파이썬 부품 (Pillow, numpy, pymupdf, openpyxl)' -ForegroundColor Cyan
if (PyOk) {
  & python -c "import PIL, numpy, fitz, openpyxl" 2>$null
  if ($LASTEXITCODE -eq 0) { Ok '이미 있음' } else {
    & python -m pip install --user --quiet pillow numpy pymupdf openpyxl
    if ($LASTEXITCODE -eq 0) { Ok '설치함' } else { Bad '설치 실패 (Claude에게 이 창을 보여 주세요)' }
  }
} else { Write-Host '  Python이 없어서 건너뜀 (Python 설치 후 이 세팅을 다시 실행하세요)' -ForegroundColor DarkGray }

# 3) Git 폴더 확인
Write-Host ''
Write-Host '3. Git 저장소 확인' -ForegroundColor Cyan
if (Has git) {
  $p = ($root -replace '\\', '/')
  git config --global --get-all safe.directory 2>$null | Out-Null
  if (-not ((git config --global --get-all safe.directory 2>$null) -contains $p)) { git config --global --add safe.directory $p }
  git config --global core.quotepath false
  $s = git status --short 2>&1
  if ($LASTEXITCODE -eq 0) {
    Ok ("브랜치: " + (git branch --show-current) + " / 아직 안 올린 변경: " + (@($s | Where-Object { $_ }).Count) + "개")
  } else { Bad "git status 실패: $s" }
} else { Write-Host '  Git이 없어서 건너뜀' -ForegroundColor DarkGray }

# 4) 로그인 상태
Write-Host ''
Write-Host '4. 로그인 상태' -ForegroundColor Cyan
if (Has gh) {
  gh auth status 2>$null | Out-Null
  if ($LASTEXITCODE -eq 0) { Ok 'GitHub CLI 로그인됨' } else { Write-Host '  [해야 할 일] GitHub CLI 로그인: 이 창이 닫힌 뒤 PowerShell에서  gh auth login  → GitHub.com → HTTPS → Login with a web browser' -ForegroundColor Yellow }
}
Write-Host '  · Cloudflare(게임 서버 배포·테스트 데이터 복사)는 처음 필요할 때 Claude가 안내해요 (브라우저에서 직접 허용)' -ForegroundColor DarkGray

Write-Host ''
Write-Host '=== 끝! ===' -ForegroundColor Green
Write-Host '이제 Claude 데스크톱 앱 → Code 탭 → 폴더로 이 폴더를 고르고 "이어서 작업하자"라고 말하면 돼요.'
Write-Host '(새로 설치한 프로그램이 있으면 Claude 앱을 한 번 껐다 켜 주세요)'
Write-Host ''
Read-Host '엔터를 누르면 닫혀요'
