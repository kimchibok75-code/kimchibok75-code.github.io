#!/usr/bin/env bash
# 부하 시험 실행 (2026-11-25): bash game-worker/test/life-stress.sh <빈 폴더> [동시 수들] [초]
set -u
SC="${1:?사본 폴더}"; GW="$(cd "$(dirname "$0")/.." && pwd)"; P=8791
rm -rf "$SC" && mkdir -p "$SC" && cp -r "$GW/.wrangler/state" "$SC/state"
DB=$(ls -S "$SC"/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite | head -1)
node "$GW/scripts/life-fixtures.mjs" "$DB" > /dev/null
node -e "const {DatabaseSync}=require('node:sqlite');const d=new DatabaseSync(process.argv[1]);for(const t of ['mk_listing','mk_mail','mk_ledger','mk_req','mk_items','mk_npc'])d.exec('DELETE FROM '+t);" "$DB"
( cd "$GW" && npx --yes wrangler@4.45.0 dev --local --port $P --persist-to "$SC/state" > "$SC/w.log" 2>&1 ) &
for i in $(seq 1 90); do grep -q "Ready on" "$SC/w.log" 2>/dev/null && break; sleep 1; done
node "$GW/test/life-stress.mjs" http://127.0.0.1:$P "$DB" "${2:-5,10,20,30,50}" "${3:-20}"; A=$?
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -match 'port $P' } | ForEach-Object { try { Stop-Process -Id \$_.ProcessId -Force -ErrorAction Stop } catch {} }" > /dev/null 2>&1
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -match 'persist-to' -and \$_.CommandLine -match 'stress' } | ForEach-Object { try { Stop-Process -Id \$_.ProcessId -Force -ErrorAction Stop } catch {} }" > /dev/null 2>&1
exit $A
