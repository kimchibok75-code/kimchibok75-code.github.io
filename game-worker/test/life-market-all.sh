#!/usr/bin/env bash
# 경매장 · 제작 · 가구 · 요리 시험 전체 (2026-11-25): 사용자 테스트 DB 사본 → 시험 캐릭터 → 따로 띄운 서버(8791) → 기본 41개 + 보완 시험 → 서버 끄기
# 실행 (프로젝트 폴더, Git Bash): bash game-worker/test/life-market-all.sh <사본을 둘 빈 폴더>
set -u
SC="${1:?사본 폴더}"; GW="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$SC" && mkdir -p "$SC" && cp -r "$GW/.wrangler/state" "$SC/state"
DB=$(ls -S "$SC"/state/v3/d1/miniflare-D1DatabaseObject/*.sqlite | head -1)
node "$GW/scripts/life-fixtures.mjs" "$DB" > /dev/null
node -e "const {DatabaseSync}=require('node:sqlite');const d=new DatabaseSync(process.argv[1]);for(const t of ['mk_listing','mk_mail','mk_ledger','mk_req','mk_items','mk_npc'])d.exec('DELETE FROM '+t);" "$DB"
( cd "$GW" && npx --yes wrangler@4.45.0 dev --local --port 8791 --persist-to "$SC/state" > "$SC/w.log" 2>&1 ) &
for i in $(seq 1 90); do grep -q "Ready on" "$SC/w.log" 2>/dev/null && break; sleep 1; done
node "$GW/test/life-market-api.mjs" http://127.0.0.1:8791 > "$SC/t1.log"; A=$?; grep -v "^✅" "$SC/t1.log"; tail -1 "$SC/t1.log"
node "$GW/test/life-market-api2.mjs" http://127.0.0.1:8791 "$DB" > "$SC/t2.log"; B=$?; cat "$SC/t2.log"
node "$GW/test/life-craft-api.mjs" http://127.0.0.1:8791 "$DB" a; C1=$?
node "$GW/test/life-furn-api.mjs" http://127.0.0.1:8791 "$DB" a; F1=$?
node "$GW/test/life-furn-save-api.mjs" http://127.0.0.1:8791 "$DB"; FS=$?
node "$GW/test/life-cook-api.mjs" http://127.0.0.1:8791 "$DB"; K1=$?
node "$GW/test/life-legend-api.mjs" http://127.0.0.1:8791 "$DB"; LG=$?   # 2026-11-26 전설 물고기 · 요리 3칸
node "$GW/test/life-wear-api.mjs" http://127.0.0.1:8791 "$DB"; WR=$?
node "$GW/test/life-market-hv.mjs" http://127.0.0.1:8791 "$DB" > "$SC/t3.log"; HV=$?; grep -v "^✅" "$SC/t3.log"; tail -1 "$SC/t3.log"
node "$GW/test/life-fix32-api.mjs" http://127.0.0.1:8791 "$DB"; FX=$?   # 2026-11-30 지시서 32 회귀
stop8791() { powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -match '8791' } | ForEach-Object { try { Stop-Process -Id \$_.ProcessId -Force -ErrorAction Stop } catch {} }" > /dev/null 2>&1; }
stop8791; sleep 2; : > "$SC/w.log"   # 서버 재시작 (제작 대기열이 DB에 남는지)
( cd "$GW" && npx --yes wrangler@4.45.0 dev --local --port 8791 --persist-to "$SC/state" > "$SC/w.log" 2>&1 ) &
for i in $(seq 1 90); do grep -q "Ready on" "$SC/w.log" 2>/dev/null && break; sleep 1; done
node "$GW/test/life-craft-api.mjs" http://127.0.0.1:8791 "$DB" b; C2=$?
node "$GW/test/life-furn-api.mjs" http://127.0.0.1:8791 "$DB" b; F2=$?
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -match 'port 8791' -or \$_.CommandLine -match '8791' } | ForEach-Object { try { Stop-Process -Id \$_.ProcessId -Force -ErrorAction Stop } catch {} }" > /dev/null 2>&1
exit $((LG + FS + A + B + C1 + C2 + F1 + F2 + K1 + HV + WR + FX))
