# 이 폴더를 다른 컴퓨터로 가져가기 좋게 바탕화면에 복사 — "가져갈 폴더 만들기.bat"이 실행함
# (필요 없는 임시 파일·캐시는 빼고, 아직 안 올린 작업·Git 기록·테스트 데이터는 그대로 담음)
$root = Split-Path -Parent $PSScriptRoot
$dst = Join-Path ([Environment]::GetFolderPath('Desktop')) '김치복 홈페이지 (가져갈 것)'
Write-Host '가져갈 폴더를 만드는 중이에요... (1~3분)' -ForegroundColor Yellow
robocopy $root $dst /MIR /R:1 /W:1 /NFL /NDL /NJH /NP `
  /XD (Join-Path $root 'node_modules') (Join-Path $root 'game-worker\node_modules') (Join-Path $root 'worker\node_modules') `
      (Join-Path $root 'game-worker\.wrangler\tmp') (Join-Path $root 'worker\.wrangler\tmp') `
  /XF *.log Thumbs.db .DS_Store | Out-Null
if ($LASTEXITCODE -lt 8) {
  $mb = [math]::Round(((Get-ChildItem $dst -Recurse -Force -File | Measure-Object Length -Sum).Sum) / 1MB)
  Write-Host ''
  Write-Host "다 됐어요! 바탕화면의 '김치복 홈페이지 (가져갈 것)' 폴더 ($mb MB)" -ForegroundColor Green
  Write-Host '1. 이 폴더를 USB(또는 구글 드라이브 등)에 통째로 복사'
  Write-Host "2. 사무실 컴퓨터 바탕화면에 붙여 넣고 이름을 '김치복 홈페이지'로 바꾸기"
  Write-Host "3. 그 폴더 안의 '새 컴퓨터 세팅.bat' 더블클릭"
} else { Write-Host "복사 중 오류가 났어요 (robocopy 코드 $LASTEXITCODE). 이 창을 Claude에게 보여 주세요." -ForegroundColor Red }
Write-Host ''
Read-Host '엔터를 누르면 닫혀요'
