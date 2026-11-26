# 치복 온라인 테스트 서버 끄기 (2026-11-23): 숨김으로 켠 화면 서버(serve.mjs)·게임 서버(wrangler dev)와 그걸 돌리던 powershell을 끔
# 이 프로젝트의 테스트 서버만 끔 (다른 node 프로그램은 건드리지 않음)
$ErrorActionPreference = 'SilentlyContinue'
$P = Get-CimInstance Win32_Process
$kill = $P | Where-Object {
  ($_.Name -eq 'powershell.exe' -and $_.CommandLine -match "테스트 - (화면|게임 서버)") -or
  ($_.Name -eq 'node.exe' -and $_.CommandLine -match 'serve\.mjs|wrangler') -or
  $_.Name -eq 'workerd.exe'
}
foreach ($p in $kill) { Stop-Process -Id $p.ProcessId -Force }
Write-Host ("테스트 서버를 껐어요. ({0}개 정리)" -f @($kill).Count) -ForegroundColor Green
Start-Sleep -Seconds 2
