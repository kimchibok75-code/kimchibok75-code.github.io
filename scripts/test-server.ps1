# 치복 온라인 테스트 서버 켜기 (이 컴퓨터 안에서만, 진짜 서버와 따로)
# 2026-11-23 사용자: 서버 창 2개가 거슬림 → 창 없이(숨김) 켜고, 끌 때는 '테스트 서버 끄기.bat'. 서버가 찍는 글은 %TEMP%\chibok-test-*.log 에 남김
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent $PSScriptRoot
$env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') + ';C:\Program Files\nodejs'   # 2026-11-23 막 설치한 컴퓨터에서도 node를 찾게
function Test-Port($p) { $c = New-Object Net.Sockets.TcpClient; try { $c.Connect('127.0.0.1', $p); $true } catch { $false } finally { $c.Close() } }
$logW = Join-Path $env:TEMP 'chibok-test-web.log'; $logG = Join-Path $env:TEMP 'chibok-test-game.log'

Write-Host '치복 온라인 테스트 서버를 켜는 중이에요...' -ForegroundColor Yellow
if (-not (Test-Port 5173)) {
  Start-Process powershell -WindowStyle Hidden -WorkingDirectory $root -ArgumentList '-NoProfile', '-Command', "`$host.UI.RawUI.WindowTitle = '테스트 - 화면'; node scripts/serve.mjs *> '$logW'"
}
if (-not (Test-Port 8787)) {
  Start-Process powershell -WindowStyle Hidden -WorkingDirectory (Join-Path $root 'game-worker') -ArgumentList '-NoProfile', '-Command', "`$host.UI.RawUI.WindowTitle = '테스트 - 게임 서버'; while (`$true) { Get-Process workerd -ErrorAction SilentlyContinue | Stop-Process -Force; npx --yes wrangler@4.45.0 dev --local --port 8787 *>> '$logG'; Start-Sleep 3 }"   # 2026-11-22 꺼지면 저절로 다시 켬
}
$ok = $false
for ($i = 0; $i -lt 90; $i++) {
  try { if ((Invoke-WebRequest 'http://127.0.0.1:8787/api/health' -UseBasicParsing -TimeoutSec 5).StatusCode -eq 200 -and (Test-Port 5173)) { $ok = $true; break } } catch {}
  Start-Sleep -Seconds 1
}
if (-not $ok) { Write-Host "서버가 켜지지 않았어요. Claude에게 '테스트 서버가 안 켜져'라고 말해 주세요. (기록: $logG)" -ForegroundColor Red; Read-Host '엔터를 누르면 닫혀요'; exit }

$url = 'http://localhost:5173/game.html?api=http://localhost:8787'   # 2026-12-02 본 서버 테스트 (생활 표시 없앰)
$chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($chrome) { Start-Process $chrome -ArgumentList "--app=$url", "--user-data-dir=$env:LOCALAPPDATA\ChibokTownLifeTest", '--window-size=1500,900' } else { Start-Process $url }
Write-Host "열렸어요! 서버는 화면에 안 보이게 켜져 있어요. 끌 때는 '테스트 서버 끄기.bat'을 더블클릭하세요." -ForegroundColor Green
Start-Sleep -Seconds 4
