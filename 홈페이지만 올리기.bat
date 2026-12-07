@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo 홈페이지만 Cloudflare에 올려요 (게임 파일은 지금 서버 것 그대로 = 게임 새로 고침 없음)
node scripts\deploy-site.mjs --site
pause
