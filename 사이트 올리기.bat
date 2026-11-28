@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo 사이트를 Cloudflare에 올려요 (마지막 커밋 기준)
node scripts\deploy-site.mjs
pause
