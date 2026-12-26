# 김치복 홈페이지 — Claude 작업 메모

> 다른 컴퓨터(사무실 등)에서 이어서 작업할 때 Claude가 가장 먼저 읽는 파일입니다.
> 마지막 정리: 2026-11-23 (사무실에서 이어서 작업하는 방법 정리 → 아래 "새 컴퓨터(사무실 등)에서 시작할 때")
> **새 대화를 시작하면**: `git status`로 아직 안 올린 작업이 있는지 보고, 사용자가 "보관한 작업 받아 줘"라고 하면 아래 '집 ↔ 사무실 주고받기'대로.
>
> **2026-12-27 📋 채집 구역 정보 버튼 + 🎰 뽑기 알림 = 03:36 조용히 배포 (#140에 줄 더함, `quiet` 그대로)** (Worker 5e08d35e-1d96-475f-b5f4-7f5e38ca5f21 · Pages fe292275 · 지문 0cad0423 → 9b8042b7 · 소스 f2c9ec7 · 배포 전 D1 북마크 000003f1-003ab858-0000514d-5260db7a08da7c72fbb3e1b9d52cf1bb, D1 migration 없음, 다음 번호 #141): 서버 gather-area.js `gaNote` → `life.gaLog = {d 한국 날짜, a: {구역: {t 시도 · n 얻은 수 · v 값 합 · x 생활 경험치 · m 재료 · f 물고기/작물 · u 쓴 미끼 · 비료 · 씨앗 · top}}}` (자정에 새로, /api/gather · fishOnce(ar) · 햇살 밭 심기/수확에서 적음, **구역에서 얻는 것을 새로 만들면 gaNote에도**) · 화면 `gaInfo(구역, end, ext)` (`gai-`, 2초마다 새로) · 시간 다 쓴 뒤 들어가면 이 창 (+ 연장 버튼, 닫으면 `a.shut` = 입구에서 2칸 멀어질 때까지 다시 안 뜸). 뽑기 알림 = `res.brag = [글, ms]` → play()가 룰렛이 멈출 때쯤 toRooms brag (`drawBrag`, 기준 `EV_LG_TOP` · 가공품 전설 등급 · 보스 전리품 값 `BRAG_LOOT_V` 160만↑ · 펫 외형 · 전설 스킬 MAX, 한 번에 한 줄, zz 계정 뺌)
>
> **2026-12-27 03:20 #140 조용히 배포 (소식만, `quiet`)** (Worker 56664e1b-dd6f-4761-9055-060240d49fc9 · Pages 69c2ce51 · 지문 de5be0db → 0cad0423 · 소스 05dc2b8 · 배포 전 D1 북마크 000003f1-003a5afb-0000514d-da9610518b7ce1f705f966d1ba63223c, D1 migration 없음, 다음 번호 #141, 아래 몬스터 소리 · 래피드슈터 · 스트랭스 연출도 이때 올라감): **건의 5가지 + 소리 폭탄 고침**: 선물 상자 `XMAS.box.n` 3 → 5 (max 3 그대로) · 가공품 상자 `PROC_BOX` 개수 상향 (평균 가치 6.2만 → 17.5만) · 일괄 분해 줄은 어디서나 목록 위 (`.jw-bag > .jw-bf` order 1) · 제작 경험치 `crXpTxt` (효과까지 넣은 값, rsDetail · 전설 요리) · 조리 현황에 전설 요리 재료 `ldOrdIn` · 제작 창(.bs.rs)은 휴대폰 · 낮은 화면에서 목록 칸 300px(가로 250px)을 지키고 창 전체가 스크롤 (bsWrap `o.sc` = 스크롤 기억) · 창을 내렸다 돌아오면 밀린 사냥(bgCatch) 타격음이 한꺼번에 울리던 것 → `SFXG.sv`가 BGD.busy · wait · hush(0.8초) 동안 끔. 래피드슈터 화살 = 사용자 그림 `rp-ha0 · rp-hag` (`scripts/img-export/rapid-arrow.py`, 크기는 comet의 .61, 사용자: 너무 크면 안 됨, 심은 하얗게 · 둘레는 진한 파랑 = 밝은 맵에서도 보이게), 마지막 태극 화살보다 바람 · 폭발이 앞서 나가지 않게 (바람 = 맨 앞 화살의 66% 안)
>
> **2026-12-27 새벽 🔊 몬스터 소리 새로 (위 03:20에 올라감, 모든 직업에 들림)**: 사용자: 맞는 · 죽는 소리가 '뿅뿅' → 진짜 타격음 `assets/audio/sfx/mo-*.mp3` 28개 208KB (`ChibokSound/mon/mix.py`, CC0 녹음 + earshot). 재질 `MON_MAT` · `moMat(m)` = f 살 r 돌 m 쇠 g 끈적 p 종이 i 얼음 → sfx('moHit' | 'moKill', 재질), **새 몬스터를 만들면 MON_MAT에 한 줄 (없으면 살)**. FX.hit · crit · kill · hurt · roar도 이 녹음 (레이드 보스 포함), 예전 전자음은 hit0 · roar0 = 아직 못 받았을 때만. 사냥터 · 던전 · 레이드에 들어갈 때 `sfxWarm('mo')`. 듣기 목록 plan/몬스터-소리-듣기.html (번호 라1~라28)
>
> **2026-12-27 새벽 🏹 래피드슈터 전직 스킬 새 연출 (위 03:20에 올라감, 공개 전 직업이라 소식에 쓰지 말 것)**: 이름 = 윈드 가디스(예전 질풍 유인) · 애로우 템페스트(무한 탄막) · 리미트 브레이크(한계 돌파). 새 파일 `assets/js/game-rapidfx.js` (rpLure · rpBarr/rpVolley · rpLimit → `rpTick` → `rpPaint` ground/top · `rpList` 여신 깊이 · `rpBody` 내 몸), 재료 그림 `rp-*.webp` 10장은 그 직업으로 사냥터 · 던전 · 레이드에 들어갈 때만 받음 (`rpWarm`, 만들기 `scripts/img-export/rapid-fx.py`, 여신은 사용자 그림). **사용자: 같은 화살을 늘어놓거나 가는 선만 = 허접 → 결이 있는 회오리를 층층이 + 빛줄기 많이. '과하다'고 해서 줄인 버전(커밋 267b390)도 만들었지만 '이전 버전이 더 좋다' → 이 화려한 버전으로 되돌림 (묻지 않고 다시 줄이지 말 것)**. 몬스터는 정중앙에 뭉치지 않고 살짝 떠서 여신 둘레를 돎 (`rpOrbit` · `rpDrop`, 사용자). **파티클은 사용자가 번호로 하나씩 지시함** (일람 plan/래피드슈터-파티클-일람.html, 삭제한 번호는 비워 둠): 여신 은은하게 스스로 빛남 · 바닥 문양 = 끝이 말리는 바람 갈래 · 어두운 그늘 · 몸 감는 띠 · 초승달 칼날 · 금빛 깃털 삭제 · 빛줄기 45 / 템페스트 85개 · 솟는 화살 · 화살비 두툼하게 · 끝은 화살 60발이 세 방향으로 돌며 연사 = 화살은 저마다 밖을 향해 일직선, 전체로 보면 세 가닥 태극 (`BA.out` 1.32초, 사용자: 전 방향으로 퍼지면 안 예쁨) · 이미 쏜 화살(솟는 · 떨어지는 · 끝에 퍼지는)은 쏜 자리에 고정 (`e.at(쏜 시각)`, 나를 따라다니면 안 됨). 여신이 지팡이를 드는 1.3초부터 끌려옴 (`rpLurePull`), 템페스트 · 리미트 피해는 화살이 꽂히는 순간(0.2초 뒤)에, 수치 · 관통 그대로 (10배속 처치 평균 274 ↔ 예전 280). 레이드의 리미트 브레이크는 0.13 → 0.03초 간격. 황금 던전에서 무한 탄막이 안 끝나던 것 고침 (`gdUpdate`에 barrTick). 소리 `rp-*.mp3` 12개 (`ChibokSound/rp/mix.py`, `sfxWarm('rp')`)
>
> **2026-12-27 새벽 (위 03:20에 올라감, 사이트만, 공개 전 직업이라 소식에 쓰지 말 것)**: 새 파일 `assets/js/game-strslam.js` = 낙하 강타 연출 (시간 t만으로 모든 모양이 정해짐 · slamStart · slamTick · slamLand · slamHit · slamPaint(layer), 착지 .75초 그대로, 피해는 충격파가 닿는 순서로 최대 .4초 늦게, 레이드는 slamDrop = 보스 자리 충돌만). **사용자: 피격 효과에 검은 테두리 쓰지 말 것** · 2배 지팡이 외곽선은 원래 두께(`O / bigS`) · 칭호 · 이름표 글씨는 `inkMid`(실제 글자 가운데) · 테스트 서버 '보호기 결과' 버튼 삭제 · 땅 쪼개짐 = 사용자가 고른 1번 '판으로 쪼개짐' (`decal`, 4장 · 휴대폰 2장을 미리 그려 돌려 씀 `slamWarm`) · **대지 진동 · 지팡이 투척도 새 연출 (같은 파일 아래쪽)**: 대지 진동 `quakeStart` → 0.24초 뒤 `strFling` → `quakeHit`(균열 760px/초 → 닿으면 몬스터가 빙글 돌며 곡사로, `m.stR` · `m.stS`) / 투척 `staffStart` → `TH.go` 0.24초 힘 모으기(새로 생김) → `staffGo` → 꽂히면 `staffLand` → 0.2초 달려가 낚아챔, 레이드는 던지기만. 몸 `strBodyNow` · 돌 `strPackList` · 지팡이 `strStaff`(끼고 있는 것 · 무기 스킨 그대로). 처치 속도 예전과 같음 (10배속 275 · 272 → 271 · 273) · **기본 스킬 다섯도 새 연출** (돌 던지기 · 근성 방어 · 풍압 펀치 · 순간 투척 · 스매쉬): game.html `strFive`(사냥터 · 던전) · raidSkill(레이드는 제자리) → `fiveStart` · `fiveLand` …, 왼쪽은 거울처럼 뒤집어 그림 `mir`. 스매쉬는 이제 몬스터에게 뛰어듦(무적 아님 `svm.sm`), 근성 방어 기운은 막는 횟수가 남은 동안 · 순간 투척 돌은 켜진 동안 따라다님. 수치는 그대로 (10배속 260 · 265 → 270 · 272 · 285) · 전직 스킬 아이콘 = 사용자 그림 sk-stquake · stsmash · stthrow (`scripts/img-export/strength-icon.py`) · 기본 스킬 다섯도 사용자 그림 sk-strock · stguard · stpunch · strapid · stsmite (`strength-basic-icon.py`), 이모지 🌍 🏏 🎳 🥌 🏉 🏐 🏓 🎾는 이 스킬에만 · **소리**: `assets/audio/sfx/st-*.mp3` 10개 57KB (Freesound CC0 + earshot 바위 소리, 만드는 법 `C:/Users/bigib/ChibokSound/st/mix.py`), game-sound.js `smp` · 크기 `SMV`, 스트랭스로 사냥터 · 레이드에 들어갈 때만 받음 `sfxWarm`, **사용자: 스트랭스에 마법 같은 소리(반짝임 · 삐융) 쓰지 말 것** · 황금 던전에서 지팡이 투척 뒤 계속 무적이던 것 고침 (`svStep`이 던전에선 안 돌았음) · 효과음 도구 `C:/Users/bigib/ChibokSound`(earshot · CC0 녹음), 채굴 소리 후보도 고르는 중
>
> **2026-12-26 23:13 조용히 사이트만 (#139에 줄 더함, Pages 20f2cd02 · 지문 f3c0b2a8 → de5be0db · 소스 094a8af, 게임 서버 그대로) = 🐞 오류 기록 고침 · 🍽️ 전설 요리 자동 등록 `ldAuto` (top = 찾은 숨겨진 레시피 중 재료 값 합이 가장 큰 것 · new = 안 해 본 조합 중 가장 싼 재료, 조리 중 제외)**: 답이 중간에 잘리면 `api0`이 GET은 한 번 더 · POST는 다시 안 보내고 /api/seen으로 내 정보만 새로 받음 (예전엔 빈 답을 성공으로 여겨 took에서 'char' 오류) · PC 바닥이 비면 `grCopy`(webp 사본, 6초 뒤 만듦)로 바로 되살림 (`groundWatch` · `groundBack`, 600ms → 77ms). 이제 '바닥 그림 없음'은 사본으로도 못 살렸을 때만 기록됨. '밭 응답 없음'은 8초 제한이 작동했다는 기록
>
> **2026-12-26 23:04 배포 = 🔒 통합 안티치트 + 새 공지 (팝업 켬, NOTICES id 2) + 전설 요리 제작 중 아이콘 (#139에 줄 더함, `quiet` 그대로)** (Worker 5903f763-20b8-4911-a58f-6a670a3ecb5f · Pages 70b84650 · 지문 9f395747 → f3c0b2a8 · 소스 b003175 · 배포 전 D1 북마크 000003f1-00342fbf-0000514d-f4cebf67514dc92735e3c5078d062867 · **D1 migration 0055_ac · 0056_ban_until**, 다음 번호 #140, 0루트0(63) · 슈히(71) 2027-01-02 23:04까지 정지): 지시서 `Downloads/chibok_online_anticheat.md`. 새 `game-worker/src/ac.js` = 규칙 목록 `RULES`(묶음 g · 기본 on/watch/off, 켬/끔은 settings ac_rules) · 사건 ac_ev · 집중 감시 ac_req(settings ac_watch, 7일) · 사람 확인 ac_chk(`/api/human`, 화면 `HC` · `#hcGate`) · 조치 ac_log(`/api/admin/ac/act`, 이유 필수) · 골드 출처 ac_gold · 탐지 전용 주소 `HONEY`. 점수 `macroScore`(macro.js)는 같은 묶음이면 가장 큰 것 + 나머지 1/4. **새 규칙 = RULES 한 줄 + macroScore에서 add('id', 점수, 글)**, 사람도 걸릴 수 있는 규칙은 watch로 시작. 자동 제재 없음. 관리자 → 🔒 보안 탭 4개. 레이드 회피 = raid.js `moved` (p 메시지 i = 마지막 진짜 입력 뒤 ms) · 🗡️ 처치 보고 구멍 막음 = hunt.js `life.hkb` (서버 시계로 채워지는 통, 예전엔 요청마다 여유분을 새로 줘서 잘게 보내면 무제한) · **game.html은 누구나 볼 수 있으니 탐지 방법을 주석으로 쓰지 말 것**
>
> **2026-12-26 ⛔ 기간을 정한 이용 정지 (위 23:04에 올라감)**: users.ban_until(끝나는 때, 지나면 저절로 풀림: `banCheck` · acClean) · ban_msg(첫 줄 = 이유, 나머지 = 글) → 비밀번호가 맞은 로그인에만 화면 `#banGate` · `banShow`. 정지 풀기 · 계속 정지는 ban_until · ban_msg도 비울 것.
>
> **2026-12-26 21:11 조용히 사이트만 (Pages 455cd1a2 · 지문 2b37dd8d → 9f395747 · 소스 f0bc133, 게임 서버 그대로)**: 좁은 채팅창에서 탭이 밖으로 나가던 것 → `chatTabFit` (넘칠 때만 n1 아이콘 숨김 · n2 간격 · n3 '전체' 글자까지). 탭을 더하면 폭 300px · 글씨 '아주 크게'에서 확인할 것
>
> **2026-12-26 19:50 배포 = 🤖 매크로 감시 + 📢 공지사항 (#139에 줄 더함, `quiet` 그대로, 공지 팝업 켬)** (Worker 8c9a940c-d926-43d6-994c-d0bdc047f40b · Pages 9fd9ee0f · 지문 42375eb5 → 2b37dd8d · 소스 5e8008e · 배포 전 D1 북마크 000003f1-002f8daf-0000514d-31d4ff40d4385a1150ce0177d6b059c6 · **D1 migration 0054_macro**, 다음 번호 #140, 0루트0 로그인 모두 끊음(정지는 아님). 공지에 닉네임 · 정확한 날짜는 쓰지 말 것): 새 `game-worker/src/macro.js` = 화면이 보낸 입력 표시(game.html `MC` · `mcTake`: 직접 누르는 행동 `MC_MAN`마다 mi = [마지막 진짜 입력 뒤 ms, 임무 자동이면 1], 2분마다 요약 mc) + 서버가 아는 행동(쉬지 않은 시간 · 연속 레이드 · 시간대 고름 · 쿨 끝나자마자)으로 `macroScore` (3 지켜보기 · 5 의심 · 8 거의 확실, 자동으로 막지 않음), 한 시간마다 `macroScan` → mac_case, 관리자 → 안전 → 🤖 매크로. **새로 직접 눌러야 하는 행동을 만들면 macro.js `MAN` · game.html `MC_MAN` 둘 다에 한 줄, 게임이 대신 눌러 주는 것은 넣지 말 것** · 점프 레이스 · 모든 레이드 한 판 기록 mini_log (jump.js · raid.js `logAll`, 30일) · 점프: 끊긴 사이 높이 절반 넘게 오르면 완주 거절 · 거울 마녀: 'constructor' 같은 이름을 보내면 피해가 NaN이 되던 것 막음 · 처치 보고가 1분 330마리 넘으면 flags kill-rate / 공지사항 `assets/js/game-notices.js` NOTICES (메뉴 업데이트 위 · 마을회관 탭 notice), **팝업은 관리자 → 운영 '공지사항 팝업'을 켤 때만** (settings ntc_pop {id, at}, `/api/admin/ntcpop`, 화면 `NTP` · `ntcPopTry`, 확인하면 cbt-ntc = at, 껐다 켜면 모두에게 다시) · 팝업 글은 NOTICES `pop`(짧게) + '전체 보기', 접속하면 `ntcFirst`가 시작 안내보다 먼저 · 채팅창 탭 = 전체 채팅 · 공지 · 업데이트 · 기록 (`CT` · `CTN`, 한 줄 제목 + 더보기, 새 글 빨간 점 cbt-ntcr · cbt-updr)
>
> **2026-12-26 15:30 조용히 배포 (#139에 줄 더함, `quiet` 그대로)** (Worker 8a803fe2-d5f4-430d-9151-b17672acd9d3 · Pages 543beb96 · 지문 2ccfe6aa → 42375eb5 · 소스 f53f2d7 · 배포 전 D1 북마크 000003f1-00296ba2-0000514d-5ac0f59b9b62e7737efce40a664c1121, D1 migration 없음, 다음 번호 #140): 🌾 밭에서 멈추던 것 (쫑글이 = 화면과 서버 밭이 어긋나 같은 칸을 0.6초마다 되풀이, 거절 592번 · 민들래 = 답이 안 오면 끝없이 기다림) → `farmAct`(api opts.ms 8초 제한) · `farmSync`(실패하면 /api/seen으로 밭 상태 다시 받음, 이어지면 최대 15초까지 늦춤 `FSY`), 햇살 밭 · 마을 텃밭. 답이 안 온 때는 🐞 오류 '밭 응답 없음 (햇살 밭 | 텃밭)' · 건의 글 하루 5개 제한 해제 (1분에 한 번은 그대로)
>
> **2026-12-26 14:29 조용히 배포 (#139에 줄 더함, `quiet` 그대로)** (Worker ad54e8f2-d1ac-49e1-b533-16078a9f676b · Pages b175fa83 · 지문 293623e3 → 2ccfe6aa · 소스 68e20e8 · 배포 전 D1 북마크 000003f1-0028450c-0000514d-0f1b1d774cfa614c720c44fe10ed124c · **D1 migration 0053_rank_at** + 랭킹 시각 87건 채움, 다음 번호 #140): 아래 건의 반영 묶음 + 도감 센터 정리 · 전설 효과음 · 낚싯줄
>
> **2026-12-26 건의 반영 묶음 (위 14:29에 올라감)**: ⚠️ **올리는 순서 = D1 migration 0053_rank_at → 게임 서버 → 예전 기록 채우기 (`%TEMP%/win/relbk/gen.sh`로 새로 만든 뒤 그 bk.sql 실행, 시각이 0인 것만 채움) → 사이트** (도감 센터 · 전설 효과음 · 낚싯줄 f2d52b7 · dc3fbc9도 같이, 소식 #139는 2026-12-26 다 써 둠) (0053 없이 서버를 올리면 낚시 · 농사 저장이 실패함)
> - 🏆 모든 랭킹 = 값이 같으면 먼저 도달한 사람이 위 (`RKT` · `rankTick` → life.rkt, 낚시 · 농사 표 price_at · len_at · w_at · count_at, 생활 700은 마지막 분야 t100, 서바이버즈 b.at)
> - 🌱 채소 · 과일 · 곡물 씨앗 `lure_seed_veg/fruit/grain` (LURES k 'seed', 한 종류만 켜짐, 비료와 같이 쓸 수 있음, 한 칸에 1개, 등급 확률 그대로 = `cropPool` mod.kind, 레스토랑에서 그 작물 20 + 식물 섬유 1 + 10만 골드 → 20개). 그림 = 사용자 판 → `scripts/img-export/seed-art.py`. CROP_ING은 game-crop.js로 옮김
> - 🍯 수액은 나올 때 1~3개 랜덤 (평균 2, `extraN`, 확률 18% 그대로 → 얻는 양 약 2배, 화면 보호기도 같음, 대박이면 ×2, 응답 rare.n). 공방 '수액 짜기'는 만들었다가 사용자가 취소 (다시 넣지 말 것)
> - 📜 PC 왼쪽 위 임무창은 받은 임무가 있을 때만 뜸 (가이드 · 길드 의뢰만 있으면 그 줄만). 휴대폰은 임무 버튼을 누를 때 그대로
> - 👑 캐릭터창 왕관 `#meTop` = 칭호 줄 → Lv 옆 (`.v4-lvr`, 긴 크리스마스 칭호가 덮어서 안 보였음)
> - 버프 칩 접기 `#buffFold` (‹ ›, cbt-bufffold) · 작은 숲 · 바위 골짜기에서 캐러 가다 출구로 나가지던 것 (`me.gaWalk`, 출구 칸에 안 섬) · 전리품 던전 결과 총 개수 (`ldGotSec`) · 전설 요리 옵션에 한계점/최대치 (`gmMark`)
> - 🎒 생활 가방: 누른 칸 바로 아래에 펼침 (스크롤바가 생기며 칸 수가 바뀌던 것 → `.lb3-grid` row dense), 맨 아래 칸은 저절로 내려감, 요리 효과 `foodFxL` · 세공소 '내 장신구' 탭 없앰 → 장신구는 가방에서만 (`accSheet` = openBag('gear', 'acc'))
>
> **2026-12-26 13:32 클로드AI 능청 + 12-23~26 채팅 복기 (게임 서버만, Worker d9e4074c-6576-4174-ac3d-6246abc045d4 · 배포 전 D1 북마크 000003f1-00274bb0-0000514d-3c72e120534380c058928b77117262d7, 임시 worktree에서)**: **사용자: 물어본다고 다 솔직하게 말하지 말 것 (특히 상자 몇 시에 떨어져)** → 새 파일 `game-worker/src/bot-wit.js` `witReply` (이름을 불렀을 때, actReq 바로 다음): 선물 상자 시각 · 자리 · 다음 보스 이름(모집 전엔 `HINT` 냄새만, 모집 중이면 말함) · 숨겨진 레시피 · 공개 전인 것 · 잭팟 = 능청 / 고쳐 줘 = 건의 게시판 / 레이드 = 요즘은 생활만 / 새 주제는 여기 한 줄씩. 혼잣말도 보스 이름 안 말함 (bot.js situ). '퇴보한 느낌' 원인 = 다음 레이드 대답의 d: 1 빠짐(#139에서 고침) · 12-21에 넣은 빈 맞장구('ㅎㅎ 그쵸? · 헉 진짜요?', 없앰) · 띄어쓰기를 지우고 봐서 '클로드 가위바위보'의 '가'를 조사로 알고 무시(direct가 raw도 봄) · 이름과 이어 붙어 잘못 걸림('클로드**야 유**튜브' = 야유 → `hit`가 이름 뺀 말로 한 번 더 확인)
>
> **2026-12-26 03:38 조용히 배포 (#139에 줄만 더함, `quiet` 그대로)** (Worker a30f3e3d-e18c-49c4-a54c-e319bdf35c7e · Pages 6ba0c46c · 지문 04ef5624 → 293623e3 · 소스 39f9376 · 배포 전 D1 북마크 000003f1-001c3949-0000514c-65e2a092b8e14448a483f5394b0cb477, D1 migration 없음, 다음 번호 #140): 🎄 크리스마스 이벤트에 사냥 골드 1.5배 (`XMAS.gold`, derive의 goldB 맨 마지막에 ×1.5, 27일까지. 레이드 · 황금 던전 · 방치 보상에는 안 붙음 = pureFx)
>
> **2026-12-26 00:22 #139 조용히 배포 (소식만, `quiet`)** (Worker 6323c74b-971c-4c25-95bd-c28fdeacd3b0 · Pages 99db7374 · 지문 dd8f7fd3 → 04ef5624 · 소스 79fd1a0 · 배포 전 D1 북마크 000003f1-001778e7-0000514c-7f776ee739d9c376f00c3c8c33190016 · **D1 migration 0051_suggest_reply · 0052_village_gold2**, 다음 번호 #140): 😈 미로 추격자 = 잡은 사람 'ㅇㅇ 킬러'가 머리 위에 쌓임 + 처음 잡은 사람 모자(없으면 머리 장비 · 머리카락) (`g.kl` = [uid], die · hi의 `kl`, 화면 `RD.kl` · `mzTrophy` · `mzKillTag`, 일반 · 크리스마스 테마 모두) · 💍 장신구 가방 능력치 고르기 (`CF.acc.opt` = 옵션 id, 고르면 높은 순) · 설정 '마을에서 점프 · 공격 버튼 보이기' `GOPT.pad` (body.nopad) · 채집 시간 창도 UI 투명도 · 말린 콧수염 `ACC_B.b7` [13.5, .341, 20.3] · 클로드AI 다음 레이드 · 계산 대답에 `d: 1`이 빠져 70% 무시하던 것 (**bot-talk에서 직접 return하는 대답은 꼭 d: 1**) · 💬 건의 글 김치복 댓글 하나 (`suggestions.rep` · rep_at, `/api/admin/suggest-reply {id, text}`, 빈 글 = 지움) · 🎟️ 뽑기권 여러 장 (`askCount` · `tkMany`, `/api/maze/use {k, n}` → many, `/api/pet/gacha {n}` → petGots, 99장까지, 한 장 0.33초, 도중 ✕ = 바로 결과) · 생활 탭 '📖 생활 가이드' 크게, 도구 스킨 안내 삭제 · PC 캐릭터창 스크롤바 8px (오른쪽 여백) · 🏗️ 공동 건설 골드 2,500 = 1점은 앞으로 하는 기부(`village_give2.gold2`)부터, 지난 기부는 5,000 = 1점 그대로 (사용자, `VILLAGE_SCORE.goldOld`). `.askbox` 숫자 칸은 numc가 칸을 덧붙임 → 필요 없으면 class nonumc
>
> **2026-12-25 21:07 #138 v3 배포 (팝업 있음)** (Worker eada89f6-6e95-40e3-8cab-0913baac3842 · Pages 72eaadda · 지문 fd0ffb74 → dd8f7fd3 · 소스 7a7e7da · 배포 전 D1 북마크 000003f1-00132344-0000514c-9524299cdc7989c54025633b2e2ef1d4 · **D1 migration 0049_letters · 0050_suggest_event**, 다음 번호 #139): ✉️ 쪽지 (관리자 → 👤 사람 '쪽지 보내기' `/api/admin/letter`, 유저 메뉴 → 쪽지함 `letterSheet` · `/api/letters`, act 'letter') · 📮 연말 건의 이벤트 `SUGEV` (game-xmas.js, 12-25~31에 쓴 글, 관리자가 건의 게시판에서 '승인' `/api/admin/suggest-ok` → 코인 든 쪽지 letters.coin → `/api/letters/claim`, 받는 기한 없음, 승인은 기간 뒤에도 됨) · 📜 이용 안내 새 글 7가지 `TERMS` (사용자 글 그대로, `TERMS_VER` 2026-12-25 = 화면 · 서버 같게, 바꾸면 모두 다시 동의, 끝까지 내려야 입력칸이 풀림 `data-terms`) · 길드 장신구 종류 의뢰 (품목 자리 '*ring' · '*neck' · '*ear' · '*brace', `GS_ACC_T` · `gsAny`) · 길드 전설 제출 정렬 · 전설 요리 받을 때 재료 (`in`, `ldInHtml`) · 자동 생활 텃밭은 심은 칸이 모두 자랐을 때만 수확 (`AU.hv`) · 휴대폰 미니 게임 비율 (`miniRoom`: 채팅이 숨으면 #feed 자리가 0이라 판이 60%로 줄던 것 · `miniZoom`: 들어갈 때 화면이 낮았으면 커질 때 배율 다시) · 자리 0.1초마다: 보스 레이드(메시지 'm', 피해 보고 'p'는 1초 그대로) · 빙고 레이스 · 넘버 러시 (`rcSend` · `rcPos` · `rcOthers`, 서버 't: pos'). 마을은 0.48초 그대로 (0.2초 제안함, 답 기다리는 중). **사용자: 테스트 서버 시험은 뭐든지 10배속으로**
>
> **2026-12-25 19:12 #138 v2 배포 (팝업 있음, 크리스마스 배경)** (Worker f534f0e2-2df0-4e2f-899f-7faffc81d652 · Pages 8f66bf8f · 지문 1ad9da3b → fd0ffb74 · 소스 d4b3807 · 배포 전 D1 북마크 000003f1-00106225-0000514c-e2ae07381243e66403fad743ebe883f5, D1 migration 없음, 다음 번호 #139): 🍽️ 미식 스펙 최대치 `GM_MAX` (game-legend.js: 공 · 보스 · 치피 · 체력 · 방어 70 / 이동 · 물고기 값 · 작물 값 30 / 대박 5 / 나머지 50) · 한계점 `GM_LIMIT` = 절반 · 이후 `GM_OVER_K` 1/5 · 최대치에서 멈춤 (예전 1/3 · 1/9 없음) · **이미 넘게 쌓은 값은 깎지 않음 (사용자)** · 최대치 이후 먹은 몫 = '최대치 달성 보너스' `life.gmt` [[효과, 값, 끝]] 원래 % 그대로 3일, 같은 효과는 덮어쓰기 + 먹기 전 경고 창 (`gmSpill` · `gmTmp`, gmFx에 더해져 레이드 · 황금 던전에도) · 🏆 랭킹 '전설 요리' (`RANK.ldeat` = cnt.ldEat) · 수액 12 → 18% (game-life.js NODE_KINDS 바로 아래에서 덮어씀) · 마을 주민은 광장에 안 올라옴 (`inPlaza` · `TOWN_NPC`, 민대21 · 스드1 · 민들래는 그대로)
>
> **2026-12-25 17:46 #138 조용히 배포 (소식만, `quiet` + `theme: 'xmas'`)** (Worker b502d801-a50c-494b-8e36-e874c187bfe6 · Pages c9a0bc09 · 지문 68f0f847 → 1ad9da3b · 소스 f6f0269 · 배포 전 D1 북마크 000003f1-000e3f4b-0000514c-6401a5ccfec2235bedccd1f181afa0e3, 다음 번호 #139): 경매장 내 거래 판매 완료에 구매자 이름 (`mkMine` hist `who`) · 길드 주문 제작/전설 의뢰 `GS_MAX_QTY` 10 → 50 (제출 · 받기는 한 문장 UPDATE + changes() 가드) · 경매장 총액 상한은 `MK_PMAX` 하나로 (1조 그대로, 100억으로 줄였다가 사용자가 되돌림)
>
> **2026-12-25 01:36 배포 (#137에 줄만 더함, v 그대로)** (Worker a105cd96-2da7-4026-bbec-8f71285c68f6 · Pages d734fb30 · 지문 5c3066dd → 68f0f847 · 소스 eb4889b · 배포 전 D1 북마크 000003ef-0003f826-0000514b-139d7a3bf91c9f5e0ccacb5ca25ef3e4): 👷 크리스마스 알바 작업 속도 2배 (`XMAS.work` · `xmWork` · `xmDone`: 기간 안에 일한 시간만 2배, albaRun · prepAlbaRun · workSettle, 카페 알바는 아님. 알바에 저장하는 spd는 `albaTimeMul` = 크리스마스 제작 절반을 뺀 값, A.x = 1은 옮김 끝) · 🌀 특별편성 미로 정각 열림: 크론이 1분 가까이 늦게 올 수 있음 → 10분 크론이 MAZE 방 'timer'에 /arm → 알람이 15분에 엶 (15분 크론은 예비) · 위쪽 모집 칩에 신청 인원 (`data-cnt`)
>
> **2026-12-25 00:57 조용히 사이트만 (Pages e49d4f53 · 지문 92d86100 → 5c3066dd · 소스 098f9d3, 게임 서버 그대로)**: 뇌절 트리 수염(b9)을 뇌절 수염(b8)과 위치 · 크기 똑같이 (`ACC_B` 같은 값, 전구 줄도 같은 비율로 — 둘 중 하나를 고치면 같이 고칠 것)
>
> **2026-12-25 00:52 배포 (#137에 줄만 더함, v 그대로)** (Worker aa2ff838-3692-4862-ac4d-5fa426d0fac5 · Pages 7974aa53 · 지문 d3746b68 → 92d86100 · 소스 94701af · 배포 전 D1 북마크 000003ef-00032651-0000514b-87ee208745a3d6de75f4480cab99101f): 🌀 미로 = 미니 게임 센터에서도 누구나 (2분 모집 · 5명 이상 · 낮은 보상 `MAZE_LOOT_PUB` · `MAZE_PUB`, 원래 표에 있는 것은 모두 나오되 확률만 낮게 — 사용자). 방이 둘: `mazeDO` 'main' = 특별편성 · 관리자 / `mazePubDO` 'pub' = 센터 (동시에 돌아도 됨, GET /api/maze?m=<신청한 판> → 고른 방 + mainSt · pubSt, 웹소켓 `&p=1`, 받은 기록 `life.mzGot` · `mzGotP` 따로, /leave = 다른 방 신청 풂) · 선물 상자 12 → 3개 모두 열기, 위쪽 표시 · '가까운 상자로 가기' 없앰 (**사용자가 시키지 않은 버튼 · 기능을 넣지 말 것**), 채팅 '3개의 선물 상자를 찾아라' · 산타 모자 좌우 뒤집음(보스 모자는 그대로) · 🎄 뇌절 트리 수염 `b9` (사용자 전구 그림 → tree-beard.py → ac-b9 · ac-b9on, `treeLights`, 은은하게 천천히)
>
> **2026-12-24 23:41 조용히 사이트만 (Pages 1ad9053b · 지문 a0c73c53 → d3746b68 · 소스 3bc82f9, 게임 서버 그대로)**: 미로 화면 정리 = 탈출 · 잡힌 사람 아래 가운데 큰 나가기 (`.mz-out-b`, 채팅창과 겹치면 오른쪽으로, 관전 중엔 왼쪽 위 상자 숨김) · 시간과 남은 상자를 가운데 글자 하나로, 자리는 `mzTop` (세로 폰은 카메라 구멍 때문에 위 아이콘 줄 아래, PC는 화면 높이 10%. **사용자: 가운데 글자를 화면 꼭대기에 붙이지 말 것**) · PC 화면 확인은 꼭 처음부터 PC 크기로 열 것 (PHONE은 열 때 정해짐)
>
> **2026-12-24 23:17 조용히 미로 (게임 서버 + 사이트)** (Worker 75aaf07b-9cff-4604-9b93-ca8353b2defb · Pages c4e90947 · 지문 ea88e462 → a0c73c53 · 소스 102aa4b · 배포 전 D1 북마크 000003ef-00015de4-0000514b-574adb4a0d2b69e8e298ac376722c8ec): 바로 아래 '잡힌 사람 = 루돌프' 기능 뺌 → 다시 관전 (사용자: 구경하는 게 더 재밌음, 다시 넣지 말 것) · 트리 수염(뇌절 수염 + 깜빡이는 전구 장식)은 만들다가 사용자가 일단 하지 말라고 해서 뺌 (git eb4fc58에 마지막 모양)
>
> **2026-12-24 23:03 조용히 미로 (게임 서버 + 사이트)** (Worker 28736f9d-7918-4155-ae35-66d95b8970d1 · Pages 3311eb36 · 지문 3da4762e → ea88e462 · 소스 2ce1303 · 배포 전 D1 북마크 000003ef-00012188-0000514b-8791c4abbd4338dad2060dfa21fe50a7): 잡힌 사람 = 루돌프가 되어 직접 움직임 (`MAZE.rud` k .8 속도 · wait 3초 · no 탈출구에서 길로 10칸 못 들어감, maze.js `rud` · `die` · `noRud`, P.r = 1이면 st 'r', t 'rs', 화면 `mzRudMove` · `mzZone` · `mzF`), 관전은 탈출한 사람만 · 대박 재료(수액 등)를 기록 탭에도 · 미니 게임 시험은 5배속으로 (사용자)
>
> **2026-12-24 22:50 조용히 미로 (게임 서버 + 사이트)** (Worker b446ad95-a24e-4ee4-afb4-a511e7703c7c · Pages e3395e40 · 지문 cd3c0082 → 3da4762e · 소스 baa4ebe · 배포 전 D1 북마크 000003ef-0000ee19-0000514b-67bdc64bfaae5bd22c437afbbc54af91): 출발 4분 · 8분 뒤 새 상자 인원 수만큼 (`MAZE.more`, t 'more', 탈출구 절반 기준은 처음 상자 수 `R.ch0`) · 전체 8 → 12분 (`MAZE.time` 720, 특별편성 17분 출발 → 29분 끝이라 30분 레이드와 안 겹침, 더 늘리지 말 것) · 관전 화살표 노랗게 · 게임 화면 양옆 · ← → 키 (`mzSpecUi`) · 휴대폰 점프 버튼이 채팅 치다 들어가면 숨던 것 · UI 투명도에 흐려지던 것
>
> **2026-12-24 22:36 #137 v2 배포 (팝업 다시)** (Worker f660ac1f-7af1-4033-9cfc-2472cda76c09 · Pages a6893524 · 지문 b10609a4 → cd3c0082 · 소스 7003662 · 배포 전 D1 북마크 000003ef-0000b00e-0000514b-99b4d8dc56f584c85ae8f412cc09782f): 🎄 크리스마스 특별편성 = 25~27일 매시 15분 미로 자동 (game-xmas `XM_SHOW` · `xmShowOn` · `xmShowNext`, 5분 크론 → `xmShowOpen` → maze.js /force {start}, 2분 모집, 이미 하는 중이면 건너뜀) · 선물 상자 여는 법 4단계 (이벤트 창 `.xg-how` · 팝업 5줄) · 미니 게임 뒤 채집 구역으로 꼭 돌아가기 (`gatherBackAfterRaid` 돌아간 뒤에만 cbt-raidgather 지움 · 3번 다시 · `gatherBackLoad` 새로 고침 뒤)
>
> **2026-12-24 22:24 조용히 사이트만 (Pages 7de6bd1a · 지문 0de3778f → b10609a4 · 소스 59745f8)**: 미로 진행 소식 `mzLog` = 가운데 시간초 바로 아래 한 줄만, 다음 소식이 오면 바로 바뀜
>
> **2026-12-24 22:18 조용히 미로 고침 (게임 서버 + 사이트)** (Worker ae33c204-b325-4042-a752-49f88b2106ab · Pages 432f2a6f · 지문 0e0967a9 → 0de3778f · 소스 76346a7 · 배포 전 D1 북마크 000003ef-000075c9-0000514b-e4fb399093000fde5290a0b7c7030cd7): 이름 「미로(산타의 선물 공장)」(`MZ_XN`) · 못 받은 결과/보상 자동 (GET /api/maze `owe` → `mzClaim`, 먼저 나가면 `MZQ.wait`, 새 판을 열면 지난 판 기록은 지워짐) · 미니 게임 · 레이드 claim은 예전 화면이어도 받음(VER_FREE) · 추격자 서로 다른 길(`mzRoute` · maze.js `chase`) · 5분부터 빨라짐 `MAZE.ramp` · 30초마다 상자 위치 `MAZE.hint` (t 'ht', RD.ht 금색 화살표) · 진행 기록 `mzLog` · '바로 시작'이 신청을 풀던 것(`from`) · 벽 떨림 `mzWalk`. 사용자: 시험은 직접 할 테니 고치면 바로 올릴 것 (이날 미로 작업)
>
> **2026-12-24 밤 조용히 (게임 서버 + 사이트, 업데이트 소식 없음)** (Worker c7b8a39f-3aac-428d-9ce6-4b0ed103db41 · Pages af2e9a85 · 지문 17495d7b → 0e0967a9 · 소스 b8d035c · 배포 전 D1 북마크 000003ef-00002af4-0000514b-52af2152d20c8e7afdbef7bb06699c95, D1 migration 없음): 🌀 미로 = **관리자가 열면 누구나 참여** (여는 것 · 바로 시작은 관리자만, 30초 모집). 예전엔 관리자만 + town.js에 act 'maze' 전달이 빠져 아무에게도 안 떴음 → **새 미니 게임을 만들면 town.js act 줄도 꼭 넣을 것** · 위쪽 칩 박스(hudIcons.mzChip) · 크리스마스 테마는 사용자가 말할 때까지 계속 (game-maze.js `MAZE_XMAS`, 끄면 이벤트 기간에만, 코인 2배는 이벤트 기간만) · 방울 양갈래(p16) 2 아래로. 레이드 시작(정각 · 30분) 직전 · 도중엔 사이트를 올리지 말 것
>
> **2026-12-24 밤 조용히 사이트만 (Pages b1c2de8d · 지문 3fa66f20 → 17495d7b · 소스 2169756, 게임 서버 그대로, 업데이트 소식 없음)**: 가방 → 스킨 탭에도 내 캐릭터 미리보기 (`SKB` · `skbStage` · `skbLook` · `skbDraw` · `skbAct`, CSS .skb · .skb-st, 스킨샵 .skx-st 모양 같이 씀): 가진 것은 누르면 바로 갈아입음 · 없는 세트 이펙트/생활 도구는 입어 보기 + 교환 · ↩ 처음 모습으로(`SKB.snap`, `skpUse(-1, l)`) · 부위에서 돌아오면 보던 스크롤 자리(`SKB.my`). 농사왕 모자 1.12배 (game.html FAS.hat, meta 값과 다름)
>
> **2026-12-24 #137 배포 = 🎄 크리스마스 (팝업 있음, 이벤트는 12-25 0시 ~ 27일 끝까지 날짜로 저절로)** (Worker c74e46f2-c5b0-477c-ba42-b216daf34b19 · Pages 9d393062 · 지문 2ba2a84c → 3fa66f20 · 소스 ab17765 · 배포 전 D1 북마크 000003ea-000024ac-0000514b-fbee4e4508a235fc2e238948b77efb68, D1 migration 없음, 같은 날 덧붙이면 v: 2, 다음 번호 #138):
> - **이벤트** `assets/js/game-xmas.js` (`XMAS` · `xmasOn(t)` · `xmMul`, worldFx가 gfx.xm): 사냥 · 생활 경험치 · 전리품 · 레이드 · 미니 게임 2배, 전설 물고기/작물 · 고급 채집물 · 낚시/성장 속도 1.5배, 제작 시간 절반(새 주문부터) · 접속 선물 한 번 · 한 시간마다 선물 상자 12개(한 사람 3개, `xmDrop` · `/api/xmas/box`) 확률 `xmGiftOdds(done)` = 산타 세트 `XM_SANTA_P` 40%, 나온 부위는 다시 안 나오고 다 모으면 산타 빼고 · 한정 칭호 xm10~xm50 · 보스 산타 모자 · 25~27일 1.5배/2배 쿠폰 사용 막음(`XM_CPN_NO`, 사기 · 거래는 됨) · 이벤트 탭은 시작 전에도 '곧 시작' + 빨간 점
> - 특별 칭호 `xmday` 「2026 크리스마스를 함께한」(25일 접속, 전체 경험치 +2%, `titleHtml` · `xmTitleDraw`만 빨간 장식 이름표) · 산타 세트 `santa`(SNT_, 옷은 어깨 · 무릎까지 덮는 코트 = suitParts의 cape/hand, 세트 이펙트 RAID_FX.santa `two: 1` 초록 → 빨강)
> - **스킨샵**: 헤어 탭 23종 · 눈 13종(효과 없음, 도감 제외) · 입어 보며 고르기 · 모자/눈/의상/무기 값 = 2만 × 2^(그 탭에서 가진 수), 최대 1억 (`skinCost`) · 얼굴색 · 머리색 5개씩
> - **쿠폰 · 뽑기권**: 이벤트 상점에서 사면 가방 소모품으로 (`EV_BAG`, 골드 주머니만 바로) → `/api/tower/use` · `/api/maze/use`, 경매장 · 길드 거래 (`TICKETS`, game-life.js). 소모품 그림 `cs-*` (bag-icons.py) · 특수 미끼/비료는 다 써도 켜 둔 채 (`lureSpend`)
> - 업데이트 항목에 `theme: 'xmas'`면 팝업(.upx-pop) · 탭(li.upx) 크리스마스 배경 · 업데이트 내역 30개씩 페이지 (`UPD_N`, `S.updP`) · 도감의 무한의 탑 칭호는 관리자만 (`TOWER_HID`, 공개할 때 false) · 미로(관리자만) 점프 · 산타 공장 · 노래 · 보상
> - 배포 직후 1분쯤은 kimchibok.com이 예전 파일을 줘서 새 그림이 html로 받아질 수 있음 → 잠깐 뒤 다시 확인
>
> **2026-12-23 #136 v2 배포 (팝업 다시, 예전 #136 줄과 합침)** (Worker 6723ab40-9f08-4150-946a-fb91dc7e1e5b · Pages 6dedf989 · 지문 40d89a3f → 2ba2a84c · 소스 15e7c03 · 배포 전 D1 북마크 000003e3-00090652-0000514a-9e09a09e15589061e4eb89f19da768bf, D1 migration 없음, 다음 번호 #137): 🔁 길드 의뢰 등록 탭 맨 위 '지난 의뢰 다시 올리기' = `GET /api/guild/past` (guild.js `guildPast`: guild_orders에서 내 의뢰 최근 60개 중 품목 · 수량 · 보상이 같은 것은 하나로 → 10개, 따로 저장 안 함, 취소한 것도 나옴) · 화면 `guildPastHtml` · `loadPast` (CSS guild-past) → 등록은 예전 /api/guild/post 그대로. .guild-sheet .bs-body는 grid라 안에 overflow hidden인 칸을 넣으면 눌려서 잘림
>
> **2026-12-23 #136 배포 (팝업 있음, 사이트만)** (Pages ce3f30cf · 지문 53911689 → 40d89a3f · 소스 4333e1b, 게임 서버 그대로, 같은 날 덧붙이면 v: 2, 다음 번호 #137): ⚖️ 경매장 판매가가 기본가로 등록되던 것 = 쉼표 넣기 `numc`가 input 안에서 값을 다시 써서 change가 안 오는 휴대폰이 있음 → `#mkP`는 input 때마다 `MKT.p`에 저장, 수량만 고친 것은 `MKT.qe` (**numc가 붙는 칸의 값은 change만 믿지 말고 input에서도 저장할 것**) · 💍 장신구 일괄 분해 필터 `accDmFilter`(조건 `DMF`, 이 기기 cbt-dmf: 품질 · 부위 · 남길 옵션 · 기간 끝난 것) · 프리셋 장신구는 자동 선택에서 빠짐(`dmAuto` · `dmVisible`, 직접 누르면 됨 + 확인 창 경고) · 100개씩 나눠 보냄. 겨울 테마는 소식에 안 씀. 크리스마스 이벤트(12/24~27)는 구상만 하고 사용자 답 기다리는 중: 전원 선물(펫 선택권 등) · 마을 선물 상자 · 산타클로드 잡기 · 산타의 미로(25일 21시 특집 방송) · 수액/과일 3배
>
> **2026-12-23 조용히 사이트만 (Pages e5add4ec · 지문 f92ef9a0 → 53911689 · 소스 179e687)**: 겨울 테마를 켰을 때만 NPC가 말할 때 55%는 눈 오는 마을 대사 (`SNOW_SAY` npc · fish · farm · hunt · smith · sword · bow · staff, `snowOr(묶음, 원래 대사)`), 주민의 안 어울리는 대사 4개는 그때만 뺌. 민대21 · 스드1 · 민들래는 사용자가 정해 준 대사만
>
> **2026-12-23 조용히 사이트만 (Pages 0c973bf3 · 지문 89082638 → f92ef9a0 · 소스 ccf5cd6)**: 겨울 눈송이가 어떤 때 줄 맞춰 뭉치던 것 = 황금비 수열은 속도 · 카메라 몫이 더해지면 격자로 겹침 → 서로 상관없는 난수 표 `SNOW_R` (흩뿌리는 효과에 황금비 수열 + 같은 수열로 정한 속도를 같이 쓰지 말 것). 이때 진짜 서버 겨울 테마 켜져 있음
>
> **2026-12-22 ❄️ 마을 겨울 테마 조용히 배포 (업데이트 소식 없음, 올린 직후 꺼짐)** (Worker 53356286-2516-485e-bacc-b13f285fe7dc · Pages d061e126 · 지문 675ee729 → 89082638 · 소스 39dc071 · 배포 전 D1 북마크 000003e0-00098dc7-00005149-90e10d30190fbf546ea753ad819d218d, D1 migration 없음, 다음 번호 그대로 #136): 관리자만 켜고 끔 = ⚙️ 설정 → 화면 · 그래픽 맨 아래 `#winSw` · 관리자 → 운영 '겨울 테마' → `/api/admin/winter {on}` → settings `winter` + toRooms act 'winter' → 접속한 모두 새로 고침 없이 바로 (`winterSet`), 접속할 때는 /api/health의 `winter` · Town hi의 `winter`. game.html `WINTER` 블록: 켜질 때만 `assets/img/town/winter/*.webp`(73장 2.6MB, `scripts/img-export/winter-art.py`, 새 건물 그림을 넣으면 ROOF/CAP + `WINTER_SET`에 한 줄)를 받아 `ART[이름]`을 바꿔 끼움(`winterSwap`, 원래 그림 `WINTER.base`) · 바닥은 `paintGround`가 SN이면 눈밭 (그림의 `.sn`이 지금 테마와 다르면 `groundCheck` · `roomGroundFix`가 다시 그림) · 눈 `drawSnow` · 겨울 조명 `LIT_KW` · 분수 자리 트리 `drawXTree`(원본 `내 디자인2/겨울 분수 트리.webp`). 치복동 · 작은 숲 · 바위 골짜기도 겨울, 햇살 밭은 그대로(`winterWarmRoom`). **사용자: 길 · 광장에는 눈 자국 깔지 말 것 (지저분함)**. 켜고 끄는 순간 바닥을 다시 그려 PC 약 1초 · 느린 휴대폰 4~5초 끊김, 켜 둔 동안은 차이 없음 (잰 값)
>
> **2026-12-22 #135 v2 배포 (팝업 다시, 예전 #135 줄과 합침)** (Worker 946205fd-1934-4b7d-b8aa-eb3e0eae35f4 · Pages 5c6a19a8 · 지문 41bf73df → 675ee729 · 소스 d69d0ef · 배포 전 D1 북마크 000003e0-0002769c-00005149-0a66a16d4e64b819767c52d664f8a200, D1 migration 없음, 다음 번호 #136): ✨ 장신구 자동 장착 (`accAuto` · `accAutoPlan` · `accAutoRows`, CSS aa-, 옵션 여러 개 → 칸마다 (값 ÷ ACC_OPT max) 합이 가장 큰 것, 고른 옵션이 없는 칸은 그대로, 기간 끝난 것 뺌, 서버 `/api/acc/auto {s}` = craft.js accAutoH → accPresetUseH, 하나라도 없으면 통째로 거절, 고른 옵션 이 기기 cbt-accauto) · 휴대폰 보스 레이드(body.rdboss) = 채팅 숨기고 `#rdChat` 버튼만, 누르면 `body.rchat` (`raidChatSet`, 레이드마다 꺼진 채 시작, 꺼져 있으면 채팅 소리 · 다른 참가자 말풍선도 없음) · 자동 전투 중 점프 · 공격 버튼 숨김(레이드 + 가로 휴대폰 · 태블릿 사냥터). 계기 = 쫑글이: 거울 마녀 때 휴대폰 채팅 글씨에 눈이 가서 맞음. **스크롤바가 박스 · 글자와 겹치지 않게** (사용자): 스크롤 칸은 margin-right 음수 + 같은 padding-right로 창 여백에
>
> **2026-12-22 #135 배포 (팝업 있음)** (Worker c22a6f82-3cb7-4cb9-8f17-1c1576d109b3 · Pages 3a28519c · 지문 35e94bc7 → 41bf73df · 소스 88cd233 · 배포 전 D1 북마크 000003e0-000005ee-00005149-00540c7232d2413d83d271249eb70426 · **wrangler 마이그레이션 v12 Maze**, D1 migration 없음, 다음 번호 #136): 🔁 레스토랑 재료 교환 탭 (game-craft `SWAP` · `swapN`, **생선살은 생선살끼리 · 작물은 작물끼리만** — 사용자: 일반 5 → 희귀 1 · 희귀 1 → 일반 1 · 채소/과일/곡물 3 → 1, 서버 craft.js `cookSwapH` `/api/cook/swap {a, b, n}`, 기록 cnt.swap · swO_ · swI_, 화면 `rsSwap` · `SWP` · CSS sw-, 이 탭만 아래 조리 현황 없음) · 레스토랑 탭 순서 손질 · 알바 · 일반 · 전설 · 미식 · 교환 · 장신구 칸 오른쪽 위 ⏳(`accSoon` 3일) · P(`accPre`, 그림 `JM_P`) + 정보에 프리셋 이름 (`accPreTxt`) · 세로 태블릿 장착 중 칸. **🌀 미로 (가칭) = 관리자만, 소식에 없음** (game-maze.js 규칙 `MAZE` · maze.js DO · 화면 mz*, 웹소켓 `/bingo-ws?g=maze`, 관리자 → 운영에서 30초 모집). 새 웹소켓은 _routes.json을 안 늘리려고 늘 `/bingo-ws?g=<이름>`으로 · 업데이트 팝업은 이모지를 지우니 h 글은 이모지 없이도 읽히게
>
> **2026-12-22 클로드AI 정직 · 기본 재료 (게임 서버만, Worker 49a4e342-baf8-48ee-92b8-77e4a705fbdd · 배포 전 D1 북마크 000003dd-00027283-00005148-a78122c228aad5974bb63da68f3a3976, 미로 세션이 같은 폴더라 임시 worktree에서)**: 사용자: 잭팟이면 **늘 정직** (heistAct steal false, 훔치기 관련 대사 steal · jail · nosteal · promise · stealcnt · accused도 정직으로) · 기본 재료 많이 경매장에 = `prepTick`(20~40분마다 물고기 · 작물 가방의 전설 빼고 30개 넘으면 /api/cook/prep, 배포 때 두 가방 다 300칸 꽉 차 있었고 손질 기록 없었음) + marketTick `MK_BASIC`(수액 · 송진 · 섬유 · 생선살 2종 · 과일 · 채소 · 곡물: 찾는 사람 없어도 · 거래 기록 없으면 기준 가치로, 30 + 제작용 60까지만 남기고, 한 묶음 약 5만 골드어치 · 최소 20개, 남의 매물 500개 넘으면 안 올림, 먼저 올림) · 매물 6 → 10칸 · 1~2시간마다
>
> **2026-12-22 조용히 (Worker 24958d28-23e3-4219-b201-9a65d57a279b · Pages 83e2d672 · 지문 4542dab0 → 35e94bc7 · 배포 전 D1 북마크 000003dc-0022b328-00005148-ed96974c61eb790b6636d97b80d40712)**: 사용자: 만들고 있는 주문도 순서 바꾸기 — craftMoveH가 다 안 된 주문 모두(제작 중 포함) 받음, 제작 중인 주문이 맨 앞에서 빠지면 다 만든 개수는 그 주문(n = done)으로 남기고 나머지는 새 id · 새 seed · 제작비 나눠 옮김 + 옮긴 주문들 at = 지금 (만들던 1개 진행만 사라짐), 화면은 확인 창 · 칸 수 max(cap, V.length)
>
> **2026-12-22 조용히 사이트만 (Pages 1f1993ec · 지문 d0cdaf27 → 4542dab0)**: 제작 현황 순서 바꾸기 고침 — 아이콘 줄(.rs-slots)이 펼치기 버튼 안이라 누르면 목록이 열리고 닫혔음 → 아이콘 줄 클릭은 펼치기 안 함 + 누르기로 옮김(`RSD.sel` 고르기 .pick → 갈 자리 누르기 → `rsMove`) · 아이콘 그림을 끌면 브라우저 그림 끌기가 pointercancel로 끊었음 → dragstart 막음 · img pointer-events none · pointercancel 정리
>
> **2026-12-22 조용히 (업데이트 소식 없음)** (Worker 663af4ba-fcc2-4f64-a585-04762d693abc · Pages 12963b95 · 지문 14e59e39 → d0cdaf27 · 배포 전 D1 북마크 000003dc-00226ad8-00005148-b6a070171730a7665858dcc7344e785b): 관리자 화면 = 홈에 미니 게임 바로 열기(`admGames`, 운영 탭과 같은 칸) · 🚨 안전은 같은 IP · 기기 계정끼리 거래만(risk.js add가 링크 거래만, 사례에 `moved` 오간 골드, 목록 · 숫자 lk > 0) · 운영 탭 새로(`aop-` 서버 상태 · 미니 게임 · 레이드 · 이벤트 · 관리 · 테스트 서버) / 이벤트 상점 확률 보기 창(.pbo-list grid-auto-rows max-content) 안 내려가던 것 / 홈페이지 유튜브 구독자 수 = 채널 머리 칸 accessibilityLabel '구독자 N 및 동영상'(예전 방식은 추천 채널 숫자를 읽었음, kimchibok-live 958b9377, KV d:youtube.json도 바로 고침)
>
> **2026-12-21 #134 v2 배포 (팝업 다시)** (Worker 8b06ac1f-44cd-425b-8a11-f799780e45b7 · Pages 83642ecd · 지문 9243ab31 → 14e59e39 · 배포 전 D1 북마크 000003dc-001e07ac-00005148-5a08516563e4f2c2d74189f380eeb113, D1 migration 없음, 다음 번호 #135): 12-20~21 채팅 · 건의 수집 반영. 가위바위보 누구나 연 판 = 이긴 경기마다 `RPS.winC` 3 + 응원 보너스 `rpsKo(n, pub)` 참가자 수 절반 · 미니 게임 입장 다시 확인 `miniRetry` (모집 끝 1.5~25초 5번) · 낚시 결과 뒤 쉬는 시간도 fishSpd로 줄어듦 (화면만, 서버 쿨은 던진 때부터라 이미 지남) · `F.bAt` 45초 지나면 F.busy 풂 · 미식 `gmAddOf` 한계점 2배부터 `GM_OVER2_K` 1/9 · 길드 의뢰 식재료(type 식재료) · 생활 효과 표 운 능력치 대박 · 기본 옷이면 신발도 기본 · `ask` 뜬 뒤 0.45초 입력 무시 (연달아 뜨는 창 오클릭) · `hsReshowSoon` (enterRaid/Bingo/Nr/Rps/Jump/Jack 맨 앞) · 점프 레이스 setZoom 막음 + 터치 화면 `#jpChat` (body.jpchat) · groundCheck는 RDX/HT면 미룸 + exitRaid 뒤 바로. **클로드AI 생활만** `BOT_LIFE_ONLY` (bot.js, 사냥 · 레이드 안 감). 못 찾은 것: 빈ㅡ이 작은 숲 → 마을 이동 (시간 남아 있었음, 채집 구역 출입 기록이 서버에 없음)
>
> **2026-12-21 클로드AI 12-20~21 채팅 복기 (게임 서버만, Worker 3dee148d-bc03-418d-a85d-86e9fbf3d6ab · 배포 전 D1 북마크 000003dc-000a9d15-00005147-98a305eefd9d52a9277840ffa8464d5e)**: 사용자 '너무 멍청해서 짜증' → 모르는 말 대답 `smartMiss`(bot-brain)에서 '하나 배웠어요 · 메모해 둘게요 · 기억해 둘게요 · 힌트는 네에 가까워요 · ○○가 궁금하세요?' 없앰, 말의 느낌으로 나눔 (틀렸다 → 사과 · 할 수 있어? → 못 해요 · 깡통/직무유기 같은 놀림 · 올라감/강하다 → 운빨 · 졌다 · '아 클로드야' → 헉 왜요?), 남 얘기(클로드가 · ○○하는 클로드)엔 반쯤만 대답. 새 주제(TOPICS · PRE 맨 앞): acclogin(남의 계정 로그인 거절, actReq보다 먼저) · wsfix(장신구는 세공소) · rps/rpspick/rpslose(가위바위보) · mgcan(빙고 · 넘버 러시 · 가위바위보는 함, 점프만 못 함) · yourgold('나 얼마 있어' = 남의 지갑 몰라요, 예전엔 자기 골드) · scarytale · optaim · promise2 · learnwhere · mayoronly('다 회수해 · 레이드 열어줘 · 로그 확인' = 시장님만). 20초 안 다른 사람의 같은 주제는 한 번만 대답(`LASTK`, 같은 사람이 다시 물으면 대답). choiceReply가 '되어서야 … 올린거야'를 고르기로 읽던 것 막음. bot.js: 장신구 완성은 '세공소에서'(가구만 공방) · Lv.200이면 '레벨 올리는 중' 대신 '골드 모으는 중' · 방송 중이면 핫타임 1.5배 대신 방송 2배 · **옵션 변경권은 9단계 장비에만**(민대21: 낮은 방어구에 낭비) · 옵션 변경 혼잣말 8시간에 한 번. 비교: 9일 11,848줄 중 144줄 바뀜
>
> **2026-12-21 #134 배포 (팝업 있음)** (Worker af555b38-7288-42f9-a6e1-cae6d4212945 · Pages 4f536242 · 지문 1b1acb36 → 9243ab31 · 배포 전 D1 북마크 000003dc-000a69ff-00005147-86290de63ef079ec2804edfaad13b4b1, D1 migration 없음, 다음 번호 #135): 점프 레이스 `JUMPMAP.cd` 5초 뒤 동시 출발(`jpGo` · `jpCount` #jpCd 3 · 2 · 1, endAt · 완주 시각 · minClear도 cd만큼) + 남의 움직임 = 서버가 받은 시각 `at`을 같이 보내고 화면이 0.25초 늦게 재생(`jpOthers`, `o.buf`, 재생 시계 `RD.off`), 화면 0.1초마다 보냄 · jump.js는 받을 때마다(60ms↑) 알림, 1초 15개 제한(**workerd 시계가 메시지 사이에 안 흐를 때가 있어 시간 간격으로 거르면 안 됨**) · 낚을 확률 상한 99% → 100% · 제작 현황 끌어서 순서(`RSD`, `/api/craft/move` craftMoveH: 시작 전 주문끼리) · 과일차 전설 요리도(ldCookH) + 화면 예상 시간 · 퀵 프리셋 펫 먹이 · 놀이감 · 요리(`qpHtml` cdC, qp-it) · #133의 '(무한의 탑 포함)' 문구 뺌
>
> **2026-12-20 #133 v2 배포 (팝업 다시)** (Worker 6e4a01ac-3b86-4475-b37f-f91816ac4072 · Pages ace8ced4 · 지문 f90a9a47 → 1b1acb36 · 배포 전 D1 북마크 000003dc-00044938-00005147-c6ada1240f4bf655f6bf19716381a941, D1 migration 없음): 장신구 = 품질별 굴림 바닥 `ACC_Q_FLOOR`(우수 .08 · 뛰어남 .15 · 걸작 .25 · 전설 .4) + 전설은 값 max(R, R) · 옵션도 두 번 뽑아 가중치 큰 쪽 (**사용자: 두 번 굴림은 화면 · 소식에 절대 언급하지 말 것**) · 테마 가중 `ACC_FOCUS_W`(전투형 ×6 · 생활형 ×3 → 약 80%, 균형형 전투 ×1.6 + 나온 쪽 다음 ×.45) · 펫 친밀도 Lv.100 = `petMax` 상시 켜짐 · 의상 'base' = 기본 옷(갑옷 안 그림, 서버 saveLook 허용) · 채팅 ⚙️ `CZV` 치지직 채팅 숨기기(cbt-czv) · 설정 창 `SETT` 탭 셋 + 스위치(set2-, 시간 미리보기 뺌) · 생활 효과 표 과일차(foodCraftMul) · 이벤트 상점 `lrWire` 한 번 더 · RPS 고침 · 대장간 📜 기록 탭(fe4321c)
>
> **2026-12-20 #133 배포 (팝업 있음)** (Worker 799ffaa7-27f0-4c36-9667-ddbf72408b65 · Pages 47ff83b3 → 고침 0455e664 · 지문 25e1a8b8 → f90a9a47 · 소스 7e5f053 → 58a5892 · 배포 전 D1 북마크 000003db-000e59fa-00005147-a5cb933f21b08ec46f38396d42bef5ce, D1 migration 없음, 다음 번호 #134): 이벤트 상점 랜덤 전설 물고기 · 작물 뽑기 (이벤트 코인 100, game-rules `EV_LG` · `evLgRoll`, 최상급 6종 2%씩, 결과 b._lg → 가방) · 랜덤 뽑기 4종 확률 보기 (`lootOddsShow` · `lgOddsShow`) · 뽑기 그림 ev-lbox/pbox/lgfish/lgcrop (사용자) · 휴대폰 한 줄 카드 · 그림 테두리 #fink 뺌 · 산 전설 요리 레시피 등록 소식. 무한의 탑 2차 화면도 같이 올라감 (관리자만, 탑 왕관은 TOWER.admin이면 tops()가 안 셈). **고침**: 황금 던전(RD) 중엔 bgCheck 등이 RDX()로 끝나 모집을 기억 안 했고, 전리품 던전은 모집 창이 결과 창에 덮였음 → exitRaid · exitHuntView 뒤 `miniRecheck` (창이 비면 asked 지우고 4개 다시 확인)
>
> **2026-12-20 조용히 게임 서버만 (Worker 3692fa9f-f708-4fcc-a21e-2ba01f82b9ef · 소스 d424760 · 배포 전 D1 북마크 000003db-000dfab0-00005147-216e48a1a919224452172f5b344d70a8)**: 경매장 · 길드로 받은 숨겨진 레시피 요리도 먹으면 레시피 해금 (`ldEatH`) + 이미 먹은 요리(cnt.ld_<조합>)도 play()의 `ldLearn`이 도감에 (`life.ldr[k]` 넷째 값 'eat')
>
> **2026-12-20 조용히 게임 서버만 (Worker b97de59a-dacd-4a1f-bbe5-7af2d7f93b6b · 소스 e3bfcd6 · 배포 전 D1 북마크 000003db-000deb87-00005147-6d7eb1517f64a57b8e433242b922975c)**: 전설 요리를 먹으면 activity `ld-eat` (먹은 날 · 시간 KST · 요리 이름 · 조합 · #번호 · 옵션). 초록마녀솥 '전설 요리 증발' 제보는 받은 43개 = 먹은 43개로 먹은 것이었음. 이 배포에 무한의 탑 2차 서버 코드도 같이 올라감 (TOWER.admin이라 관리자만, 화면은 안 올림)
>
> **2026-12-20 🗼 무한의 탑 2차 (사용자 피드백, 여전히 비공개 · 안 올림)**: 탑 안 = 음식(요리 · 미식 스펙 gmFx)도 뺌 (`towerPureFx`) → 전투력이 크게 줄어 난이도 다시 시뮬 `need30` 9.0e6 (1위 29~32F · Lv.200 중간 25F) · 물약 아예 못 씀(usePotion이 RD.tw면 그만, 들어갈 때 체력 · 쿨타임 가득) · 🐾 펫 능력 = 들어갈 때 포만감이 있으면 바로 켜짐, 탑 안 주기는 들어간 때부터(`towerPet` · `towerPetOn`, 일반 층은 R.D를 Don/Doff로 바꿈, 레이드 층은 TWD + DV++), 나오면 마을 주기 그대로 · '가만히 있는 몬스터' 층 · 금주령 특성 없앰 · 보상 골드 1F 5,000만 + 층마다 +5%p(30F 1.2억) + 2배 쿠폰(`COUPONS.exp2/gold2` 1시간, 1.5배와 따로) · 고급 자원 선택권(`TOWER_RTK_N` 개수 표 고정 — 화면 · 서버 MAT_BY v가 달라서 표로) → `life.twi`, 가방 → 소모품에서 `/api/tower/use` · 칭호 선택권 = 전체 칭호 중 없는 것(`towerTkList`, 탑 전용 칭호 6종 없앰, 가방 소모품에서도 고름) · UI 다시 = 휴대폰 먼저(요약 줄 → 탑 → 층 카드, 도전 버튼 크게) · PC 2단(왼쪽 탑 · 오른쪽 요약 · 층 카드 · 다음 큰 보상) · 덮는 창은 body에 붙여 화면 전체 어둡게(`#twOv`) · 설명은 i 아이콘 · 하늘 그림 `tw-sky.webp`(scripts/img-export/tower-sky.py) · 쿠폰 그림 ev-cexp2/ev-cgold2 · tw-rtk/tw-ticket
>
> **2026-12-20 🗼 무한의 탑 전면 설계 (아직 안 올림 · 사용자: 올려도 공개하지 말 것 = TOWER.admin true · 공사중 표지판 유지 · 업데이트 소식 없음, 게임 서버 + 사이트 같이, D1 migration 없음)**: 사용자 위임 (클로드 총 책임, 결정은 추천대로). 규칙 game-tower-rules.js = 정본: 매주 일요일 0시 초기화(`seasonDays` 7, start 12-20) · 1F~40F(`maxF`) · 10/20/30/40 레이드 · 5/15/25/35 엘리트(boss3) · 6F부터 층 특성 `TOWER_AFFIX` 1개, 26F부터 2개 · 카드 14종(복합 4) · 등급 4 전설(`towerGradeW` 층 따라) · 다시 뽑기 주 3번(`towerPicks(s, fl, pr)`, life.tower.rr/pr) · cdr 최대 40%. 난이도 `towerNeed(n)` = 1.05e7 × 1.12^(n−30) (운영 DB 랭커 31명 읽기 · 카드 그리디 시뮬 6주: 1위 민들래 391만 → 29~31F, Lv.200 중간 242만 → 25F, 하위 14~17F) · 실제로 12F를 해 보고 rush sec 56 · still 42. 보상 `towerRew` = 그 주 처음 깬 층마다 골드 1e6×1.1^(n−1)(30F부터 1,590만) + 5층마다 `TOWER_REW_MILE`(파편 · 변경권 · 황금 던전 티켓 · 이벤트 코인 · 등급 업 주문서), 30F = 탑 칭호 선택권 `life.twTk` → `/api/tower/title {id}` → cnt.twt_<id> (칭호 6종 twp_*, 다 가지면 파편 30만) · 도달 칭호 tw10~tw40(cnt.twBest) · tw30w10. 주간 랭킹 `GET /api/tower/rank?w=cur|last`(towerRank, 깬 층 → 먼저 깬 시각 ft) · 왕관 'tower' 탑의 지배자(TOP_KEYS · TOP_TAGS). 화면 game-tower.js: 위 요약 줄(이번 주 · 탑 전투력 · 카드 · 칭호 선택권) · 층 정보에 특성 · 권장 탑 전투력 · 정비하기(prepOpen) · 칭호 고르기 · 랭킹 층. 공개할 때 = `TOWER.admin` false + game-map.js 무한의 탑 soon 빼기 + 업데이트 소식. 분석 자료(운영 데이터)는 scratchpad만, 저장소에 안 넣음
>
> **2026-12-20 클로드AI 성장 · 대화 고침 (게임 서버만, Worker de0ab73b-f0ea-4c65-b4c1-5400217c9ec5 · 배포 전 D1 북마크 000003db-0004dfa6-00005146-2ac5737d9db2dd5c1a1ff14c59bfd5c1)**: **사용자(화남): 누가 들어와도 인사 · 알림 절대 금지** → `frArrive` 끔(`ARRIVE_ON` false) · 먼저 말 걸기 `pokeFriend` 끔 · 대답에 지난 이야기 붙이기 `personalize` 끔. 성장: 무기 뽑기 54만 번(이미 9단계 신화 3개, 방어구 6단계) → `gachaBoxes` 다 9단계 신화인 상자는 안 뽑고 약한 쪽부터 · `incKeep` 향로 값 모으기(향로는 30% 제한 없이) · 강화는 낮은 칸부터 +30, 쓸 골드의 40% · `gearTick` 8~14분마다 장비 파편으로 화려한 변경권(가장 쓸모없는 옵션 줄, `OW` 가치, 한 번 24장) · 등급 업 주문서(9단계인데 신화 아닌 칸, 지금 무기는 뺌). 대화: 시세 알려줘 = 경매장 14일 실거래 (`priceTell`, ask k price) · 직업 · 능력치 · 장비 물음 진짜 값(show st의 ms · eqs) · 돈/뽑기왕 · 밴/교육 · 사기/주작 · 뭐야 · 전용 맵 · 미니 게임 대사 고침. ⚠️ 이 배포 때 무한의 탑 세션이 같은 폴더에서 고치던 index.js · game-rules.js가 1분 동안 같이 올라갔다가 HEAD 사본에서 다시 올림 → **같은 폴더에 다른 세션이 있으면 서버는 임시 worktree(HEAD + 내 파일)에서 배포**
>
> **2026-12-20 역전! 가위바위보 공개 (#132 v 2 팝업 다시) (Worker be110157-e131-45e4-984e-ad00ef38ff6f · Pages 975ed2a6 · 지문 381ec75e · 소스 9819093 · 배포 전 D1 북마크 000003db-00020497-00005146-1dcbb3e8b1f0af96596c4855d22f6254)**: 미니 게임 센터 `miniCard('rps')` · 누구나 열기(mini/open rps 거절 줄 뺌) · 판 사이 화면 = 다음 판 진출자 칩 + 다음 판 부전승 (`rpBrHtml` .rp-gp, 대진표 트리는 사용자가 취소) · 부전승은 판마다 무작위 + 덜 받은 사람 먼저 (rps.js `byeOrder`, players[id].bye) · `RPS.drawMax` 10번 비기면 둘 다 탈락 (결승이면 우승자 없음) · 이미 나온 WIN은 다시 그려도 안 튐 (`RD.wsn`, .still)
>
> **2026-12-19 역전! 가위바위보 고침 조용히 (Worker 370c2d07-4b29-42d9-b549-16e78558717d · Pages 7ac61409 · 지문 6c7ff065 · 소스 5db56e6 · 배포 전 D1 북마크 000003da-0003a084-00005146-cd625e5071d9030fb50df654fc99593f)**: 준우승(결승 패자)은 koBonus 제외 (rank > 2) · 판 사이 `RPS.between` 5.5초 대진표 `rpBrHtml` (이긴 사람 위 칸으로 올라감, 내 경기 맨 앞) · 비김 `redoGap` 1.8초 큰 알림 `.rp-draw` + 다시 고르기 강조(.redo) · WIN 깜빡임 = rpMsg가 소식마다 rpUi(true)로 판을 새로 만들던 것 → hi · rd · gap · end만. 휴대폰 가로 844×390 판 왼쪽 잘림 한 번 보임 (크기 바꾼 직후인지 확인 못 함). 여전히 관리자만
>
> **2026-12-19 조용히 사이트만 (Pages 7d49084b · 지문 6a71dd48 · 소스 71a956b)**: 창을 내린 동안 채집 글자(`townFloat`) · 돌가루 조각(`chopHit` TP)이 쌓였다가 돌아올 때 한꺼번에 떠서 렉 → `fxHidden()`(document.hidden 또는 화면 보호기)이면 안 만듦 + TF 16 · TP 120 상한
>
> **2026-12-19 #132 배포 (팝업 있음)** (Worker 4486976e-1dca-48fa-9bfd-442ffa4ef67a · Pages 51369c09 · 지문 27718dfc · 소스 630c2d6 · 배포 전 D1 북마크 000003d8-0001c2cb-00005145-7a16a4bba91d2e3bed362ea866fa3448 · **wrangler 마이그레이션 v11 Rps**, D1 migration 없음, 다음 번호 #133): 제작 현황 칸 = 건물 제작 레벨 20마다 +1 (Lv.100 8칸, `cqCap`) · 목록 'N 제작 가능' · 한 번에 9999개 (`CRAFT.qtyMax/procMax`, 장신구 · 가구 받기 500개씩) · 빙고 레이스 순위 모두 달림 + 넘치면 밀며 다음 순위 · 세로 태블릿 빙고판 · 개발자가 여는 미니 게임 모집 30초 (`MINI_ADM_REC`). **✊ 역전! 가위바위보 = 공개 전 (사용자: 소식 · 미니 게임 센터에 안 올림)**: 관리자 → 🛠️ 운영 '역전! 가위바위보 지금 열기 · 바로 시작'만, `/api/mini/open {g: 'rps'}`는 localhost만 (진짜 서버 400). 게임 = 서버 DO `Rps` (game-worker/src/rps.js, 웹소켓 `/bingo-ws?g=rps`), 규칙 game-rules `RPS` (koBonus 10 = 나를 이긴 사람이 우승하면), 화면 game.html `RPQ/rp*` (rpView · rpSeat 양옆 자동 자리 · rp-winov WIN · 효과음 rpsTense/rpsEpic/rpsEpic2/rpsSad/rpsClap). 테스트 서버에서 열면 가상 참가자 10명 (`rpsTestNpc`, 목격봇). 공개할 때: game.html miniSheet에 `${miniCard('rps')}` 되살리기 + index.js mini/open의 rps 거절 줄 빼기 + 업데이트 소식
>
> **2026-12-18 클로드AI 구독자 5만 축하 (게임 서버만, Worker b8be9375-8b72-4384-86c3-181f7eb831ed · 배포 전 D1 북마크 000003ce-0003ade3-00005145-32ac19f8a05ae44624286ae004c07539)**: 혼잣말 차례의 25%가 `SUB50K`(김치복 채널 구독자 5만 축하 · 축하해 달라는 말, bot.js) + bot-talk 새 주제 sub50k · sub 대답에 5만. 축하 기간이 끝나면 SUB50K 줄(혼잣말 25%)을 빼기
>
> **2026-12-18 클로드AI 뒷단 이야기 빼기 + 행동 늘림 (게임 서버만, Worker d756a461-b7c4-4949-9692-a608ec3d518e · 배포 전 D1 북마크 000003ce-00038d0f-00005145-108ae067475974b37a08c87787b7822f)**: **사용자 (화남): 업데이트 뒷이야기(남의 기록 안 보기로 했어요 · 고쳤어요 · 업그레이드 중 · 클로드 2.0 · 20분마다 장비 살펴봐요 · 알고 지낸 지 N일째 · 이야기한 게 N번)는 절대 말하지 않음** → truth · snoop · whatknow · upgrade · repeat · mkwhy 대사 바꿈, 들어올 때 인사(frArrive)는 인사만 (지난 이야기 안 붙임, N일 만 → 오랜만), 지난 이야기(TOPIC_BACK)는 그 주제를 다시 꺼낼 때까지 한 번만 (`fr[id].tp.u`). 새 주제 17개(PRE 맨 앞: probtruth · vgive · whatdid · joke2 · trivia · favfood · petq · selective · memo · leviathan · gachaluck · gachawhen · lookbad(→ 갈아입기) · funlife · streamq · bday2 · problem). 진짜로 하는 부탁(actReq, DO_K) 추가: `make`('특수 주괴 만들어 줘' → 레벨 · 재료 보고 주문 또는 왜 못 하는지) · `gchk`('의뢰 남겼어 확인해' → 그 사람 열린 의뢰를 납품, 없으면 만들어서 `S.gdW`로 지켜보다 납품) · `give`(마을 기부: 골드 10% · 목재/석재 반) · 갑옷 맞춰 · 리바이어던 잡아와 · 물음(…거야?)은 부탁 아님. 제작 craftTick 20~40분마다 + 세공소에 찾는 것 없으면 만들 수 있는 가장 높은 장신구 1~2개(없으면 주괴) = 장신구 제작 레벨 올리기. **미니 게임 참가** `miniTick`: 빙고 레이스 · 넘버 러시 모집 중이면 85% 신청 → quiz.js · nrush.js `/bot` 표시 → 빙고는 부른 숫자를 1.2~4초 뒤 칠하고 줄이 되면 1~3초 뒤 외침, 넘버 러시는 라운드마다 안정 위주로 고름 → 끝나면 claim
>
> **2026-12-17 #131 v2 팝업 다시 = 📋 퀵 프리셋 탭 (사이트만, Pages 8bb11b5c · 지문 7aed460d · 소스 cd68c0a)**: 퀵 창 = 🧭 이동 · 📋 프리셋 두 탭 (`quickSheet(edit, sel, tab, keep)`, `S.qtab`, `qkTabs/qkTabWire`). 프리셋 탭 `qpHtml` · `qpAct` (CSS qp-): 직업 = `clsSwitch` (#clsBar 리스너에서 뺀 함수) · 능력치 = `presetPick` · 무기/방어구/장신구 = `gpUseDo` (gpAct에서 뺀 함수, 빈 칸 = /api/gp/save) · 펫 능력 = /api/pet/ab (포만감 50 확인). 누른 뒤 같은 탭을 keep으로 다시 그려 스크롤 그대로. `.sheet:has(.qk)` 580px로 두 탭 같은 너비
>
> **2026-12-17 사이트 조용히 (Pages b1aad5d0 · 지문 7ad7f3e7) + 클로드AI 조용히 (Worker 27854fc6-083d-4be0-8b8c-f567dfe9cd76 · 배포 전 D1 북마크 000003bf-00020a19-00005144-b5702e95655f7e69140a8f7c04aec040)**: 사이트 = 로딩 오류 · PC 장착 중 한 줄 · took j.me · 소리 장치 오류 숨김 · 분해 확인 창 칸(ask의 `html`, CSS dmq-) · 여러 개 분해 줄. **클로드AI (사용자: 너무 시끄러움 · 남이 뭐 잡았다는 말 하지 말라고 했음)**: situ에서 남의 전설 lg_fish · lg_crop 혼잣말 뺌 · say()가 누구에게 하는 말 아니면 20분에 한 번(`LASTIDLE`) · talkLv 절반 · Town botHear = 남 얘기 끼어들기(third) 없음 + 이름 안 부른 말엔 30%만. 남의 성과를 말하는 혼잣말은 다시 넣지 말 것 (하루 117줄이었음)
>
> **2026-12-17 새벽 채팅 · 오류 점검 (게임 서버만 배포, Worker 2dfe06a5-4490-4ac1-84a6-cfe479797700 · 소스 def5ccc · 배포 전 D1 북마크 000003bf-00013180-00005144-265576d1e2605b31c26617140833ed02)**: 클로드AI = 방금(20분 안) 이야기한 사람이 다시 들어오면 frArrive 인사 안 함 · 새 주제 whyzone. **사이트는 아직 안 올림** (3102f28 로딩 오류 · 0a0312a PC 장착 중 한 줄 · def5ccc의 took `j.me?.char` · 'Failed to start the audio device' 숨김 · 분해 창 연장 도구 개수 `accExtDropN`). 확인 필요: 빈ㅡ이 '오른쪽 쯤에 자동 있던 칸이 사라짐' (어느 화면인지 모름)
>
> **2026-12-17 #131 배포 (팝업 있음)** (Worker 91461dc1-c0e3-4102-849b-fe645332d11d · Pages dc420483 · 지문 1c6b6a1f · 소스 4f27ed7 · 배포 전 D1 북마크 000003bd-0009e600-00005143-f0acf722bf56d0e1cf707045c86bf4de, D1 migration 없음, 다음 번호 #132):
> - **💍 장신구 6칸** (`ACC_SLOTS` 반지 2 · 목걸이 1 · 팔찌 2 · 귀걸이 1, 칸 늘리기 없음) · **옵션 ×2.5** (`ACC_V2`, ACC_OPT min/max/cap에 곱함, 새로 만든 것은 data.v2 = 1, 예전 것은 `accOptsOf`가 읽을 때 ×2.5 → 저장값은 안 바꿈, 옵션은 꼭 accOptsOf로 읽을 것). 처음 접속 때 한 번(`life.jw6`, craft.js accLoad): 칸 산 골드 환급(`accSlotPaid`, cnt accSlotRefG) · 넘친 장착은 accV0 높은 것만 남기고 bag · 안내 `life.accRefund` (화면 cbt-accref)
> - **🔧 연장 도구** `acc_ext` (`ACC_EXT_TOOL` · `ACC_EXT_MAT`, game.html에도 `MAT_BY[ACC_EXT_MAT.id] ||=` — game.html은 game-life를 ?v=로 따로 불러 MAT_BY가 다른 객체), 세공소 `make_acc_ext` (일반 주괴 6 · 수정 세공석 1), 경매장 · 길드(guildItem) 거래. 연장 1번 = `accExtN` = accV0 ÷ 10만 개, `/api/acc/extend {uuid, tool: 1}` · `/api/acc/extend-all` (`accExtendAllH`, 28일 가까운 것 건너뜀). 분해 = 재료 한 개씩 `ACC_SALV_P` 50% + 도구 `accExtDrop` (25% × 가치/20만). 사냥형 전투 옵션 가중 `ACC_COMBAT_W` 3. 특수 주괴 미스릴 2 · 승급 고급 주괴 12 · 석재 150
> - **장신구 기간 박스** `#accExChip` (위쪽 버프 박스 시스템 hudIcons/hudActions/timers, 끝난 것 있으면 빨강, 누르면 상세 → 내 장신구)
> - **🏪 길드 납품소** (모험가 길드 탭 'npc', game-guild `GUILD_NPC`: 목재 1점 기준 · 납품 = 기준 가치 ÷ 20 · 교환 = ÷ 10, 15가지 주간 한도 `week` = 일요일 0시 `npcWeek`, 저장 `life.gnp` 포인트 · `life.gnw = {w, n}`, `/api/guild/npc/give {items}` · `/api/guild/npc/buy {id, n}`). 화면 `npBody` (np2- CSS, 카드 + 아래 편집 칸 밀대 · 빠른 버튼)
> - 공동 건설 **마을 텃밭 증축** farm2 (치복 성 다음, growSpd 5 · replant = 수확 응답에 바로 plant all) · 넘버 러시 중 #chat · #feed 위 층 + `nrFit` 판 크기 · 펫 다시 꺼내도 버프 주기 이어짐 (petWear abAt 유지, #86)
>
> **2026-12-16 조용히 사이트 다시 (Pages 63b14752 · 지문 464a2b7d)**: 전설 요리 · 미식 스펙 탭을 내려 두면 저절로 위로 가던 것 = 레스토랑 창(craftSheet)을 다시 그릴 때 `.rs-leg`에 data-sc가 없어 스크롤 기억을 안 했음 → `data-sc="rsleg"` · `"rsgm"` + cfInputs의 scroll 기억은 `p.isConnected`일 때만 (떼어진 칸의 늦은 scroll 0이 기억을 지웠음) + 다음 장면에도 한 번 더 맞춤. 새 스크롤 칸을 만들면 data-sc를 꼭 달 것
>
> **2026-12-16 조용히 사이트 (Pages 4328f860 · 지문 35159afb · 소스 47bef13)**: 레스토랑 전설 요리 → 숨겨진 레시피 도감 휴대폰 기준 다시 (`ldDexHtml`, CSS `ldx-`): 위 찾은 수 · 막대 → 🐟 물고기 기준 / 🌾 작물 기준 (`LDS.dk`) → 재료 칸(찾은 수, 다 찾으면 금색, `LDS.fx`) → 고른 재료의 레시피만 + 누르면 그 묶음 아래 자세히. 누를 때 스크롤 = `ldKeep(fn, after)` (다시 그린 그 자리에서 바로 + 다음 두 장면, keepScroll은 다음 장면에만이라 잠깐 튐) · 자세히가 가려지면 `ldShowDet`가 그만큼만 내림. 클래스 이름 `.c`는 다른 데서 flex라 쓰지 말 것 (`lcr`). 망령 해파리 숨겨진 레시피 = 4개 (물고기마다 3~7개, 리바이어던 7)
>
> **2026-12-16 🤖 클로드AI 채집 구역 (게임 서버만, Worker 249c5281-4b1b-4e6f-bb44-71c9576d30a2 · 소스 07aa744 · 배포 전 D1 북마크 000003bb-00020ef9-00005143-3962d1852666020d4ca75fff271357f3)**: 생활 차례마다 70%로 작은 숲 · 바위 골짜기 (`GA_BOT`, `gaEnter` = 진짜 /api/gather/area enter + lease, `gaTick` = 한 차례에 20초쯤 다 자란 노드를 4초쯤마다 /api/gather {au: 1}, show의 room2 = 구역 방, 생활이 끝나거나 레이드면 `gaLeave`). 조건 = 그 생활 Lv.20 (배포 때 클로드AI 벌목 · 채광 Lv.12 → 20 되면 저절로 들어감). 낚시 · 밭 구역은 아직 안 감. 테스트 서버에서 100초에 나무 10그루 · 이용 시간 쌓임 · 나올 때 입장 정보 지워짐 확인 / **고친 것**: Town이 채팅 부탁을 `{k: 'do', ...ask}`로 보내 k가 pull · mode · cls · come으로 덮여 봇 /ask가 버렸음 (12-15부터 '뽑아 · 생활해 · 이리 와'가 대답만 하고 안 했음) → `DO_K` 이름도 받음 · 'nowish'도 /ask 저장 목록에 (앞선 배포에선 대답만 했음)
>
> **2026-12-16 조용히 사이트 (Pages 187dab66 · 지문 043352d6)**: 입장 때 '서버에 연결할 수 없어요' 제보 → /api/me 연결 실패는 두 번 더 시도(`meRetry`) · 로그인 버튼도 groundReady 기다림 · 바닥 그림이 없으면 풀색 + groundCheck 바로 + 오류 기록 '바닥 그림 없음' / '바닥 다시 그리기 모두 실패'(얼마나 자주인지 관리자 🐞에서 확인). 원인은 못 찾음 (서버 정상, PC 2000×983 테스트 서버에선 재현 안 됨)
>
> **2026-12-16 🤖 클로드AI 복기 + 생활 시간 (게임 서버만, Worker d2e3513b-3955-4aad-8559-53143e757e55 · 소스 82f42c3 · 배포 전 D1 북마크 000003bb-0001ce55-00005143-2b2580fe7b0a1879ee4707b55186b48a)**: bot-talk 새 PRE whatknow · cheatreq · nowish(→ Town ask 'nowish' → bot `S.noWish` 6시간 분수 안 빔) · makereq · please · already200, out()이 Lv.200이면 '200까지 · 갈 길이 멀어요' 줄 뺌, bot-mind 지난 이야기(TOPIC_BACK)는 사람마다 하루 한 번(`TBUSED`). **사용자: 생활 70% 넘게** → `BOT` hunt [5, 8] · life [50, 65] · town [2, 4] + 레이드 들어갈 때 하던 일 `S.pm/pr` 기억 → 끝나면 이어서 (예전엔 늘 사냥부터) = 30일 흉내 생활 73% · 사냥 10% · 레이드 13% · 구경 4%. 채집 구역(개인 맵)은 아직 안 감 (마을 자리에서 화면 보호기 생활). 비교: 12-15 밤~12-16 낮 239줄 중 5 바뀜
>
> **2026-12-16 #130 배포 (팝업 있음)** (Worker 08871761-d687-4906-b573-70f507285d19 · Pages 29b7561a · 지문 aeb99f1b · 배포 전 D1 북마크 000003bb-0000cb7a-00005143-a26b4b7eda7dfef4ec3cce6da24dce67, D1 migration 없음, 다음 번호 #131): 🌾 전설 작물 = 호미 Lv.1부터 (game-rules `HOE_LEGEND` 1/30 %p × 호미 Lv, Lv.10 0.333% = 예전 최고 비료, `hoeLegend`, 낮은 호미는 `HOE_LEGEND_LV` 6 전설까지 · 무게 제한 없음 = 낚시 ROD_LEGEND와 같은 방식, 비료 전설 칸은 시작할 때 일반으로 옮김 → 비료는 희귀만) · 전설 마을 채팅 알림 = 최고 등급 6종만 (`LEG_ALERT` 물고기 2,500만 · 작물 5,000만 = 수정 리바이어던 · 강의 용 · 은하 고래 · 세계수의 열매 · 달빛 산삼 · 태양신의 옥수수) · 휴대폰 제작/조리 현황 두 줄 고정 (rsStatus ≤760px grid 'h claim' / 'slots tm', `.rs-tg` display contents) · 경매장 mkMine 판매 중 매물에 data (가구 효과가 기본값 '최대 체력'으로 보이던 것)
>
> **2026-12-15 관리자 화면 리뉴얼 + 부정 거래 검토 절차 = 조용히 배포 (어디에도 안 알림, 업데이트 소식 없음)** (Worker 896d7923-f447-41f0-97f9-64eb813db333 · Pages c186aa0b · 지문 74257410 · 배포 전 D1 북마크 000003b6-00007606-00005142-7d0a3b7e0700e9bc1f22c0d0f57045d3 · **D1 migration 0048_risk**): 사용자 '의심 탭에 모두 잡혀 의미 없음' (본 서버 하루 접속 26명 = 의심 26명: 빠른 성장 · 돈 기준이 예전 경제, 자동 생활 · 보호기도 매크로로 셈) → guard.js 빠른 성장 · 봇 시간 · 반복 표시 끔(예전 표시 지움). 새 `game-worker/src/risk.js` (근거: 작업장은 여러 계정 → 한 계정으로 가치가 한쪽으로 흐름 · 거래망 분석, SIGCOMM 2011 · AAAI 2011 · 엔씨 WWW 2018): 한 시간마다 `riskScan` = 지난 30일 경매장 판매 · 길드 의뢰를 시세(품목 개당 30일 중간값 3건↑, 없으면 v · MAT_BY v)와 비교, 1.6배↑ 비싸게 사 줌 / 절반↓ 넘김(차이 100만↑) = 치우친 가치, **같은 IP · 기기 계정끼리 거래는 시세대로라도 모두 쌓음 (how 'link', 사용자)** → 받는 사람마다 `risk_cases` (점수 = 수입 몇 시간어치 × 같은 IP면 2 + 보낸 사람 수 + 같은 IP 거래 0.5/건). 조치 `riskAct` ok 30일 숨김 · warn(`life.rwarn` → 화면 `#rwGate` 확인해야 닫힘) · claw 골드 회수 · tban `users.trade_until`(PRO_PATH 거래 막음, 받기 · 취소는 됨) · ban, 결정 뒤 새로 많이 받거나 같은 IP 거래가 늘면 다시 검토 대기, 모든 결정 `risk_log`. 관리자 화면 큰 탭 6개 = 🏠 홈(요약 · 처리할 일 · 사람 찾기) · 🚨 안전(검토 대기 · 신고 · 기타 신호 · 채팅) · 👤 사람(+ 거래 검토 · 거래 정지) · 🛠️ 운영 · 📊 통계(경제 · 되팔기 · 제작 · 기기) · 🐞 오류 (+ 🧪 치트), 예전 탭 이름은 `ADM_TOP`으로 알맞은 작은 탭에. 🛡️ 버튼 숫자 = 검토 대기 + 신고. 테스트 서버에서 가짜 거래로 확인함 (시험가나27 → 다라 5천만 · 마바 길드 3천만)
>
> **2026-12-15 조용히 (업데이트 소식 없음) = 동일 IP 계정 안내 팝업** (Worker ed3a7a3e-3afe-4a99-9dce-1d7c71e2489f · Pages c30d465f · 지문 f25126a1 · 배포 전 D1 북마크 000003b5-00074474-00005142-e9fa7256d032601f1ba70f6468f07daa, D1 migration 없음): 같은 IP 또는 같은 기기(access 표 ip · dev 해시)로 접속한 다른 계정이 있으면 /api/me 응답 `ipw` → 화면 `ipGateShow` (`#ipGate`, 닫기 없음, ‘동의합니다’ 입력 → `/api/ipwarn` → `life.ipAg = {ids, at}` + activity 'ipwarn'). 묶인 계정이 새로 생기면 다시. 관리자 · 테스트 · 클로드AI · zz는 셈에서 빠짐 (`ipLinks`, `ipWarnNeed`). 문구 = 사용자가 준 글 그대로. **거래(경매장 · 길드)는 막지 않음** (사용자: 막지 말자). 배포 때 해당 4쌍: 0루트0–슈히 · 끼리코–달디단 · 잠자는 우주과학–초원이 · 재빵인데요–비형
>
> **2026-12-15 #129에 더해 조용히 (팝업 없이 소식 줄만, v 3 그대로)** (Worker ee2d09b6-e620-4cf3-9067-ebc6a42b82ce · Pages b45aa025 · 지문 08fd623e · 배포 전 D1 북마크 000003b5-0006eb33-00005142-e8dfeeebb499e3b6f92e953b67abb138, D1 migration 없음): 퀵 즐겨찾기 · 자동 생활 체크 = 캐릭터 저장 `life.uset = {qfav, aup}` (`/api/uset`, 화면 `usetPush` · `usetSync`(applyMe 끝): 서버에 없고 이 기기에 예전 cbt-qfav · cbt-aupick이 있으면 올림, 있으면 서버 값으로 이 기기를 덮음) · 레스토랑 전설 요리 재료 고르기 = 창 안 팝업 `ldPickPop` (.pt-pop, 가방처럼 휴대폰 4칸) + 휴대폰 전설 요리 · 조리 현황 한 줄 · 빛 효과 렉 (`LIT.sh` 그림자 한 장 · `litBoard` 빛 판 0.2초 · 물 반짝임 삭제) · 이벤트 버튼 아이콘 외곽선. 같은 날 조사: 바위골 → 빙고 → 마을 제보는 기록상 빙고 모집 중(21:09) 이미 마을이었음, 테스트 서버에선 빙고 복귀 정상 (원인 못 찾음)
>
> **2026-12-15 🤖 클로드AI 크게 업그레이드 (게임 서버만, 소스 9396e77 · Worker ec1cca98-9a15-413b-8a98-e95cbe0f53ed · 배포 전 D1 북마크 000003b5-000061cf-00005142-d52e632a507bd336e964854d8c245afa)**: 새 파일 `game-worker/src/bot-mind.js` = 대화 두 번째 층 — Town botHear가 대답 전에 ClaudeBot `/ctx?id=`(그 사람 진짜 상태 `meOf` · 친밀도 fr, 3분/2분 기억)를 받아 `personalize`(bot-talk.js): 뻔한 대답(smart0 · call · answer · greet …)만 그 사람 이야기로 바꿈(그새 오른 레벨 · 전설 · 강화 · 랭킹 · 지난 주제 `TOPIC_BACK`, 물음 · 시킨 말엔 안 끼움, 사람마다 5분에 한 번 `PME`) · 클로드가 물어본 것 `q`(remember 넷째 값, `qOf`)에 대한 대답 `qaReply`('레벨은요?' → '난 200이야') · 고르기 `choiceReply`('고양이가 좋아 강아지가 좋아?') · 부탁을 진짜로 `actReq` → Town이 ClaudeBot `/ask {k:'do'}` → `doReq`(방어구/무기/스킨 뽑기 결과 말함 · 직업 바꾸기 `S.clsHold` 2시간 · 생활/사냥 `S.forceNext` · 이리 와 `S.comeTo`) · 같은 사람 되풀이 막기 `freshFor/saidTo` · mkwhy(왜 저런 거 팔아) · plan(이제 뭐 할 거야, show st의 next · cf · gd · mk) · 인사해 · 그만 괴롭혀. **친밀도** ClaudeBot 저장소 `fr`(Town `/talk`가 이름 부른 말마다 +1, 하루 6까지, snap = 다음에 '그새' 비교) · `frIds`(5점↑ → show의 a.fr → Town join이 `/arrive`) → `frArrive`(3시간에 한 번 · 전체 4분 간격 · HUSH · talkLv) · `pokeFriend`(30~60분마다, 10분 안 채팅한 친한 사람, 4시간에 한 번). 혼잣말 60% = `situ`(남의 전설 · 곧 레이드 · 마을 사건 · 핫타임 · 새벽 · 분수 1억↑). **제작** `craftTick`(40~80분, 다 된 것 받기 → 건물마다 하나 주문, 수요 `demand()` = 7일 남이 산 것 + 열린 길드 의뢰, 클로드 자기 거래 뺌, 제작비 = 골드 3% · 300만까지, 가공품 300 · 장신구/가구 20까지, 목재 500 · 석재 300 남김, 결과물 재료 모자라면 판자 · 주괴부터). **경매장** marketTick 다시: 찾는 사람 있는 품목만(`hot` = 7일 3번↑ · 2명↑ 또는 길드 의뢰), 실제 묶음 크기(중간값), 최근 20건 중간값(평균보다 크면 평균), 묶음 3만 골드 아래 자투리 안 올림, 만들 재료는 20번 만들 만큼 남김, 만든 장신구 · 가구는 같은 품질 거래가(없으면 기준 가치) 한 번에 2개, 동시에 6개. 테스트 서버만 `/api/bot/reset`(제작 · 경매장 다시 보기). 대화 비교: 12-14~15 채팅 2,313줄 중 대답 95줄, 27줄 주제 바뀜 (메모해 둘게요 · 듣고 있어요 → 맞춤 · 고르기 · 진짜로 하기). DB 사본(8791) 시험: 판자 100 · 수정 세공석 → 수정 목걸이 · 옷장 · 일반 주괴 제작, 수액 160개 개당 49,982(실거래 중간값) · 수정 목걸이 100만(같은 품질 중간값) · 옷장 11,506(기준 가치)
>
> **2026-12-15 #129 v3 배포 (팝업 다시, 위에 2줄 얹음)** (Worker 7e92ffb0-f43e-4f84-b269-c5c9807301d1 · Pages 33d52841 · 지문 035bf10a · 배포 전 D1 북마크 000003b4-00004faa-00005142-40503d44726beb5ae430132880f3b1a3, D1 migration 없음, 다음 번호 #130): 🍽️ 미식 스펙 한계점 `GM_LIMIT`(game-legend.js: 전투 · 골드 · 경험치 · 치명타 피해 · 전리품 · 생활 50, 이동 30, 대박 2) · 넘는 몫은 먹을 때 `GM_OVER_K` 1/3 (`gmAddOf`, gmEat = 서버 craft.js도) · 이벤트 버튼 테두리 · 기간 이벤트 `EV_TIMED`(채집 구역 사과 보상 `GA_BONUS`는 이제 game-life.js) + 지난 이벤트 탭 · 퀵 즐겨찾기 `QFAV`(cbt-qfav) · 퀵 텃밭 = 창고 앞 · 채집 구역 → 퀵 던전 → 원래 자리 (`dgGatherSave/Back`) · 햇빛 빛줄기 고정형(멀리 이동 · 확대 · 해 이동 때만 0.6초 겹쳐 바꿈) · 사냥터 목록 · 전리품 던전 창 · 휴대폰 경매장 판매 중 · 제작 상세 · 미니 게임 센터 정리
>
> **2026-12-15 #129 v2 배포 (팝업에 한 줄 더, 예전 줄 그대로)** (Worker a850eb0c-d7ce-470e-b2f6-1b36ad192aa4 · Pages 6ee7d3d0 · 지문 bcf409ba · 배포 전 D1 북마크 000003b1-00023b43-00005141-7a6e88689eb2b61c3e56f693d09ae68c, D1 migration 없음, 다음 번호 #130): 최상급 전설 작물 c61 달빛 산삼(채소) · c62 태양신의 옥수수(곡물) 5천만 · 그림 20도 기울임 + 숨겨진 레시피 7개(최상급 물고기 f32 · f68 · f69 × c40 · c61 · c62 = 9가지, 그림 `텍스쳐 템플릿/생활/전설요리/<이름>.png` → ldish-each.py) · 모험가 길드 특수 미끼 · 비료 의뢰 + 장신구 주문 제작 수치 범위 · 채집 구역 · 사냥터 자동 버튼 숨김 · 시작 안내 창 '일주일간 보지 않기'(cbt-guide-skip = 'w:' + 끝 시각, `guideHid`) · 테스트 서버 '랭킹 1위로 플레이' = 민대21 + 실물(copy-top.mjs <닉네임>)
>
> **2026-12-15 #129 배포 (팝업 있음)** (Worker 18a4e3fc-213c-44c2-9b15-8d7d08ebd813 · Pages f5759c98 · 지문 179a5e79 · 배포 전 D1 북마크 000003b0-00129cd2-00005141-25984aeee495c57494f69c76f846b2f4, D1 migration 없음, 다음 번호 #130): 아래 '아직 안 올림'인 이벤트 탭 · 생활 화면 보호기 = 실제 자동 생활 · 건의 게시판 5일치 · 새 장신구 2종 모두 올라감 + 화면 보호기 중 효과음 끔(`SFXG.sv` getter = SV.on && !SV.quiet, 배경 음악은 그대로) + 채팅 자랑 그림(bg 'it'의 `ic` = 물건 id 또는 'ld:<그림 키>', town.js cleanBg가 확인, 화면 `bragPic`) + 황금 던전 소탕 = 한 판 최고 수익 `life.gdg.top` × `GDG_SWEEP_K` .8 (기록 없으면 다 잡은 단계 골드의 80%). 새 직업은 소식 · 팝업에 없음 확인
>
> **2026-12-15 🎉 이벤트 탭 (아직 안 올림)**: 오른쪽 버튼 메뉴 밑(PC 미션 위 · 휴대폰 임무 위) `#eventBtn` → `evTabSheet()` 목록(진행 중이면 빨간 점 · '진행 중') → 누르면 상세(‹ 뒤로 · ✕). 목록 `EV_LIST()`: 상시 이벤트 매일 핫타임(FAKE_LIVE 21~23시) · 방송 보너스 x2(LIVE_FX). 새 이벤트는 EV_LIST에 한 줄 (`eventSheet`는 이벤트 상점이라 이름 다름)
>
> **2026-12-14 생활 화면 보호기 = 실제 자동 생활 (아직 안 올림)**: 예전엔 서버 추정(SAVER.life 등 고정 횟수)이라 벌목만 기준 화면 약 890그루/시간 → 보호기 약 150그루. 이제 마을 자동 생활(카페 알바만 빼고)은 보호기 · 창 내림 동안에도 svStart가 update()를 그림 없이 돌려 진짜로 캐고 낚음 (보일 때 setInterval 50ms, 숨김은 워커 타이머 BGT, `SV.real` = svSnap 기록 → 깨우면 svDiff로 결과 창, /api/saver 신호 안 보냄). 결과: 화면 891 · 보호기 879 · 창 숨김 828그루/시간, 낚시 화면 195 · 보호기 251번/시간(짧은 시험 흔들림). 다른 기기: 서버 notSaverLife(c, at, b)가 직접 생활 요청이 오면 예전 보호기 신호(sv)를 지우고 막지 않음 (예전 409로 5분 막힘) + `life.lfDev`(마지막으로 직접 생활한 기기) 2분 안 다른 기기 보호기 신호는 svStop. 휴대폰이 앱을 내려 멈춘 동안은 생활이 진행되지 않음 (예전과 같음, 사냥처럼 따라잡기 없음)
>
> **2026-12-14 건의 게시판 5일치 반영 (아직 안 올림, 게임 서버 + 사이트, D1 migration 없음)**: #84 한 줄 소개를 바꿔도 자리 그대로 (applyMe keep) · #76 휴대폰 세공소 '내 장신구' 바깥 스크롤 기억(data-sc aw) + 일괄 분해 줄을 목록 위로 (≤980px, 장비 가방은 그대로) · 320px 장착 칸 넘침 · #78 레이드 자동 전투 = 공격 · 스킬만, 다가가기 없음 (딜량 시험 RD.rtAim만 예전처럼) + 못 가는 끝을 누르면 목표 지움 · #82 장신구 · 미식 '치명타 확률' → '치명타 피해' (값 ×4: ACC_OPT critD .4~2 · 예전 장신구는 accOptN이 옮겨 읽음, 미식 GM_CRIT · gmCritFix가 fixLife에서 gm.crit · ldi 옮김, 경매장 · 길드 · 화면 gmNorm) · #83 펫 능력 바꾸기 = 기다림 없이 포만감 50 (PET.abFull, 처음은 무료) · #81 사파이어 목걸이 옵션 수치 ×0.65 → ×0.8 + 생활형 새 장신구 세계수 반지 ring_world(4단계 ×0.9, Lv.60) · 심해의 목걸이 neck_abyss(5단계 ×1, Lv.80) (game-legend ADD, 그림은 임시 사본 → 사용자가 '텍스쳐 템플릿/생활/세계수 반지, 심해의 목걸이.png'를 주면 life-sheets.py) · #73 전리품 던전 ⚡ 소탕 = 티켓 1장 · 직접 깬 최근 판(life.ldLast, hunt/leave가 기록) 보상의 3분의 2 (LDG_SWEEP, /api/ldg/sweep) · #79 대박이면 고급 채집물도 2배 (rare.x2, saverRare도) + 자동 생활 · 채집 구역이 고급 나무 · 바위 먼저 (AU_NRANK) · #77 장신구 잠금 data.lock (/api/acc/lock, 분해 · 연장 재료 · 경매장에서 빠짐) + 옵션 검색에 맞는 줄 색칠 · #75 가구 분해 품질로 고르기 (lb3-dmq) + 제작 상세 '효과 세기 ×' · 낡은 장화 분해 → 야생 가죽 (/api/fish/boot, 낚시점 팔기 탭) + 레스토랑 손질 알바가 일반 물고기를 고르면 장화도 분해 (PREP_BOOT)
>
> **2026-12-14 #128 v4 배포 (팝업 다시, 클로드의 사과문)** (Worker 6ae05a63-5f6a-4ad8-b869-e690617de806 · Pages d6d9943e · 지문 3ca4fbed · 배포 전 D1 북마크 000003b0-00103d61-00005141-748c5dc081dbba041cb1dfee54a0f760, D1 migration 없음): 아래 VIP 제보 · 보호기 사냥 = 실제 사냥 모두 올라감. 업데이트 소식은 앞으로 짧게 · 팝업 · 본문 모두 명사형('이벤트 탭 신설', 문장으로 끝내지 않음) · 사과는 클로드 이름으로 (사용자)
>
> **2026-12-14 VIP 제보 · 화면 보호기 사냥 = 실제 사냥 (#128 v4로 올라감, 커밋 501594b · e742176)**: ① 다른 기기 이어받기: 집 PC 보호기 신호(/api/saver)가 계속 와서 서버가 휴대폰 화면 처치(hk)를 버리고 기록 속도로만 계산했음(재현 60초 80 → 11) → 서버 hk가 오면 보호기 끝 · `life.hkDev`(마지막 화면 보고 기기) · 2분 안 다른 기기 보호기 신호는 `svStop` · 화면 showAway면 보호기 멈춤, 요청에 기기 `b._dev`(X-Dev) ② 사용자: 보호기여도 실제 사냥과 같아야 함(버프 켰다 끈 속도가 남으면 안 됨, 누락 0) → 일반 사냥도 보호기 · 숨은 창 · 미니 게임 중 `bgHunt` → BGD가 그림 없이 update, huntSync가 hk 보고 (`SV.acc` = 결과 창 합, 서버 가상 계산 · hkr 안 씀) · 휴대폰 멈춤 뒤 최대 1시간 따라잡기 `bgCatch`(20초씩, `bgYield` MessageChannel) · 따라잡는 동안 보고 미룸(`BGD.busy/wait`) · hk.cov(화면이 계산한 초) → hunt.js online · 처치 한도 · 서버 `HUNT_CATCH` 1시간 안엔 hk 없는 요청으로 자리 비움 먼저 정산 안 함(두 번 받기 막기) · 종류당 2만. 시험(시험용 코드 없이): 보이는 89 · 창 숨김 90 · 다른 기기 신호 86 · 90초 완전 멈춤 뒤 1분 87 (먼저 온 요청 0) · 진짜 보호기(테스트 서버 전용 치트 '⏱️ 보호기 10초 시험' 스위치 `svIdle` · localStorage cbt-svfast) 1분 80 · 깨운 뒤 85
>
> **2026-12-14 #128에 더해 (팝업 없이 소식 한 줄)** (Worker 7467f3b9-5650-417e-ad66-d7df7932e8a8 · Pages 7f3a6406 · 지문 bcf1a845 · 배포 전 D1 북마크 000003b0-000e80ac-00005141-f8374b2fa6adb82032ce0fdcf1b0fb4a · **D1 migration 0047_perf_log**): **느린 기기 사냥 고침** = frame()이 한 장면에 0.05초까지만 흘려 1초 20장면 아래 기기는 게임 시간이 느려 처치 · 보상이 줄었음 → 모자란 시간을 0.05초씩 나눠 update (최대 0.25초 따라잡음). 시험: 1초 4장면 예전 30초 4마리(0.19배) → 46마리. 화면 처치 = 처치 숫자 = 서버 저장값 일치 확인 · **순위권 10명 기기 속도 기록** (`PF`/`pfTick`/`pfTake` → hk.fp → 서버 `perfAcc` · `perfTop` = 레벨 순위 10명만, 5분마다 perf_log, 30일) → 관리자 📱 기기 탭 '순위권 10명 사냥 기기 속도' (`perfCard`, `/api/admin/device`의 perf, `?pd=` 날 수) · 테스트 서버 전용 ⚡ 공속 · 이속 시험 (`asTest`, 향로 10단계: 공속 0→24% 처치 +3%, 이속 10→55% 차이 없음 → 민대21 1분 74마리(같은 힘 시험 140)는 장비가 아니라 기기로 추정) · 염라 연출 사용자 그림(공개 전, 그림은 염라 연출이 생길 때만 불러옴)
>
> **2026-12-14 #128 v3 배포 (팝업 다시)** (Worker 4855f461-2219-4bef-a6fc-3db6edd5e492 · Pages 8b01bb39 · 지문 bc893399 · 배포 전 D1 북마크 000003b0-000d19ca-00005141-3038085af0f4bbcf7ce9e0d651c8b237, D1 migration 없음, 다음 번호 #129): 창을 내리면 채집 구역 4곳 자동 진행이 거의 멈추던 것(크롬이 타이머를 1초 → 5분 뒤 1분에 한 번으로 늦춤) = 숨겨진 동안 웹 워커 타이머 `BGT` (svStart 구역 분기 · sleep) + 보상 `GA_BONUS` (gather-area.js, 12-15 ~ 12-21 하루 +2시간) · 넘버 러시 안정 `nrA` 점수의 30% → 18% · 경매장 · 길드 · askNum 숫자 칸 쉼표 + 한글 단위 (`numc` · `korUnit`, 값은 숫자만 · FormData는 formdata 이벤트로) · 능력치 i 설명 body의 `#stTipF`로 · 거울 마녀 아이콘 mw-head · 마을 바다 반짝임 · 단축키 유지 · 레이드 도우미 공격 연출이 분신 · 거울로
>
> **🔒 공개 전 직업 = 스트랭스(마법사) · 염라(검사, 버서커 자리) · 래피드슈터(궁수) — `dev: 1`, 관리자만 (2026-12-14 사용자: 어떤 형태로든 노출 금지)**: 업데이트 소식 · 팝업 · 가이드에 쓰지 말 것. 전직관엔 ??? 카드만 · 남에게 보이는 쌍검/2배 지팡이(lookRow/lookOf의 ysw · stf)는 dev면 안 보냄 · 레이드 연출 공유(js)는 dev면 안 보냄 · 프로필 처치 기록은 관리자만 · 문양 그림은 미리 안 받음. 연출 파일 game-strfx.js(스트랭스) · game-yeomfx.js(염라, 선 없이 면 · 칠흑 · 암적 · 핏빛 · 탁한 금), 수치는 염라 = 팔라딘 그대로 · 스트랭스 = 워록 그대로. 확인 그림 plan/strfx-sheet.html · plan/ymfx-sheet.html (headless 크롬으로 찍음). 코드(js 파일 · 주석)에는 이름이 남아 있음
>
> **2026-12-14 조용히 (업데이트 소식 없음)** (Worker 78efcb9d-4e38-482d-a04a-c2fdcde88892 · Pages 04bdbfd5 · 지문 e05b5114 · 배포 전 D1 북마크 000003b0-000aed44-00005141-304fa54b8f23aabcc2acd921df13742f): 길드 주문 제작 대표 옵션 '옵션 무관' (`o: 'any'`, game-guild gsParse · gsMatchInst · gsMatchLd · gsOptName) = 기본값 · 창 안에서 끌다 밖에서 놓으면 창이 꺼지던 것 (`modalDownIn`: 바깥에서 누르기 시작했을 때만 닫음)
>
> **2026-12-14 #128 v2 = 🍎 새 과일 9종 (팝업 다시)** (Worker 0ea9ea77-4270-4e5e-9e9b-44f7eac54059 · Pages 70b3062c · 지문 5310c92d · 배포 전 D1 북마크 000003b0-000ad93b-00005141-20d81e1eb4140a38fc626f7112543ac9, D1 migration 없음): 일반 과일 c52~c60 사과 · 배 · 복숭아 · 포도 · 귤 · 체리 · 키위 · 레몬 · 바나나 (game-crop.js, game-life `CROP_ING` fruit) → 수확 중 과일 약 12% → 33%. 그림 = 사용자 판 한 장 3×3 (원본 `텍스쳐 템플릿/내 디자인3/과일 9종 (사과~바나나).webp`, 바나나 위 제미나이 별은 주변 두 색으로 메움). 희귀는 과일 · 채소 · 곡물 5종씩이라 안 늘림. 작물 도감 60종
>
> **2026-12-14 #128 뒤 조용히 (사이트만)** (Pages 144ca5b1 · 지문 88ac252a): 강바만 물 반짝임 줄임 (구역 `LIT.Z`면 물 칸 35% · 짧게 · 세기 35%)
>
> **2026-12-14 #128 팝업 배포 (quiet 뺌)** (Worker 1ab47f63-bed5-4c9e-a8c9-5d6dd3523e19 · Pages fd375b7e · 지문 8a6cf164 · 배포 전 D1 북마크 000003b0-000955a1-00005141-495d00f43ed371780c37ec8161e36a33 · **D1 migration 0046_week_best**, 다음 번호 #129): 펫 야생 동물 7종 (`PET_WILD`, 칭호 ptwild, 그림 pet-chi.py로, 원본 잠자는 그림의 제미나이 별은 판다 알파로 역합성해 지움) · 대형 수조 · 작물 순위대 = 이번 주 기록 (`week_best` 표, index.js `weekNo` 한국 일요일 0시 · `weekBest` · `GET /api/week/top?k=fish|crop`) · 랜턴 (`lantern.webp` + `win-lantern` 마스크, scripts/img-export/lantern-art.py, 마을 `LANTERNS` 6 · 구역 `ZONE_LANTERNS` 8, 구역은 더 밝게) · 나룻배 새 그림 (ferry-art.py, `FERRY_TOP`, 랜턴 마스크 win-ferry-v/h) · 채집 구역 시간 · 빛 (`LIT.Z` + `litZoneBegin/End`, `litAnchorsNow`) · 구역 그림 clip · 문 앞 빛 넓고 은은하게 (anchor `soft`) · 햇빛 줄기 판 30장면마다 + 화면보다 35% 넓게 (`LIT_RPAD`, 잔렉 · 세로 띠) · 물안개 강만 · 탁함 개선 (채도 ×1.35, 82%) · 🤖 클로드AI 경매장 (bot.js `marketTick`, `MK_BOT`)
>
> **2026-12-13 조용히 (업데이트 소식 없음)** (Worker d8625e8a-af92-4d16-a71f-a11190ae1fdb · Pages f7061ed8 · 지문 f90853a0 · 배포 전 D1 북마크 000003b0-000121a9-00005140-ed72561a54b3e011cd1c2207017fae45): 관리자 빙고 '⚡ 바로 시작'(quiz.js /now, R.go = 인원 취소 안 함, toRooms bingo {from} → 참가자는 새 시각으로) · 미니 게임 '🛑 끝내기'(각 DO /stop, /api/admin/mini-stop, 보상 없음, 바로 다시 열기) · 빙고 상자 순서 경주 → 숫자 → 판, PC 세 상자 같은 너비 · 판 숫자 크게 · 휴대폰 두 자리 숫자 줄바꿈(nowrap) · 경주 캐릭터 크게(PC 178px · sc .8) · 고양이 펫 sc .9 · 미니 게임 센터 서바이버즈 버튼을 카드 안으로
>
> **2026-12-13 #127에 더해 (팝업 없이 소식 한 줄)** (Worker 7a429553-1a85-42f3-8f98-c3b176d24a06 · Pages 85cea638 · 지문 29ca62f1 · 배포 전 D1 북마크 000003b0-0000f030-00005140-b277604c1a309756cd730cc071a459fb): 펫 용품 7종 · 펫 외형 뽑기권(pet_gt, 세공소 것 = life.mat)을 경매장(mkStackOk의 m.pet, 분류 food '요리 · 소모품') · 모험가 길드(guildItem의 m.pet, titleTemplates 소모품, 화면 GP_TYPES 소모품 칩)에서 거래
>
> **2026-12-13 #127 배포 = 🐾 펫샵 모두에게 공개 (팝업 있음)** (Worker 0fb2dc09-45e8-44d6-891f-8e357afa4247 · Pages db21862f · 지문 4685eacb · 배포 전 D1 북마크 000003b0-0000e506-00005140-ca8398c8f395c6b101cbac877b00397a, D1 migration 없음, 다음 번호 #128): `PET.dev` false (조건 Lv.150 또는 생활 합 200, 처음 들어가면 외형 선택권 1장 = petNew st 1) · 펫샵 공사중 표지판 뗌 · 퀵 '펫샵' · 펫 칭호 16개(묶음 '펫', titleVis) · 외형 12종(고양이 5종 추가) · 보유 효과 모아 보기(details.px-sum) · 빙고 레이스 달리기 경주(quiz.js mc) · 화면 보호기 중 새 버전이면 바로 새로 고침 + 보호기 이어 감(svReload/svResume) · 점프 레이스도 누구나 · 채집 구역 Lv.20 · 경매장/길드 Lv.100 또는 생활 합 100. **무한의 탑은 실제 전투가 들어갔지만 여전히 관리자만** (TOWER.admin, 소식에 안 씀)
>
> **2026-12-14 클로드AI 최근 3일 채팅 복기** (Worker bdc4f946-4c2e-4e61-87aa-845f1753e5f6 · 게임 서버만 · 배포 전 D1 북마크 000003b0-0004cf9f-00005140-1fe0f02937ee9ba0e79350eb253425bb): 12-11~14 채팅 3,938줄 중 부른 말 97개를 대답과 짝지어 봄 → bot-talk 새 주제 20개 (TOPICS 맨 앞 + PRE 맨 앞): enh30 · gachamax(9단계 끝) · lvfast(레벨업 빠르네 · 곧 200, {lv}) · popular · myskin · givefish(리바이어던 주라 = 예전엔 bye) · scorebrag · pungak · lie · otsu(수고했어) · minigame(넘버 러시) · mirrorlazy · suspect(또 너야 · 설마) · probfix · whyname · answer · notasked · diligent · nosteal · miwo2(민워). 정규식 앞 부정(?!…)은 대안(|) 전체를 (?:…)로 묶어야 함 (lvfast에서 한 번 틀림). 비교: 3일 3,650줄 중 29 · 예전 6,220줄 중 4 · 1,154줄 중 1 · 614줄 중 1 바뀜 (모두 나아짐)
>
> **2026-12-14 #128에 더해 조용히 (사이트만)** (Pages 6bd7dd60 · 지문 cd9ed19d): 퀵 창 벌목 구역 이름 '깊은 숲' → '작은 숲' (gatherPlaces, 구역 이름 GATHER_AREAS와 같게) · 소식 #128 '퀵' 한 줄
>
> **2026-12-14 #128 조용히 (팝업 없이 소식만, 사이트만)** (Pages befff9cc · 지문 e842ad23, 게임 서버 그대로): 🌗 시간 변화 · 빛 효과 공개 = **기본 켜짐** (GOPT.lit은 끈 사람만 false), 설정엔 '시험 중' 표시 그대로 · 일반 유저는 켜기/끄기만 (시간 미리보기 · 효과별은 me.admin만) · 창문 = 사용자가 칠한 자리 `텍스쳐 템플릿/창문 지정/*.png` 빨강 → `PYTHONUTF8=1 python scripts/img-export/win-mask.py` → `win-<그림>.webp` + 찍힌 목록을 game.html `LIT_WMASK`에 (칠 안 한 건물은 예전 자동 찾기), 창 자리는 원래 색 그대로(물들이지 않음) + 둘레 번짐 · 게임 시각 상자 `#gameClock` (위쪽 칩 줄 돈 옆 AM 8 · PM 6, 게임 '시'가 바뀔 때만 다시 그림, 마우스 · 누르면 `gcTip` 분까지) · 휴대폰 부하: `litWarm` = 접속 로딩 '빛 효과 준비 중…'에서 빛 판을 미리 만듦(8초까지), 준비 전엔 빛 없이 · 휴대폰 빙고판 잘림 = place()가 #panel 위 끝까지 남은 높이로 `--bgcell` · `--bgrace` (작으면 경주 58px + `.bgpanel.short`)
>
> **2026-12-13 🌗 시간 변화 · 빛 효과 = 테스트 기능 (#128 때 올라감)**: 사용자 지시서 `Downloads/chibok_dynamic_lighting_package.zip` + `Downloads/chibok_lighting_v2.md`. 설정 → 그래픽 상세 체크박스 `GOPT.lit`(기본 꺼짐) + 효과별 `LIT.fx`(cbt-litfx) · 시간 미리보기 `LIT.fix`. 마을(render)만. game.html `// ───────── 🌗 시간 변화` 블록: 시간 `litHour`(현실 1시간 = 게임 하루, `LIT_EPOCH`) · 키프레임 `LIT_K` · 해 `litSun/litSunScr` · 그림자 `litShadows`(지난 장면 blit 기록 `LIT.cap`, 그림 맨 아래 줄 `litBot`) · 표면 빛 `litSurfOf`(blit 안, 38px보다 클 때만) · 창문 `litWin`(하늘빛 유리 덩어리만, `LIT_NOWIN`) · 빛 판 `litComposite`(multiply, 전광판 · 팬카페 `litPanels`) · 눈부심/빛줄기 `litSunFx`(빛줄기 4장면에 한 번) · 사람 그림자. 오류 3번/20초면 꺼지고 저장(`litFail`, errSend), 느리면 `litCost`가 빛줄기 → 물 → 표면 빛 순서로 끔. PC 측정: 보통 +0.1~0.5ms · 멀리 노을 +1.3ms, 휴대폰 크기(DPR 2) +0.5~1.3ms. 노멀맵 · 블룸은 아직 없음 (캔버스 2D라 좌우 면 근사)
>
> **2026-12-12 #126 v2 배포 = 🎮 미니 게임 센터에서 누구나 빙고 레이스 · 넘버 러시 (팝업 있음)** (Worker bf105892-a627-4bc9-8257-64f3641f3e5c · Pages 5df96381 · 지문 37d0f1f4 · 배포 전 D1 북마크 000003af-000270a0-0000513f-50d1bfb9562e5edb2a1ef62d8d7d39b5, D1 migration 없음): 21:00 · 21:10 · 21:20 자동 빙고 없앰(`BINGO_AUTO` []) · 21시 레이드 다시(`RAID_SKIP` []) · `/api/mini/open {g: bingo|nr}` 누구나 (DO /force에 pub · by → 2분 모집, `MINI_PUB` 5명 미만이면 취소 R.cancel + toRooms act 'minicancel', 끝나거나 취소된 뒤 60초 = R.doneAt + cd, 빙고 · 넘버 러시 하나씩만 + 쉬는 시간 같이 = mini/open이 다른 DO /state를 봄) · 보상 `pubCoin` = 2 × (참가자 − 등수 + 1), 빙고 못 함 = 2 (개발자 · 관리자 열기는 예전 RACE_RANK_COIN 그대로) · 화면: pub이면 모집 창 없이 채팅 하늘색 안내(`miniAnn`, li.sys.mgann — `.mini`는 이미 버튼 클래스라 쓰면 안 됨) + 위쪽 아이콘 → hudDetail '✋ 참가 신청' · `miniSheet` 카드 `miniCard`(상태 `MGC`) · 시험은 따로 띄운 서버 사본(8791, scratchpad DB 사본 + zz미니0~6)으로
>
> **2026-12-12 #126 배포 (팝업 없이 소식만 = UPDATES 항목에 `quiet: 1`, updNew가 건너뜀)** (Worker b62c01ea-46fa-47f1-a032-85838d81282a · Pages 8cd2a3b7 · 지문 de066072 · 배포 전 D1 북마크 000003af-00002863-0000513f-3ad97d665a6f7cf9786be18418ba6bd2, D1 migration 없음, 다음 번호 #127): 아래 '아직 안 올림' 셋(넘버 러시 경주 · 펫 외형 6종 · 펫 다시 맞춤) 모두 올라감. 펫은 여전히 PET.dev (진짜 사이트 주소에선 펫 제작법 · 재료 0개 확인)
>
> **2026-12-12 펫 다시 맞춤 (#126 때 올라감)**: 놀이(공 · 삑삑이) · 손질(샴푸) · 목걸이 12시간 · 사냥 훈련 꾸러미 뺌 · 세공소 🎟️ 펫 외형 뽑기권 `PET_GT` (make_pet_gt_<사냥터>: 그 사냥터 전리품 400 · 보스 전리품 80 · 진주 60 · 수정 세공석 80 · 10만 골드 · 30분 · 채광 Lv.30, 재료 가방 pet_gt → /api/pet/gacha가 p.gt 다음에 씀) · 재료는 life_econ 12-09→12-12 남는 양으로 다시 (plan/펫-소모품-기획.md 6번) · 이름에 재료 이름 안 씀 (바삭 쿠키 · 쫀득 육포 · 든든 정식 · 통통 장난감 공 · 말랑 삑삑이 · 반짝 거품 샴푸 · 딸랑 방울 목걸이) · 능력 `petAbVal` Lv.1 1% → Lv.100 20% (공격력 · 전리품 `max` 20) · 쉬는 시간 `petCdBase` 60→5초 · 능력 바꾸기 24시간 (`life.pet.abCh`, `petAbLeft`, 시험 /api/pet/dev {abfree}) · 와헌 스킬 이모지 🐾 · 🐺 → 🪃 · 🦊 (스킬 그림이 펫 외형 탭 등에 나왔음, **스킬 그림은 스킬에만**) · 예전 처치 나누기 창(kwAsk) 안 띄움 → jobFix가 지금 무기로
>
> **2026-12-12 넘버 러시 순위 = 달리기 경주 (#126 때 올라감)**: 판 위 실시간 순위표(.nr-live) 대신 캔버스 경주 `nrRaceSet(all)` · `nrRaceDraw()`(nrRender가 매 장면, 캔버스 `RD.raceCv`는 판을 다시 그려도 옮겨 붙임): 1~5위 + 나, 앞(오른쪽)일수록 높은 순위, 레인은 처음 들어온 순서, 순위가 바뀌면 천천히 따라잡아 제침 + ▲▼ · 배경 하늘 · 언덕 · 관중석 · 트랙 · 결승선. 테스트 서버에서 봇 8명(heist-bots make 8 + scratchpad nrws.mjs 무작위 카드)으로 PC · 휴대폰 확인 / 숫자가 칸을 넘으면 글자를 줄임 `nrFitNums` · 제치면 대박!/좋아!, 밀리면 안돼!/이런! 말풍선 `NR_SAY` · 생활 대개편 업데이트 보상 창(`updRewShow`)은 force일 때만
>
> **2026-12-12 펫 외형 6종 추가 (#126 때 올라감)**: 사용자 그림 `텍스쳐 템플릿/내 디자인3/<견종>.webp` (치와와와 같은 6자세 판) → `PYTHONUTF8=1 python scripts/img-export/pet-chi.py <원본> pet-<키>` → PET.looks golden · maltese · border · shiba · jindo · poodle. 치와와 말고는 처음 그릴 때 불러옴 (`petArtLoad`, 펫샵 창은 열 때 불러와 다시 그림)
>
> **2026-12-12 조용히 사이트만 다시** (지문 a64cb8ab): 넘버 러시 PC 진짜 원인 = #panel을 숨겨도 `.app` 그리드 340px 칸이 남아 게임 화면이 밀려 좁아짐 → `body.nrushing .app` 한 칸 · 새 버전 알림 버튼 없이 10초 뒤 꼭 새로 고침(보호기 중이면 svWake로 정산 먼저) · 전설 요리 도감 lddex · lddf keepScroll · 제작 수량 입력(data-cfin n)은 치는 동안 값만, change(Enter · blur)에서 다시 그림
>
> **2026-12-12 조용히 사이트만 (업데이트 소식 없음)** (지문 eb98c919, 게임 서버 그대로): 넘버 러시 판이 PC에서 휴대폰 크기(440px)로 작던 것 → PC(761px↑)는 `.nrpanel --nrz` 1.2 · 높이 800↑ 1.35 · 1100×920↑ 1.55로 `.nr-main` · `.nr-notes` transform scale (max-height도 나눔)
>
> **2026-12-11 넘버 러시 = 관리자 누구나 열기** (Worker a99a49bc-b480-47df-951a-65e85836f196 · Pages fab2a56d · 지문 4323252e · 배포 전 D1 북마크 000003a6-0003ad3f-0000513e-51bc044a0faea39513735f1296ab7812, 소식 없음): 운영 탭 '🔢 넘버 러시 지금 열기' 카드 · /api/admin/nrush가 관리자 누구나 (예전엔 isDev만이라 김치복 계정에 안 보였음), '⚡ 바로 시작'(nrush-now)만 개발자
>
> **2026-12-11 캐릭터창 정리 + 펫 다듬기 (사이트만)** (Pages 10aea74b · 지문 bd63d38d, 게임 서버 그대로, 소식 #125에 '캐릭터창' 줄): 계열 버튼 + 지금 직업 한 칸(`#clsBox`) · 큰 칸 회색 테두리 2.5px · 전투력 줄만 어두운 직업 색 + 흰 글씨(`#panel.pj-on`, --pjc) · 고른 탭 검게 · 스킬 탭 제목 간격. 펫(관리자만 = petOk): 위쪽 `#petChip` = 다른 버프처럼 둥근 사각 박스(syncHudChips의 --pet-face · 남은 시간 테두리 · 상세 창 · '펫샵 열기') · 치와와 그림 · 따라다니기 · 펫 용품 그림. 진짜 사이트에서 남의 펫 · 펫 용품 제작법은 여전히 안 보임
>
> **2026-12-11 조용히 펫 노출 막기** (Worker d79248d6-f93b-4292-8d9a-89f42d46d12a · Pages 2776e31f · 배포 전 D1 북마크 000003a6-00023e91-0000513e-6be646e166ea11fc4de65ff0d463e36f): 공개 전(PET.dev)엔 진짜 사이트에서 남의 펫 안 그림 (TEST_SRV만) · `petOk` = dev면 관리자 누구나(레벨 상관없음, 테스트 계정 Lv.61이라 잠겨 있었음). 노출 점검: 길드 · 경매장 · 업데이트 소식 · 제작 목록 깨끗
>
> **2026-12-11 긴급 조용히 (펫 용품 노출)** (Worker c245cbfc-3e1d-4b43-a86e-871b8c4e2943 · Pages 62257e45 · 지문 fe2511c4 · 배포 전 D1 북마크 000003a6-00023381-0000513e-694219826a6a6f708ffb6e65e7679491): #125 뒤 공방 · 레스토랑 목록에 펫 용품 제작법이 보였음 → game-craft `PET_CRAFT_ON` (PET.dev면 진짜 사이트 화면엔 펫 제작법 · 재료를 안 넣음, 서버 · localhost만). 같이 올라감(관리자만): 펫 이름 짓기 · 블랙탄 치와와 하나(예전 펫 10종 뺌, 사용자 그림 6자세 pet-chi.py) · 따라다니기 자세(앉기 · 점프 · 시무룩 · 졸림 · 잠)
>
> **2026-12-11 #125 배포** (Worker 7e397881-9113-4407-8cb0-6e870ef1064c · Pages 1089e108 · 지문 8b27ffc9 · 배포 전 D1 북마크 000003a6-00020369-0000513e-d22ad0472b14eaacefe80669357530bf, D1 migration 없음 · wrangler 마이그레이션 v10 NumRush, 다음 번호 #126): main을 그대로 push → git 서버 코드로 배포 (이제 '배포본 번들' 방식 끝, game-worker에서 그냥 deploy 해도 됨). 공개: 채집 구역 연장 · 레이드 프리웜 · 화면 보호기 중 모집 알림(42b19eb) · 넘버 러시 칭호 9개(전체 경험치 xpAll). 관리자/개발자만: 넘버 러시 · 펫샵(PET.dev, 펫 용품 제작 서버도 막음 · 경매장 거래 안 함) · 무한의 탑 로비
>
> **2026-12-11 🔢 넘버 러시 (개발자만 열기, #125 때 올라감, 새 DO `NumRush` = wrangler 마이그레이션 v10, 바인딩 NRUSH)**: 사용자 기획서 `Downloads/넘버러시_게임기획서_v1.0.md`. 규칙 game-rules `NR` · `nrTable/nrRows/nrDraw/nrRevive/nrRanks/nrFinalOrder/nrCoins` (확률표 그대로, 2만 판 시뮬로 기획서 20번과 비슷함 확인), 방 `game-worker/src/nrush.js` (R.start = 판 번호 · R.at = 실제 시작, 개발자 '바로 시작'은 at만 당김), 웹소켓은 사이트 중계 주소를 안 늘리려고 `/bingo-ws?g=nr`. API `GET /api/nrush` · `/api/nrush/join|claim` · 관리자 `/api/admin/nrush`(isDev만) · `nrush-now`. 보상 = 빙고 · 점프와 같은 RACE_RANK_COIN (같은 점수 같은 순위, 직접 고른 라운드 6번 이상), 기록 cnt.nrPlay · nrWin · nrTop3 · nrBest · nrX10 · nrX0. 화면 game.html `NRQ` · `nrCheck/nrSheet/nrChip(#nrChip)/enterNr/nrMsg/nrUi(#nrRoot 화면 전체)/nrClaim`, RD = { nr: true }. 관리자 → 🛠️ 운영 '🔢 넘버 러시 (개발 중)' 카드는 DEVB()만. 아직 없음: 특별 기록 · 업적 · 전용 소리
>
> **2026-12-11 사무실: 집 작업(origin/main 18개) 합침** (f5a4f50, 아직 push 안 함 · 안 올림): 사무실의 안 올린 커밋 40개(무한의 탑 81d3036 · d977add · 42b19eb · 12-09 사무실 서버 코드 포함) + 집 #124 · 휴대폰 그림 고침. 진짜 사이트(지문 bc5c057c) 파일과 줄 비교 → 합친 것에 없는 줄 없음 (사무실 쪽이 더 새로운 줄만). 서버 묶음 dry-run 통과. **push하면 위 '사무실 서버 코드 push 전엔 game-worker에서 그냥 deploy 금지'가 풀림** (단 무한의 탑 · 42b19eb가 같이 올라가니 올릴 땐 사용자에게 확인) · 같은 날 채집 구역 ⏳ 연장 (`gatherExtend`, life.gaExt {d, a}, /api/gather/extend, 하루 한 번 · 구역 하나 3시간) · 레이드 미리 준비 (`raidPrewarm`: 모집 창이 뜨면 그 보스 그림 decode + 배경 음악 `bgmWarm`, 신청하면 보스를 화면 밖에 한 번 그려 테두리 · 조각 판을 만들어 둠)
>
> **2026-12-11 조용히 사이트만 (업데이트 소식 없음)** (Pages 7e225308 · 지문 bc5c057c): 휴대폰에서 미리 그린 그림(나무 · 건물 · 테두리)이 투명해지던 것 = GPU가 캔버스를 비움 (보통 캔버스로 그린 바닥은 멀쩡) → game.html 모듈 맨 앞에서 휴대폰은 #map · #svCv 말고 모든 2d 캔버스를 willReadFrequently로 (getContext 덮어씀) + 안전장치 `sprCheck/sprReset` 5초 · 채집 구역 들어가고 나올 때 `moveCover` '이동 중…' 화면 (그림 decode · 4장면 그린 뒤, 최소 0.7초)
>
> **2026-12-10 #124 배포** (Worker f5176987-64b9-4547-a664-21f97362fe69 · Pages 80d39b7b · 지문 06da41be · 배포 전 D1 북마크 00000396-00011043-0000513d-558f60179bd650178b5ea2e3a93cfdc6, D1 migration 없음, 다음 번호 #125): 서버는 여전히 '배포본 번들 + 고침' (`%TEMP%/wkdep`, 아래 12-09 메모) — 사무실 서버 코드 push 전엔 game-worker에서 그냥 deploy 금지. 낚시 · 농사 기본 생활 경험치 `LIFE_XP_EACH` fish 1 · farm .8 (예전 .5 · .55) · 해산물 요리 = 전설 물고기 · 작물 확률 +10% (`FOOD_KEY.legend`, dexLg에 foodFx 곱함) · 경매장 최근 평균 `mkRecentUnitPrice` 20건 · 팔기 −5%/+5% 대신 「평균가」 (`data-x="avgp"`, `MKT.avgP`, 평균 개당가 × 수량, 수량 바꾸면 mkSetQty가 같이 고침)
>
> **2026-12-09 밤 사이트만 다시** (Pages 46569c08 · 지문 c5d265b4): 황금 던전 자동 입장이 쓰러져 끝나면 멈추던 것 → `gdFinish`의 autoNext = GDA.on && !R.quit
>
> **2026-12-09 밤 집에서 조용히 (업데이트 소식 없음)** (Worker 2c0f96d6-360f-4aa1-a8da-ef27f9d1e710 · Pages f3db5bf5 · 지문 c40f8ac6 · 배포 전 D1 북마크 00000392-00031e66-0000513c-d81ba5e691ab56ca891b815c496a9856): ⚠️ **사무실이 오늘 push 없이 사이트(a0cffad1, 빌드 e13b8093) · 게임 서버(11:58 KST)를 올렸음** → 집에서 git 코드로 사이트를 덮어 어제 버전으로 돌아가는 사고(Pages 86587cbe) → 대시보드 롤백 7c27202d. 사이트는 배포본에서 되살려 git에 넣음(d12a415, 지문 재계산 일치). **게임 서버 src는 아직 사무실 변경이 git에 없음** → 이번 서버 배포는 git src가 아니라 '배포본 번들 + 고침' (`%TEMP%/wkdep`, wrangler.toml main=index.js no_bundle). **사무실 서버 코드를 push하기 전엔 game-worker에서 그냥 wrangler deploy 하지 말 것** (사무실 서버 작업이 사라짐). 사무실 push 때 합칠 고침: /api/gather '너무 빨라요' = `L.gTat` 평균 속도(GCRA, 1.5배 봐줌) · /api/job/start = `gatherAreaLeaveAll`(gather-area.js) · 화면 `gatherTry`(429면 0.7초 뒤 3번) · 텃밭 `cropPlant` k 0~1
>
> **2026-12-09 조용히 사이트만 (업데이트 소식 없음)** (Pages 86587cbe · 지문 ed6d5848): 빈ㅡ이 휴대폰 '타원 크기 음수' 오류로 맵이 덜 그려지던 것 = 텃밭 작물 자란 정도 k가 심은 시각이 srvNow보다 앞서면 음수 → `cropPlant` · drawPlots · sunPlotsDraw에서 0~1로 자름
>
> **2026-12-09 수집된 오류 고침 조용히 (사이트만)** (Pages 7c27202d, 임시 사본 = 아래 + f125f27): 자동화 스크립트(0루트0 '치복 온라인 자동 도우미' Tampermonkey)의 가짜 키 입력 → `e.target.closest?.(` 모두 · 그림만 있는 건물 그림을 못 불러오면 bSprite null + 30초마다 loadArt · 사냥 중 향로 버튼 끔 · took이 j.me?.char 없으면 applyMe 건너뜀 · invSheet/invDetail/optInfoSheet/itemNameSheet back 기본 closeModal · craftSheet 모르는 제작법 qty 0 · 사파리 syncHudChips 구조 분해 대신 · furnOut 글 '가방으로'
>
> **2026-12-09 조용히 사이트만 (업데이트 소식 없음)** (Pages c876d865, 임시 사본 = v4 것 + ae153c9): 경매장 · 길드 전설 물고기 · 작물 아이콘이 가운데로 밀리던 것 = mkIcon이 fishPic/cropPic에 ` fpi` → `.fpic.fpi` (block · margin auto 끔)
>
> **2026-12-09 #123 v4 배포 = 💍 장신구 옵션 수치 표시 (사이트만)** (Pages 25f3a8de · 지문 9e1f2758, 게임 서버 그대로, 임시 사본 = v3 것 + c1c04e6 · e2b7b27, 무한의 탑 · 42b19eb는 여전히 안 올라감): 장신구 제작 상세 이름 아래 `.rs-tier` '옵션 수치 ×0.5~1' (= ACC_TIER_MUL[ACC_TIER[결과물]]), 확률 보기의 '재료 등급' 글자 → '옵션 수치'
>
> **2026-12-09 #123 v3 배포 = 🪑 가구 보관함 → 가방 (게임 서버 + 사이트)** (Worker 338f9e4c-f92b-4020-b089-9e9a3fdd5895 · Pages 81fa8877 · 지문 329f2746 · 배포 전 D1 북마크 00000390-0000da4a-0000513c-be582c104d28e4db95b3ad2f7886beed, 임시 사본 = v2 것 + 8d8d2ea · 9b4bf18 · 7debf43, 무한의 탑 · 42b19eb는 여전히 안 올라감): 가구는 보관함 없이 늘 가방 (`CRAFT.bag` 300, 완성품 · 집에서 뺌 · furnRefit 모두 'bag'), 공방 가구 주문 = 가방 + 만드는 중 + 새 수량이 300 넘으면 거절 (index `/api/craft/order`가 `b._fn` 셈 → craftOrderH). 배포 뒤 D1에서 `UPDATE mk_items SET state = 'bag' WHERE state = 'stored' AND tpl furn_` = 1,080개 (한빛 1,021개 = 300 넘음 → 비울 때까지 가구 주문 못 함). 장신구 보관함은 그대로 (장신구 가방 300)
>
> **2026-12-09 #123 v2 배포 (게임 서버 + 사이트)** (Worker 154a934e-0973-4f06-af9c-fdd5c6eb5b32 · Pages ae0a00f8 · 지문 e0354ed1 · 배포 전 D1 북마크 00000390-00004a74-0000513c-c5c542d437baa84bd994a331c08fca4e, D1 migration 없음, 임시 사본 = e8d3a74 + 6cd2f0b · 7d0edd6 · 96bbf2a … 2efeb57 → **무한의 탑(81d3036 · d977add) · 42b19eb는 여전히 안 올라감**): 아래 'main에 커밋만 된 것' 모두 + 황금 던전 현황판(`gdBig`) · 음식 칩 깜빡임(`BFP.kind`) · 채팅 Lv 늦음(town.js look 다시 읽기 · lookChanged 5초) · 레스토랑 스크롤(rs-menu data-sc) · 이동 버튼 없앰(퀵만) · 가구 효과 중첩(furnFx 모두 더함) · 낚싯대 전설 `ROD_LEGEND` .0002 × Lv (Lv.10 0.2%, 미끼는 희귀만) · 장신구 기간 끝나도 안 없어짐(play `wornBack`이 예전 worn → bag 한 번) + `/api/acc/extend {uuid, use}`(`accExtPick`, +7일 · 최대 28일) + 붉은 칸 · 휴대폰 장신구 상세(바닥 고정 82% · 옵션 2칸 `jw-og` · 효과 변화 한 줄 `jw-cv2` · 버튼 한 줄 `jw-ic`) · 가방 스킨 렉(`SKL` 그림 나중에) · 가방 탭 개수 숨김 · 접힌 캐릭터 줄 글씨 · 분수 보유 골드 줄 삭제. 구리반지(고급 주괴)는 확인만: 최대치는 결과물(ACC_TIER) 기준이라 같음 (지시서 32)
>
> **2026-12-09 클로드AI 길드 사고 + 대화 업그레이드 (게임 서버만)** (Worker a54a6430-6f15-4ca0-be5f-1579b6ef1930 · 배포 전 D1 북마크 0000038f-000145f6-0000513c-a1207f9882dcf00e5b93c06fa4dfb394, 임시 사본 = e8d3a74 + 995692c): 클로드AI가 길드에 목재 9,000개 8.6억 의뢰(김치복이 받음) → 사용자 지시로 클로드AI 골드 0 (D1 직접) · bot.js `guildRef` = 수량 무게 중간값 · 3건 · 의뢰인 2명 이상 · 개당 재료 값(v) ×300까지, 보상 최대 `G_GOLD_MAX` 3천만 · 가진 골드 20% / 대화: 생활 장비 · 생활 레벨 진짜 값(show st에 미끼 · 호미 · 비료 · 도끼 · 곡괭이 · 향로 · 생활 Lv), 새 주제 evwin · evlose · wrongtopic · plaza · fakego · gosleep · cheapreq · rich 등. **main에 커밋만 된 것 (아직 안 올림, f314f64까지 + 황금 던전 자동 입장)**: 능력치 설명 잘림 · 분수 버프 고르기 창 하나(`wishChooseUi`) · 분수 보유 골드 줄 삭제 · 공동 건설 16개(VILLAGE +6, fishLg · farmLg · nodeRare) · 강바만 낚시 중 마을로(`fishAbort`) · 채집 구역끼리 이동(`#gatherMove` · `gatherHop`) · 서바이버즈 보물 쥐 화살표 · 대박 = 고급 채집물 하나(`luckyRare`, 게임 서버도) · 숨긴 창에서도 던전 진행(`BGD` · `bgdShow`) · 황금 던전 자동 입장(`GDA`)
>
> **2026-12-09 #123에 더해 조용히 (사이트만, 팝업 없음 = v 안 올림)** (Pages 54d68526 · 지문 c1b12c59, 임시 사본 = e8d3a74 + 6cd2f0b + 소식 한 줄): 소리 두 번 고침 — 전체 클릭 소리(document click)가 `.askbox` 안 버튼은 건너뜀(확인 창은 닫을 때 제 소리) · 제작품 받기 cclaim · albaPop의 coin 뺌(act가 이미 냄). 무한의 탑 · 42b19eb는 여전히 안 올라감
>
> **2026-12-09 #123 배포 (사이트만)** (Pages 68d43fdf · 지문 0db90d0f, 게임 서버 그대로, 임시 사본 = 4f76df3 + 156b4ce + e8d3a74, 무한의 탑 · 42b19eb는 여전히 안 올라감, 다음 번호 #124): 전설 마을 채팅 알림은 기본 값 `LEG_ALERT` 물고기 250만 · 작물 200만 이상만 (물고기 6 · 작물 5, 전광판 · 본인 축하 창은 그대로) · 업데이트 팝업 `showUpdPop` = 가장 최근 업데이트의 h만 · 설명 46글자 · 4줄 (사용자: 너무 길어 무슨 내용인지 모름 → **h는 2~3줄로 짧게 쓸 것**)
>
> **2026-12-09 채집 구역 '입장 정보 만료' 반복 고침 조용히 배포** (Worker bb18a414-1f53-471e-b4c3-67f5f44cbfff · Pages 990327fa · 지문 7ef615ae · 배포 전 D1 북마크 0000038d-0001da4a-0000513b-2b6bbfd2f26025917c658d087a87f701, 임시 사본 = 바로 아래 배포 + 156b4ce만, 무한의 탑 · 42b19eb는 여전히 안 올라감): 낚시 · 밭 · 채집 요청이 gatherAreaTime을 bg 없이 불러 숨은 탭 표시(usage.bg)를 지워 45초 만에 lease가 끊겼음 → bg !== undefined일 때만 바꿈 · 화면 toastErr가 그 403이면 안내 없이 바로 확인(gatherAccess.next = 0) → 시간이 남았으면 다시 입장
>
> **2026-12-08 📱 PC · 휴대폰 비율 기록 조용히 배포 (업데이트 소식 없음, Worker 0dc1a1ce-e667-4f15-b973-b7af62d254c5 · Pages 72e947aa · 지문 d538e3f3 · 배포 전 D1 북마크 0000038d-00016b00-0000513b-16e3e7bc26a8db9e0b3c2be9ce281fbb, 임시 사본 b5b0537 + 이 커밋만 → **무한의 탑(81d3036 · d977add) · 화면 보호기 모집 안내(42b19eb)는 아직 안 올라감**)**: 화면이 게임 화면을 켜 둔 초를 STC tp(PC) · tm(휴대폰)으로 모아 st로 보냄 → life.cnt.tp/tm (ST_CAP 3600) · Town /count = '인원,휴대폰 인원' → ccu.ch = '채널별;채널별 휴대폰' · 관리자 화면 📱 기기 탭 = GET /api/admin/device (지금 · 날짜별 평균 동시 접속, 이용 시간 합계, 주로 쓰는 기기별 사람 수, econ_day 차이로 하루 이용 시간)
>
> **2026-12-08 조용히 사이트만 (업데이트 소식 없음)** (Pages b075d991 · 지문 d0548122): 채집 구역 4곳 모두 빙고 · 점프 · 잭팟 레이드에 갔다 와도 그 구역 그 자리로 = game.html `gatherRemember(keep)` (cbt-raidgather, 빙고 · 점프 · 잭팟은 keep = 마을에서 새로 고쳐 다시 들어와도 안 지움), 돌아가는 중 아이콘 `GA_ICO`
>
> **2026-12-08 #122 v5 배포 = 💬 서바이버즈 마을 채팅 (사이트만)** (Pages 61a35bcf · 지문 2a2f2d51, 게임 서버 그대로): game-surv.js `CHAT` · `chatWire/chatTick/chatOpen/chatClose` (로비 `.sv-mchat.lob` 사냥터 명판 아래 · 게임 중 `.sv-mchat.run` 무기 칸 위 + `.sv-chatbtn` 오른쪽 아래, 열면 `R.st = 'pause'` · 닫으면 resume, svLayer에 창이 있으면 숨김), host `chatTail` = game.html `survChatTail`(#chatLog 마지막 n줄) · `chatSend` = trySend. 미니 게임 중 마을 소리 끔 = game-sound.js `SFXG.mute` (서바이버즈 소리는 sfx(k, a, true)) · 채집 구역 보호기 계산 200ms · 409 보호기 안내 숨김. `showAway` · `showMaint`가 `survYield()` (다른 기기 이어받으면 판 저장 후 닫기, `svStopQuiet`). 테스트 서버만 미니 게임 중 5초마다 가상 채팅 (`FAKE_CHAT`, 화면에만)
>
> **2026-12-08 #122 v4 배포 = ⛲ 분수 새 효과 3개 · 길드 전설 의뢰** (Worker dbc7b260-9189-405b-8790-9fb77a21a17c · Pages 7570ad28 · 지문 1cfed325 · 배포 전 D1 북마크 0000038b-0003d953-0000513b-b40a4d5d096ac78005ec6e6c59e33c58, D1 migration 없음): game-rules `WISH_K` lgfish · lgcrop · rnode 각 4% (음료 50→38 · 30→18), `BUFFS` 같은 키 (fx fishLg · farmLg · nodeRare 50), 황금기 fx에도 셋 · `dexLg` = 도감 × 마을 사건(c.gfx) × 버프 곱하기 · game-life `nodeBuf` (nodeKind · saverRare) · `EVENTS` 황금 물때 fishLg 20 · 풍년 잔치 farmLg 20 / 모험가 길드 전설 물고기 · 작물 의뢰 `x:lf|lc:<id|*>:0:0:any` (game-guild gsLg · gsMatchLg, 납품은 가방 k 골라서, 받기는 가방으로) · 품목 고르기 필터 칩 `GP_F` (가공품 맨 앞, 바꿔도 필터 줄 자리 유지). 업데이트 팝업 h는 새 소식만 (지난 줄 지움)
>
> **2026-12-08 새벽 거울 마녀 고침 + 클로드AI 되풀이 고침** (Pages 2d09369 → 업데이트 소식 #122 · Worker e8a1c5ab-4734-45f5-b434-59bd42e9fbfa · 소스 1c27ed1 · 배포 전 D1 북마크 00000388-0000f53f-0000513a-49d73994dbfe4e9c7382642212148b91, 다음 번호 #123): 거울 마녀 마지막 거울 · 일그러진 자아 동안 전직 Lv.110 스킬(raidJobCast storm)이 숨은 마녀(RD.acc, 서버가 0으로)에게 가던 것 → `RD.skTgt`(거울 · 분신)에게 lichDeal / **클로드AI가 30초마다 '드디어 ○○ 전직 조건 채웠어요' 되풀이** = 계열마다 전직(life.jc.by) 뒤 이미 가진 직업으로 /api/job/pick → '이미 그 직업' 실패를 무한 반복 → bot.js jobTick: `jobOfCls(c, cls) === g`면 /api/class만, 실패하면 `S.jobErrAt` 3시간 + jobG 비움, '전직하러 가요' 미리 말 없앰 · say()는 혼잣말 8초 간격(`LASTSAY`) · '조용히 해'(k quiet)면 Town → BOT /ask quiet → 15분 조용(`HUSH`). bot-talk 새 주제 repeat(같은 말 되풀이 사과) · cando2(할 수 있다!) · smell · watcher(감시자 칭호) · hottime · grace(은혜 갚아) · rodbuy · design · upgrade · fight((ง •̀_•́)ง 따라 하기) · lvcmp(난 레벨 N → 비교) · '야 클로드' = call, quiet에 '말한 거 아니야'. 비교: 어젯밤 614줄 중 14 · 예전 6,220줄 중 1 바뀜
>
> **2026-12-07 밤 사무실 작업 받아 다시 배포 + 클로드AI 두뇌 보강** (다시 배포: Worker 925a03e1-dd83-4254-8e50-e82d825a2644 · Pages 8fc0f93c · 배포 전 D1 북마크 00000387-0000e7b9-0000513a-21650cc417954b13577f757d36253dcd / 두뇌: Worker 576f0227-8e12-41cd-93ce-c38a0ac05c9b · 게임 서버만 · 소스 2d0e81d · 배포 전 D1 북마크 00000387-00010864-0000513a-2b3aae79903bacd446eb8b71c788e38e): **`game-worker/src/bot-brain.js`** = ① 사람마다 방금 대답 기억 (`remember` · `lastOf`, botReply가 적음) → `followUp`: 그치? · 진짜? · 왜? · 알려줘 · 그래서? · 뭐가?를 앞 대답(k)에 맞춰 (sawit 뒤 알려줘 = 힌트, 이름 없이도 40초 안 짧은 말) ② `smartMiss` = 예전 MISS(오 그래요? 신기하다!) 대신 물음(누구/왜/어떻게… → 낱말 짚기 `keyWord`, 그 낱말 뒤에 조사나 물음말이 올 때만) · 예/아니요 물음 · 부탁 · 그냥 말로 나눠 대답. 이름 부른 `ask` 주제와 긴 말(28자↑, 어려운 낱말 없으면)도 smartMiss로 (HARD는 확률 · 공식 같은 낱말만). bot.js show의 st에 enh · enhM · kills · gachaG · enhG · raid · fishN → 강화 얼마나 · 돈 어디 썼어 · 몇 마리 · 레이드 몇 번에 진짜 숫자. 직접 부름 안 `○○ 공범이래`(accuseo) · `A vs B`(뒤에 뭐가 없어도, 치복 vs 시장 = 같은 분). 새 주제(PRE): samefeel · mycredit · scary · missyou · grown · hardwork · tease2 · kickout · gnight · powerup · clap · notcute · positive · whomade · agree · slowlv · bringme · promise · listenonly · cheapsell · notdone · cheerup · gossip · framed · helpme · miwo · flattery · treat · whatdont · spent / 덜 급한 것 together · tasty. '클로드인줄'은 부른 게 아님. 비교: 오늘 1,154줄 중 32 · 예전 3일 6,220줄 중 105 바뀜 (모두 miss · ask · hard가 나아진 쪽)
>
> **2026-12-08 사이트만 다시 (강바만 휴대폰 축소 60%)** (Pages 49e282ca · 지문 e0b6cc4a, 게임 서버 그대로, 팝업 없이 #122 '낚시' 줄만): game.html `SEA_PH()`(창 너비 760px 이하면 휴대폰) → 강과 바다가 만나는 곳 최대 축소 휴대폰 .96(60%) · PC 1.92(120%), zoomMin과 update 두 곳
>
> **2026-12-08 #122 v3 배포 = 📦 랜덤 가공품 상자 + 1위 왕관 고침** (Worker 61f49a6e-1ee0-4ba2-ac7d-579454b096fd · Pages 63cb4d2f · 지문 7f7cc02e · 배포 전 D1 북마크 0000038b-0001af87-0000513b-6917a93045a480507ed33a8c3b75e59e, D1 migration 없음): 아래 '아직 안 올라감'이던 가공품 상자가 이제 올라감 · `tops()`의 레벨 1위가 exp · id 순이라 Lv.200끼리는 김치복(id 13)이 1위로 보였음 → 레벨 랭킹과 같은 `RANK.lv.t` (먼저 도달한 사람)
>
> **2026-12-08 사이트만 다시 (자동 생활 결과 창)** (지문 dd922aae, 게임 서버 그대로): 화면 보호기 자동 생활 결과 창 새로 `svLifeHtml` (sv2-, 큰 칸 골드 · 생활 경험치 → 타일 → 새 재료 그림 → 분야별 경험치 → 알림) + 테스트 서버 전용 🧪 보호기 결과 버튼(`SVT`). **임시 사본(39daca0 + 그 커밋들만)에서 올림 → 📦 랜덤 가공품 상자(6ae5a26 · eaa8d8d)는 아직 안 올라감** (올릴 때 게임 서버 + 사이트 같이)
>
> **2026-12-08 #122에 더해 배포 (v: 2)** (Worker 5ecc3912-b4c9-4493-90eb-2abda10f3c6c · Pages d42776df · 지문 1ed3e4f0 · 배포 전 D1 북마크 0000038b-000081d2-0000513b-833976a64a14a4cf11db27744393fd39, D1 migration 없음): **가공 속도** game-craft `FAST2` (make_plank · make_ingot · make_ingot_iron · make_brick 시간 ÷1.5) · `procCraft`(공방 · 세공소 가공품) · `PROC_LV` .5 → `craftLvMul` = 가공품 1/(1 + 0.5%×제작 레벨), 가구 · 장신구 · 요리는 예전 −30% (공방 = 가구 제작 레벨, 세공소 = 장신구 제작 레벨) · 생활 효과 창 '그 밖의 생활 효과'에 공방 · 세공소 가공 속도 줄 · 과일차 val 30 (−30%, 대용량 같이) · 화면 이름 '가공 · 제작 시간' / **알바 [받기] = 결과 창** `albaPop` · `albaGotPop` (공방 · 세공소 · 레스토랑 손질 · 벌목소 · 채석장, 확인 = 닫기) / 「쓸만한 것 찾기」는 만들었다가 사용자가 취소 (되돌림, 기획 plan/쓸만한-것-찾기-기획.md만 남음). **알바는 생활 경험치 없음 — 절대 주지 말 것 (사용자)**
>
> **2026-12-07 #121 배포** (Worker 42eac521-f6ba-48f6-948f-7db02065b1aa · Pages d4785fb3 → 업데이트 팝업 고침 fd0c69df · 소스 a5621f7 · 지문 cdfc1295 · 배포 전 D1 북마크 00000386-000cc7fd-0000513a-4603858da5f879d3ddd1a614e6e627ed, D1 migration 없음, 다음 번호 #122): **새 개인 구역 둘** (game-map.js GATHER_AREAS · 38번): ⛵ 강과 바다가 만나는 곳 `seamouth` room -7 (마을회관 남쪽 바닷가 (40, 60~61) 선착장 끝 나룻배 = 입구, 안은 사방 바다 + 가로 나룻배 `SEA_BOAT` 위에서만, 왼쪽 끝 = 마을, 최대 축소 120%, 서버 fishCast `b.area` → fcast.ar → fishOnce가 sea 'both'(game-rules fishPool) · 모두 그림자 낚시 · 전설 ×`legendMul` 1.5, 바다 배경 = 사용자 코드 `game-ocean.js` makeOcean, 나룻배 그림 ferry-v(마을) · ferry-h(구역)) · 🌻 따듯한 햇살이 비추는 밭 `sunfarm` room -8 (농사 랭킹판 앞 길 → 동쪽 끝 (79, 48), 밭 16칸 = `life.sfarm.plots` (서버 sunFarm: /api/farm/plant|harvest `{area, lease}`, 가방 · 판매 설정은 텃밭과 같이, 전설 ×1.5), 맵 = 사용자 코드 `game-farmmap.js` makeFarmBase (논리 1040×737 × FARM_K, 풀은 마을 색, 나무는 위쪽에만 마을 나무 그림 SUN_TREES), 할 일 없으면 3초 뒤 낚시 의자 · 은은한 햇살 drawSunGlow). 화면 game.html `renderZone` · `zonePace` · `handFish(px, py, ar)` · `sunTap`. 팻말 그림 sign-seamouth/sunfarm (zone-sign.py). town.js room -8까지. 퀵 이름 강바만 · 따듯밭 · 바위골 / **건물 이사** (game-map 39번): 모험가 길드 (61, 28) · 사냥 랭킹판 (68, 38) · 사냥꾼 쉼터 (71, 37), 길 다시 / 메뉴에 🎮 미니게임 (`#miniBtn`) · 미니 게임 중 자동 사냥 · 생활 = 화면 안 덮는 화면 보호기 `svStart(k, true)` (`SV.quiet`, 입력으로 안 깸, 나오면 결과 창), 사냥 중에도 미니 게임 됨 / 화면 오른쪽 아래 줌 % (`#zoomPct`, 기본 1.6 = 100%)
>
> **2026-12-07 #121에 더해 배포 (v: 2)** (Worker 1617e119-ef34-4b73-8e20-391a8447ae35 · Pages 399397fd · 지문 f1189cdd · 배포 전 D1 북마크 00000386-000dd4e1-0000513a-baf220ed94bb0ff8cf5a181b43cf36c1, D1 migration 없음): **캐릭터 정보 V4** (사용자 지시서 `Downloads/치복 온라인 UI 업데이트.zip`): #panel 안을 다시 짬 — 프로필(.me: #meCanvas 누르면 가방 스킨 · #meGear ⚙ = `v4Settings` 닉네임 · 칭호 · 내 정보 · 프리셋 이름 · 초기화, 예전 #nickBtn · #meInfo · #meIntro는 숨긴 칸) → `#v4Tabs` 전투/스킬/생활 (`v4Tab`이 예전 pmodeSet · showTab을 움직임, #pmode · #ptabs는 숨김) → #clsBar 전사/궁수/마법사(`V4_CN`, 실제 계열 바꾸기) → 전투 pane(#jobNow = 직업 관리 시트 · 전투력 · 체력/경험치 · 배분 단위 `STU`(cbt-stu) +1/+10/+100 · 프리셋 드롭다운 #presetSel → `presetPick` · 전투 능력치 핵심 6개 + `DVX` 전체 보기 · #dvMore 수치 구성 = openStatDetail) · 스킬 pane(`renderSkills` = `v4Row` 목록, 펼침 `SKO`, 전직 줄은 직업 색) · 생활(lifeUi에서 생활가방 버튼 뺌). 휴대폰 접힘 = Lv 이름 + 체력/경험치 %(#peekHpP · #peekExpP). CSS `/* 2026-12-07 사용자 지시서 V4` · 회색 바탕 + 흰 카드 (알록달록 계열 색은 사용자가 유치하다고 해서 되돌림). PC 캐릭터창 340px. 뱃지 · 칭호 = 묻지 않고 그 자리에서 도감 센터(`goDex`, RD만 막음). **전직 계열마다 하나** `life.jc.by = {sword, bow, staff}` (game-rules `jobOfCls` · `jobOf` = 지금 계열, jobFix가 예전 jc.job + had로 채움, /api/job/pick이 by[cls], /api/job/unlock {cls}). 업데이트 팝업: 같은 날 덧붙이면 `v`를 올림 → `updKey` = n + v/100 (cbt-upd)
>
> **2026-12-07 클로드AI 사람별 맞춤 대답 + 오후 30분 복기** (Worker 5e4ede7c-0d9e-4b74-8812-d072b5f85185 · 게임 서버만 · 배포 전 D1 북마크 00000386-000d3bfe-0000513a-07f0a86689bf5d3abfe80b935762e7a6): **`game-worker/src/bot-people.js` `PEOPLE`** = 단골 22명(김치복 · 민들래 · 스드1 · 두르미295 · 뿔베리 · 민대21 …)마다 줄임 이름 a + 대답 L (지난 일주일 채팅에서 지음, 재치 있게 · 기분 나쁘지 않게). bot-talk direct 안: '○○ 어때 · 어떻게 생각 · 좋아해?'의 앞부분에서 `personIn` → 맞춤 대답, '나 어때'는 말한 사람 것(없으면 SELF_GEN), 표에 없는 사람은 '어떻게 생각'일 때만 OTHER_GEN. 새 사람은 표에 한 줄. 새 주제 mayorsecret · whoami · knowless · excuse · control, praise에 진화 · 착하, lookup 알아와, weather 날시, accused 훔치더니. 비교: 오후 81줄 중 16 · 어젯밤 1,299줄 중 2 · 예전 6,208줄 중 6 바뀜 (모두 나아짐)
>
> **2026-12-07 클로드AI 생활 장비 레벨업** (Worker 774ac6d9-af0b-4028-9ead-a0391bbe159d · 게임 서버만 · 배포 전 D1 북마크 00000386-000d2931-0000513a-98def1585feaad92028451a73545da6c): bot.js `lifeUp` (grow 앞, 20분마다 `S.upAt`, 한 번에 골드 30%까지): 낚싯대 · 미끼(/api/fish/shop) · 호미 · 비료(/api/farm/shop) · 도끼 · 곡괭이(/api/tool/up, toolNext) · 향로(/api/hunt/incense, 사냥 중 아닐 때). 그 전엔 Lv.151인데 모두 1단계였음
>
> **2026-12-07 클로드AI 어젯밤 9시~오늘 낮 채팅 복기** (Worker 39e1a422-46b9-4c8b-a91f-4f273640b6fc · 게임 서버만 · 배포 전 D1 북마크 00000386-000d1c6e-0000513a-967324a53e6c70526fa9b468897578a8): bot-talk 새 주제 mayorsleep(시장님 자러 갔어?) · ismeq(너야? · 너냐) · whypick(선택한 이유) · leftjail · culprit(원흉 · 이런 길) · ban(레이드 금지) · dream · when200 · sauna · punish(엎드려 뻗쳐) · delete(널 삭제) · undo(돌려놔) · enhtry(30강 도전) · goodat(낚시 잘해?) · body(손 있어?) · eyes · mirror · cantmake · deliverask · what(무슨 말) · howru(잘 있었어?) · same(여전하네) · blame(너 때문에) · gimme(돈 줘) · fashion · sawit(누군지 봤어?) · menu(점심 추천) — 모두 PRE. 직접 대답(direct 안): vs(A vs B 뭐가 더) · opinion(○○ 어떻게 생각해, 시장님은 따로) · whatis(전리품 · 장신구 · 향로 … 뭐야, `GL`) · tellto(○○님한테 한마디해 줘) · fishgear(낚싯대 몇 렙 · 전설 물고기, bot.js show의 st에 rod · lgf). 비교: 어젯밤 1,299줄 중 38 · 예전 3일 6,208줄 중 10 바뀜 (모두 나아짐)
>
> **치복 서바이버즈 = 본게임과 완전히 따로 (2026-12-06 사용자)**: 본게임 연동(기획안 5단계 인장 상점 · 칭호 · 스킨 · 가구)은 **절대 안 함**, 칭호도 없음. 안 해도 되는 게임 → 본게임 성장 · 경제에 아무것도 주지 않기
>
> **2026-12-06 🎮 미니 게임 센터 · 치복 서바이버즈 1단계** (**아직 안 올림**, 기획안 `Downloads/치복온라인_서바이버즈_상세기획안.md` 17번 '수직 슬라이스'): 마을회관 아래 남쪽 풀밭 `minigame` (game-map.js **37번**, (30,49) 5×4, 코드 그림 `BLD.minigame`, 바로가기 '미니게임') → `miniSheet` → `survGo`가 `assets/js/game-surv.js`를 처음에만 불러와 화면 전체 창(`#svRoot`)으로. 그동안 마을은 멈춤 (`SURV.on`: frame · 화면 보호기 · 새 버전 새로 고침). 게임은 화면에서만 (서버 · 재화 · 정산 없음, 기록은 이 기기 `cbt-surv`): 바람 들판 1맵 · 캐릭터 3 (`SV_CHARS`) · 무기 5 (회전검 · 연사 활 · 마력 구체 · 독병 · 번개 지팡이 `SV_WEAPONS`, 성장 프로필 A~D) · 패시브 8 · 적 = 풀쥐 · 꼬꼬닭 · 멧돼지 · 늑대 · 큰 멧돼지 (사냥터 그림 `mon-*`) · 15분 뒤 왕 멧돼지 2분 (돌진 · 부채꼴 충격파). 1초 30번 고정 계산, 레벨업 3장(새로고침 2 · 건너뛰기 1) · 일시정지 · 결과(무기별 피해). **시험 조정 `SV_TUNE`** (무기 피해 ×1.6 · 생성 ×0.6, 기획안 값 그대로면 봇이 3분 안에 쓰러짐). 봇 시험: 15분 Lv.32~41 · 처치 약 2,100 · 보스 40~55초. 테스트 서버만 '짧은 판(3분)'. 다음 = 2단계(12무기 · 진화 · 엘리트 상자) · 3단계(서버 정산 · 휘장). 올릴 때 게임 서버도 같이 (game-map.js를 서버가 씀) / **같은 날 사용자**: 휴대폰 기준으로만 — PC · 가로 화면도 가운데 9:16 칸(`.sv-stage`, resize의 SL), 양옆은 어둡게 + 로고 `logo-v` 흐리게 · 시야 넓힘(세로 18칸, `SV_CFG.view`) · 이동 ×1.15(`SV_TUNE.spd`) · 몬스터 · 고기 · 경험치 결정 · 화살 검은 외곽선(`outl`, 화면 크기로 구워 둠 `SPR`) · 스킬 효과 크게(무기 색 `WCOL`, 어두운 그림자 + lighter 빛 · 빛 알갱이 `burst` · 칼바람 · 번개 3겹 · 보라 독 웅덩이 · 레벨 업 빛기둥) · 풀밭은 차분하게 / **2단계 (같은 날, 아직 안 올림)**: 무기 12 (`SV_WEAPONS`, 동작 k = aura · shot · rock · pool · ring · drone · bolt · chain, 발수는 `cnt` — 이름 `n`과 겹치지 않게) · 패시브 13 (`fx(lv)` · 짝 무기 `w`) · 진화 12 (`SV_EVOS`, 무기 Lv.6 + 짝 패시브 + 6분 뒤 엘리트 상자 · 10/13분 보조 상자 `openChest` · `evoReady`) · 적 원형 = 포자 버섯(원거리, 탄 4.5칸/초) · 돌격 독수리(돌진) · 어미 닭(병아리 소환, 경험치 없음) · 숲곰 엘리트(3 · 6 · 9 · 12분) · 장애물 150개(나무 · 바위 원형, `makeObs` · `pushOut`). 봇 시험(총알 피하는 봇, 사수 · 마법사): 15분 Lv.30~39 · 진화 0~3 · 보스 43~60초. 진화 무기는 몰린 적 상대로 Lv.6의 1.4~4.5배 (기획안 수치 그대로)
>
> **2026-12-06 🎮 서바이버즈 3 · 4단계 + 랭킹** (**아직 안 올림 — 올릴 때 게임 서버 + `d1 migrations apply --remote` (0044_surv) 꼭 같이**): 규칙 `assets/js/game-surv-rules.js` (화면 · 서버 같이: 맵 8 `SV_MAPS`(맵마다 적 그림 m · 풀색 g · 장애물 deco · 보스 이름/그림/패턴) · 난이도 3 `SV_DIFFS` · 캐릭터 8 `SV_CHARS`(c04~c08 = 조건 + 휘장 해금) · 영구 특성 8 `SV_TALENTS`(5단계, 3개 켬) · 업적 10 `SV_ACH`(휘장만, 칭호 없음) · `svReward` · `svOpen` 맵은 앞 맵 일반 클리어 · 어려움/악몽은 그 맵 앞 난이도). 서버 `game-worker/src/surv.js` (`/api/surv` 프로필 · `/start`(판 id · 켠 특성 고정) · `/end`(가벼운 검사: 실제 흐른 시간 · 처치 ≤ 7/초 · 엘리트 ≤ 시간/3분 · 클리어 = 15분 + 보스 시간이 실제로 흘렀을 때, 진화 도감은 355초 넘은 판만, 같은 판 다시 보내면 지난 결과) · `/talent` · `/equip` · `/unlock` · `/rank?map&diff`(클리어 먼저 보스 빠른 순 → 오래 버틴 순, 30초 기억, 짧은 판 · 테스트 · zz 빠짐)). D1 표 `surv`(user_id · data JSON · ver) · `surv_best`(랭킹). 화면: 로비 탭 플레이 · 성장 · 도감 · 랭킹, 결과 창 휘장 정산(`settle`, 실패하면 3번 다시), 이어 하기 = 이 기기 `cbt-surv-snap` 5초마다(30분 · 서버 진행 중 판과 같을 때만). 보스 패턴 `BP`(돌진 · 부채꼴 · 발 구르기 · 소환 · 낙석 · 바위 줄 · 레이저 · 탄 고리 · 땅굴 · 독 웅덩이 · 독 부채꼴 · 회오리 · 십자 · 마법진 · 유도탄), 바닥 위험 `R.bz`(`hz` · `hazards` · `drawHz`). 뒤 맵일수록 적 체력 +8% · 피해 +5%씩. game.html host에 api · uid. 봇 시험: 들판 일반 클리어 Lv.39~40, 뒤 맵은 특성 있어야 클리어 · 서버 시험 23개
>
> **2026-12-06 🎮 미니 게임 센터 · 치복 서바이버즈 배포 (#120에 더함)** (Worker 22d2f4c1-9c8f-4b8f-9bac-a3b7423d535d · Pages 44055e6f · 소스 ff85c85 · 지문 63ee0b9f · 배포 전 D1 북마크 00000386-0004f527-00005139-1356ac04aec9404c3e8058c689f5a957 · **D1 migration 0044_surv · 0045_surv_runs**): 아래 서바이버즈 항목의 '아직 안 올림'은 모두 이때 올라감. 업데이트 소식 #120에 '🎮 미니 게임 센터 (테스트)' 줄
>
> **2026-12-06 서바이버즈 알림 · 마을로 · 이어 하기 물음** (Pages 894d9c01, 사이트만, 2026-12-07 띠는 내용이 바뀔 때만 다시 그리고 남은 시간 글자만 고침 · 반짝임 없앰): 미니 게임 중 레이드 · 빙고 · 점프 · 잭팟 모집을 게임 위 띠 `#svAlert`(game.html `survAlert`, 0.5초마다, 참여 신청 → 각 join 함수)로 보여 줌, 시작할 때 enterRaid · raidGo · enterBingo · enterJump · enterJack 맨 앞 `survYield` → game-surv.js `survLeave`(판 저장 + 닫기) · 일시정지 '🏘️ 마을로'(`toTown`, 판 저장) · 다시 들어와 저장된 판이 있으면 로비가 처음 한 번 '이어서 하시겠습니까?'(`LOBBY.asked`, askIn 넷째 값 = 취소 글자). 미니 게임 중 토스트는 `body.surv-on .toast` z-index로 게임 위
>
> **2026-12-06 서바이버즈 관리자 통계 (사용자 지시서, 아직 안 올림 — 올릴 때 `d1 migrations apply --remote`에 0045_surv_runs도)**: 판이 끝날 때 /api/surv/end가 정산 저장과 같은 batch로 `surv_runs` 한 줄 (판 id · 유저 · 시각 · 게임 버전(X-Ver) · 캐릭터 · 맵 · 난이도 · clear/dead/quit · 생존 · 레벨 · 켠 특성 · 처치 · 받은 피해 · 사망 원인(마지막으로 맞은 것 `R.lastSrc`) · 무기 [id, Lv, 누적 피해, 진화] · 패시브 [id, Lv] · 진화 · 보스 처치/시간 · 휘장, x = 짧은 판 · 테스트 계정). 전투 중 서버 요청 없음. 로비 머리 📊(관리자만 `host.admin`) → `lobbyAdm` · `admLoad` → `GET /api/surv/admin?days&all&fresh` (`adminDash`, 30초 기억, 자동 갱신 없음): 요약 · 무기(고른 판 · 클리어 · 평균 Lv · 피해 몫 · 초당 · 진화) · 패시브 · 진화 · 무기 조합 15 · 사냥터/난이도 · 캐릭터 · 사망 원인 · 특성 · 최근 20판 · 버전
>
> **2026-12-06 서바이버즈 3차 (사용자)**: 이름 옆 (테스트) · 위 메뉴는 진한 갈색 띠로 맵과 나눔 · 캐릭터 가운데 · 레벨 업 · 상자 · 일시정지 · 결과 · 전투 화면도 크림색 판 + 먹선 · 진화 조합 한 줄 `recipe()` (무기 Lv/6 + 짝 패시브 = 진화, 일시정지에도 목록) · 상자 = 룰렛 `SV_CHEST` (기본 3개 · 20% 확률 5개를 한 단계씩, 6분 뒤 상자는 진화 준비된 무기 진화가 먼저 · 누르면 바로 결과) · 돌발 사건 `SV_EVENT` (1.5 · 4.5 · 7.5 · 10.5 · 13.5분: 포위 · 늑대 떼(예고 띠 `R.evWarn`) · 보물 쥐(도망, 잡으면 경험치 · 자석 · 고기))
>
> **2026-12-06 서바이버즈 로비 = 출격 대기실** (사용자 개편안 `Downloads/치복_서바이버즈_로비_UIUX_개편안.md`, 아직 안 올림): 어두운 바탕 + 금빛 한 색(`--ac`). 플레이 = 사냥터 배경(`assets/img/town/hbg-<f>.webp`) 무대 + 가운데 내 캐릭터(`drawHero`, host.drawPlayer, 로비가 보이는 동안 loop가 그림) + 맵 명판 · 캐릭터 명판 · 오른쪽 아래 보스 + 난이도 3분할 · 최고 기록 한 줄(상세 펼침) · 특성 N개 · 보상 상세 → 아래 고정 전투 시작(진행 중 판이면 이어 하기 + 새로 시작 확인 `askIn`). 맵 · 캐릭터 고르기 · 보상 · 도감 상세는 아래 시트(`sheetOpen` · `sheetRender`, Esc로 닫힘). 마지막 선택은 이 기기 `cbt-surv-sel`(서버 해금으로 다시 검사 `selFix`). 짧은 판은 테스트 서버만 머리의 🧪 버튼. 조작 안내는 첫 판 토스트(`cbt-surv-tip`). PC는 예전처럼 가운데 휴대폰 칸(사용자 결정). 화면 확인은 임시 HTML + node 정적 서버 + 크롬 headless 캡처(테스트 서버 아님)
>
> **2026-12-06 #120 배포** (Worker 40fa53b9-abd9-4aeb-b857-77ed6ceec879 · Pages c00e17bd · 소스 1d8c140 · 배포 전 D1 북마크 00000385-00022eef-00005139-ed699eb14db4f2439d97b5985936233f, 다음 번호 #121, 같은 날 사이트만 다시 Pages 7d52f149 · 소스 68628b6: PC 생활 가방 줄 3칸 · 장신구 채팅 자랑 abrag): 가방 → 장비 🎨 스킨 탭 (캐릭터창 스킨 탭 · 생활 도구 스킨 칸 없앰, 스킨 프리셋 5칸 무료 `SKIN_PRESET.free` · lsk 포함, 서버 /api/skinpreset/del · /api/lskin/apply) · 생활 가방 lb3 새로 (공용 부품 head · tile · det · 요리/전설 요리/가구 줄 목록 `.lb3-fr` · 옵션 검색 `data-lbq` · 가구 분해 `.lb3-dmbar` · 가구 아이콘 빈 곳 자르기 `furnIco`/`furnTrim` · 가방 안 자동 판매 `data-as`) · 길드 시세 `/api/guild/price` (guildPrice, 최근 10건) · **주문 제작 대표 옵션이 공격력으로 돌아가던 것 = `form.elements.item`은 HTMLCollection의 item() 함수 → `namedItem('item')`** (폼 칸 이름을 item으로 짓지 말 것) · 테스트 서버 `/api/life/devfill` (전설 요리 · 가구 소환)
>
> **2026-12-06 클로드AI 오늘 낮 채팅 복기** (Worker 09cc8829-3cfd-44d5-9e8f-697f39030566 · 게임 서버만 · 배포 전 D1 북마크 00000386-0001d8c9-00005139-83a21b0ebda530f671dc9abbb991998a): bot-talk 새 주제 mayor(시장님 미워요 해봐) · stealcnt(몇 번 훔쳤어) · thumbs(👍 · 따봉) · cgme(나 축하해) · visit(면회) · gdeliver(제출했어) · gwhy(목재 왜 시켜) · lookup(알아봐) · hate(싫다) · legsell(전설 물고기 팔아줘), quiet에 시끄러 · 닥쳐, praise에 잘 배웠네, remember에 알겠어? · 는거야 (길어도 hard 대신 `REM_RE`), askcg가 '클로드야 빈이님'을 이름으로 잡던 것. 비교: 오늘 370줄 중 17 · 예전 3일 6,220줄 중 6 바뀜
>
> **2026-12-06 가구 100개 넘게 분해 오류** (Worker 44bf8709-0ab8-4ae7-9fad-acc80e74a3b2 · Pages 1fba2b5c · 배포 전 D1 북마크 00000386-0001cbf7-00005139-5e3f8707c2b20212e16ee160b26d536e): D1은 한 문장에 값 100개까지 → craft.js accDismantleH가 90개씩 나눠 읽음, 생활 가방 분해는 100개씩 나눠 보냄
>
> **2026-12-06 경매장 등록 오류** (Pages f1e276a6, 사이트만): 가격 · 수량 입력칸에서 바로 버튼을 누르면 change(blur)가 창을 다시 그리는 도중 또 그려 'innerHTML … blur' 오류 → 값만 바꾸고 다시 그리기는 `mkLater`(다음 차례, 버튼 누르는 중이면 안 함, `MKT.pd`)
>
> **2026-12-06 긴급: 레스토랑 소모품 오류** (Pages ff78e01b, 사이트만): 생활 가방 리뉴얼(f66d20d) 때 `lureTxt`가 지워져 레스토랑 미끼 · 비료 설명(cfDesc)이 'lureTxt is not defined'로 멈추고, 그 요리가 골라진 채면 레스토랑이 안 열림 → 되살림. **올린 것은 채팅창 투명도(e36d531, 아직 승인 전)를 뺀 임시 사본** (8206d16 + 고침). 그 뒤 사용자 "올려" → 채팅창 투명도까지 Pages 33b1c0ae (채팅 설정 ⚙️ 슬라이더 `CBG` · `--chat-bg` · `.chat-thin`, 이 기기 cbt-chatbg)
>
> **2026-12-06 #120에 더해 고침** (Worker e3513a65-f6aa-4111-b32b-a577de5842f6 · Pages 5c794bd3 · 소스 41194bd · 배포 전 D1 북마크 00000386-00009828-00005139-bbfbdc15f4798df2c5e97a7a0646b1bf): 장신구 끌어 놓기 = 브라우저 draggable 대신 마우스 직접 끌기 (`jwWire`: pointerdown → 6px 넘으면 `.jw-ghost` · elementFromPoint로 놓을 곳, 끈 뒤 누르기 무시) · 경매장 거래 뒤 `CRS.acc = null` (정산한 장신구가 예전 목록에 '정산함'으로 남아 못 끼던 것, `jwQuick`도 한 번 새로 받아 다시) · **경매장 전설 물고기 · 작물** = 개별 아이템 `lgf_<물고기>` · `lgc_<작물>` (game-market `mkLg`, 분류 'lgnd', 가치 = 가방 값 p, 마진 상한 400, NPC 안 삼), 팔기 kind 'lg' {item, inst = 가방 k} → mk_items, 받기 = 물고기 · 작물 가방으로 (꽉 차면 다음에). 장신구 목록에서 ld_ · lg 아이템 뺌
>
> **2026-12-06 클로드AI 어젯밤 채팅 복기** (Worker 225ca7a6-b9bb-4d91-9e7d-779e3e51ca08 · 게임 서버만 · 소스 ebd864e · 배포 전 D1 북마크 00000384-000646a2-00005138-9db338b42bfe9ef630896e13e3eec5db): bot-talk 새 주제 accbeg(공범 조르기) · share · tellheist · accused(THIRD) · goldage · credit · gacha · dungeon · plan200 · legluck · enhmine · gopower · friend · nice · boo · gone · market, 긴 말이어도 먼저 보는 `PRE` 목록, '…클로드 …?' 물음이면 부른 것. 비교: 어젯밤 893줄 중 39 · 예전 3,681줄 중 5 바뀜
> **같은 날 레스토랑 손질 알바 화면** (소스 f848d6c, 사이트만 — **아직 안 올림**): 원인 = 등급 체크가 이 기기 기억(cbt-prepab)이라 실제 알바 설정(예: 일반만)과 달라 보였음 → 희귀가 체크돼 보여도 알바는 일반만 기다림. 켜져 있으면 체크 = `A.prep` 그대로, 누르면 바로 `/api/alba/start {prep}` (맡기기 버튼 대신 안내 줄). 서버 계산은 정상 (본 서버 모두 일반 · 희귀는 다 손질돼 있고 전설만 남음)
>
> **2026-12-05 알바는 꺼지지 않음 · PC 장비 가방 새로** (Worker 9da10f42-a102-4ab2-b5c6-a426a332ea90 · Pages 9f8e6a62 · 소스 264d8b1 · 배포 전 D1 북마크 00000384-0003fad5-00005138-fa6ab42a2cb6a6bfef565984d4d6272e, #119에 더함): **사용자: 알바는 맡겨 두면 그만두기 전까지 늘 켜져 있음** — game-craft albaRun이 재료 · 골드가 없으면 멈추지 않고 why 'wait'(at = now, 들어오면 이어서), 예전 why 'mat'(꺼짐)도 켜진 것으로 읽음 (손질 prepAlbaRun도). 서버 albaStartH는 재료 없어도 맡김 (손질은 등급만 고르면). 화면 albaBody 기다림 카드 · 맡기기 늘 눌림 / PC 가방 = 휴대폰 구성 (`@media (min-width: 761px)` .bs.gbag: 장착 3칸 · 가방 4열 · 고르면 오른쪽 상세) · 카드 연필 표시 뺌
>
> **2026-12-05 클로드AI 모험가 길드** (Worker 67986e0f-35be-4ca4-a0de-6844c71b6b2a · 게임 서버만 · 배포 전 D1 북마크 00000384-0003d012-00005138-161da048f25ab8ec671b47dbb7593af8): bot.js `guildTick` — 시세 = 최근 60일 사람들이 납품까지 끝낸 의뢰의 개당 보상 중간값(`guildRef`, 2건 넘는 품목만, 주문 제작 x: 제외). 수행 = 3~6시간에 한 번, 올라온 지 1시간 넘은 의뢰 중 가방에 다 있고 보상 ≥ 시세 70%만 수락 → 바로 납품. 의뢰 = 6~12시간에 한 번, 진행 중 2건까지, 흔한 수량 × 시세 × 0.95~1.15, 안 가진 품목만, 보상 골드를 모을 때까지 성장에 안 씀(`S.gdKeep`, 이틀 안에 못 모으면 접음). 받을 것 받기 · 기한 지난 의뢰 취소. bot `act`가 ctx(waitUntil)도 넘김
>
> **2026-12-05 🎒 가방 하나로 배포** (Worker 266a678e-7c06-4206-b434-19d93d69f145 · Pages 0cb2d4d5 · 소스 3ebef7b · 배포 전 D1 북마크 00000384-0003c0ee-00005138-d31e02750dae79638560707f2fcec330, #119에 더함): 무기 가방 `INV_CAP.w` 30 · 방어구 `INV_CAP.a` 30 따로 (`invKind` · `invRoom`), 캐릭터창 장비 탭 삭제, 카드 「9 신화」 칩(`gbChip`) · 옵션, 휴대폰 장착 중 3칸, PC 2칸 + 고르면 상세, 자동 생활 `AU.bad` 3분만 기억(`auBad`) · 캘 게 없으면 대사 반복 안 함, 테스트 서버 `/api/gear/devfill`(🧪 가상 장비). 설명: `openBag(top, sub)` = 맨 위 진한 칸 ⚔️ 장비 · 🌱 생활 (`bagSeg`, bsWrap 새 `o.seg`). 생활 = 예전 `openLifeBag` (장신구 탭 뺌, 이름 '가방', PC 9탭 한 줄). 장비 = `gearBag(sub)` 탭 무기 · 방어구 · 장신구, 각각 프리셋 5칸 `gpBar` (빈 칸 누르기 = 저장, 저장된 칸 = 바꿔 끼기, 💾 · ✏️ · 🗑️) → 서버 `/api/gp/save|name|del|use {k: w|a|j, i}` (life.gp, game-rules `GP` · `gpOf` · `gpSnap`, 장신구는 craft.js `accPresetUseH`). 무기 · 방어구도 장신구와 같은 3열 (.jw-* 그대로: 장착 중 `gb-er` · 가방 `gb-cell` + 일괄 분해 · 상세 `gbDetail` 수치/전투력 비교), 상태 `GBG` (GB는 가이드 책이 씀). 창 크기 PC 1080×780 (장비 · 생활 같음). invSheet · #invBtn · #accBtn · 메뉴 가방이 모두 새 가방으로. CSS `bag-seg` · `gp-` · `gb-`
>
> **2026-12-05 #119에 더해 제보 고침** (Worker da85966b-1492-4e9a-91ad-5a234d8a08ec · 배포 전 D1 북마크 00000384-00026070-00005138-f075704194de0300ef66f2791eb40aae): **클로드AI 말투는 다시 'cute'** (bot-style.js, 사용자). 길드 주문 제작 `gsFromForm`이 조건 칸 `data-k`로 늘 다시 만들고 input · change 둘 다 · 수락 확인 창 · `.guild-leave` 포기하기 / 전리품 던전: 화면 보호기 중 `ldResume` 안 함 + 던전 안에서 SV.on이면 바로 `svWake`(보호기 중엔 update가 멈춰 영원히 못 잡던 것) · 창 5초 숨김 → `/api/ldg/pause` (`LDH`) · `#ldAutoBtn` 자동 입장 켜고 끄기 / 채집 · 텃밭 다 자람 판단 `srvNow()` (기기 시계 어긋남) / 바닥 확인 5초 · focus · resize · 전체화면 / 손질 알바 `why 'wait'` (다 떨어져도 기다렸다 이어서, 파란 카드)
>
> **2026-12-05 클로드AI 사람 게이머 말투** (Worker de470683-d2c9-4fc6-9aec-8e3eba1b6087 · 게임 서버만 · 배포 전 D1 북마크 00000384-0001ec4f-00005138-52fa3a6a9b1a6f9405d55a604c0bc61b): **말투 고르기 = `game-worker/src/bot-style.js` `BOT_STYLE` 한 줄 ('gamer' 지금 · 'cute' 예전 귀여운 말투) → 게임 서버만 배포**. 게이머 대사 `bot-gamer.js` (주제별 `G` · `G_CALL/MISS/HARD` · 혼잣말 `LINES_G` · `gamerize` = ^^7 >< 헤헤 지우고 ㅋㅋ 붙임), bot-talk.js `botReply`가 c.style로 고름 (주제 감지는 같음, cute로 돌리면 예전과 1,653줄 모두 같은 대답 확인), bot.js `cute()` · `LN()` · `DOING_G`. 예전 bot-talk.js 사본 `bot-talk-cute.js`(참고용, 안 불러옴). AI냐고 물으면 부정하지 않고 장난으로
>
> **2026-12-05 클로드AI 오늘 대화 복기** (Worker 193b6778-9c3a-4563-9ba1-eb06244ea087 · 게임 서버만 · 배포 전 D1 북마크 00000384-00019309-00005138-80d13d7e16dabe389d07bd866223bcd0): 09:30~ 채팅 451줄. bot-talk 새 주제 rest · askcg(○○님 축하해 줘 → 그 사람 축하) · achv(달성했어 → 말한 사람 축하) · slept · fun · howlook(내 ○○ 어때) · nowit · wit · bribeask · caught · tofu · achieve(업적) · cando · earn · scold · noshi · dressme · honest · likeit, 직접 대답 whyjob(직업별 이유) · jobask · favskin. '클로드는 · 클로드가 …?'처럼 조사 + 물음이면 부른 것, '클로드 너 · 네가'도. 고친 것: '바꿔주고마을'이 고마(thanks), '가져간다며'가 간다(bye), ㅊㅊ 가로채기(fresh = 자랑한 뒤 40초 `B.bragAt`), 감옥 구경 방 -3이 안 보이던 것(Town botOp set이 room 알림), 민머리 안 고름 · hatHair 늘 켬, 매수 '못 봤어요'는 목격 15분 안만(`S.hwAt`). Town → BOT `/ask` {dress · wit · nowit} → 다음 차례에 갈아입기 · 10분 동안 목격 100%/0% (`S.witP`). 비교: 오늘 291줄 중 43 · 예전 1,845줄 중 3 바뀜
>
> **2026-12-05 #119에 더해 레스토랑 알바 = 재료 손질** (Worker 284654e7-aa23-4964-aa41-23ff4079321e · Pages e4f8efd3 · 소스 094a656 · 배포 전 D1 북마크 00000382-00009081-00005137-6525e06b2d84e95c5b89dc64001f4c7c): 레스토랑 알바 탭은 요리가 아니라 손질. 물고기 · 작물 등급(일반 · 희귀 · 전설) 체크 → 가방(fbag · farm.bag)에서 그 등급을 싼 것부터 10초에 하나씩 (`PREP_ALBA` · `prepAlbaList` · albaRun이 `A.prep`이면 prepAlbaRun). 저장 `life.alba.restaurant = {prep: {f, c}, at, n, acc: {식재료: 개수}, on, why}`, 서버 albaSettle이 손질한 것을 가방에서 빼고 acc에 모음, 받기 = 정수만 matAdd. `/api/alba/start {bld, prep}`. 화면 `prepAlbaBody` (CSS pab-, 고른 등급 이 기기 `cbt-prepab`), 전설 체크하면 확인 창. 예전에 맡긴 요리 알바는 끝날 때까지 예전 화면
>
> **2026-12-05 #119에 더해 제작소 알바** (Worker 75951474-f186-4762-933f-dd4354feac60 · Pages 8cb32fd2 · 소스 d50ca64 · 배포 전 D1 북마크 00000382-000061a2-00005137-e4885e9d30acb5917c69f96db41b1280): 공방 · 세공소 '가공' 오른쪽 · 레스토랑 '일반 요리' 오른쪽 알바 탭. 규칙 game-craft `ALBA` · `albaRun`(화면 · 서버 같은 계산) · `albaMore`, 저장 `life.alba[건물] = {r, at, n, on, why, spd}`, 하나 다 만들 때 재료 · 제작비를 씀(다음 것 재료 없으면 멈춤 why 'mat'), 서버 craft.js `albaSettle`(play()가 fn 전에, 골드는 spend 'craftG') · `/api/alba/start|stop|claim`, 경험치 없음(사용자). 화면 `albaBody` (CSS ab-, 휴대폰 한 줄 · PC 왼쪽 카드 + 오른쪽 목록), 1초마다 막대만 고침. 테스트 서버 ⚡ 즉시 완료도 알바 시간을 당김
>
> **2026-12-05 #119 배포** (Worker bf099b29-f990-4aa7-82fe-a7506ad7dc67 · Pages ad04bd61 · 소스 49fb433 · 배포 전 D1 북마크 00000382-00003812-00005137-c0c6b01c09aea337c2c32e457aee4172, 다음 번호 #120): 거울 마녀 `MIRROR.hpMul` 1.68 → .672 · `RAID_HIT.mshat` .07 · `ray.dur` 3 · 일그러진 자아 한 판 한 번 (raid.js `M.selfDone`) · 마지막 거울 성공 = `M.grog` 1시간 (안 풀림) / PC 메뉴 (`@media (min-width: 761px)` .menuBtn · 관리자 · 랭킹 · 홈 · 설정은 메뉴 안) · MENU에 업데이트 (`#updBtn` 숨은 버튼 → openHall('upd'), 이모지 넷째 칸 `.mi`) / 퀵 '거울' (bid mwmirror) / 휴대폰 `.gather-board` 왼쪽 / 생활가방 장신구 · 가구 `.lb-brag` · 전설 요리 `ldbrag` → chatBrag k 'it'
>
> **2026-12-05 클로드AI 매수 · 공범 반응** (Worker f9c37e7e-9aef-4358-a114-3e5ecf7476c4 · 배포 전 D1 북마크 00000382-00003178-00005137-e47d01fbb48760510fca5c0e83d85eb7): 목격자로 매수 받으면(cnt.hsPaid가 늘면, `S.hsPaid`) 모른 척 한마디 + 구경 끝 · 공범으로 끌려가면(life.jail.role 'acc') '앗 들켰다!!'
>
> **2026-12-05 클로드AI 감옥 구경** (Worker 65e7db4a-fc7e-4c48-83d5-3d7e6773fb98 · 배포 전 D1 북마크 00000382-00003004-00005137-5e2ca7f33965824b38e4107306ac7645): 목격한 범인이 감옥 가면 80% 구경 (`S.hv`, heist /visit on → 방 -3 관람 구역에 보임, 1.5~3.5분, 한두 마디 '○○님 왜 그랬어요… 쯧쯧' → visit off · 마을로)
>
> **2026-12-05 클로드AI 플레이어 업데이트** (Worker c805368a-6636-4b75-9e1c-cf1b0f85f670 · 게임 서버만 · 배포 전 D1 북마크 00000382-00002cdc-00005137-8747aa2f2207fc1d07ce1df6712eb342): bot.js `heistAct` = 잭팟 정직/훔치기 반반 (예전 `S.hsc`가 첫 사건만 기억해서 두 번째부터 60초 자동 정직이었음) · 감옥이면 매수 45% · 공범 30% (목격자 중) · 버티기 · 남이 훔치면 45% 목격 / `jobTick` = Lv.100부터 안 해 본 직업(워록 · 팔라딘 · 와일드헌터) 중 처치 많은 계열 무기로만 사냥 → 전직 → 10~20시간 유지 → 다음 · 전직 스킬 해금 / `talkLv` = 최근 20분 사람 채팅 수로 말수 (15↑ 그대로 · 4~14 반 · 1~3 거의 안 함 · 0 조용), `chatty(S, p)`. bot-talk: 치지직은 직접 부를 때만(`c.chz`), '○○라고 해줘' 따라 하기(cleanChat 통과 · 14자), 골드 · 직업 진짜 값(Town `B.st` ← show), 더하기 계산, survive · jpwhy · stream · human · sleep 주제, 축하는 이름 또는 40초 안(`fresh`)
>
> **2026-12-04 클로드AI 2시간 채팅으로 또 키움** (Worker 1c7015a1-fd71-4c89-ab33-bce0f5b1b506 · 게임 서버만 · 배포 전 D1 북마크 0000037f-0000904f-00005137-4044789e8233bd72f7d8ddc2849aebb2): **치지직 채팅도 들음** (방송 중 채팅의 절반이 chzzk라 못 듣고 있었음, town.js chzzk → botHear) · 새 주제 cheer(화이팅 · 힘내) · steal(잭팟 가져가 · 훔쳐) · tagc(○○색 이름표) · photo · think(언제까지 생각) · event(빙고 · 점프) · tease(뉴비 · 약해) · '누가 제일 강해' → king · '하는 거야 · 질문해' → remember · '반응 없어' → ignore · ㄱㅇㅇ 칭찬 · 고맙(고마와 다른 글자) · thanks를 ask_do 앞으로 · '클로드?'는 CALL · '클로드~ · 클로드 ㄱㅇㅇ'도 부른 것 · 숫자 5자리부터만 어려운 질문. 비교: 864줄 중 19줄 바뀜(모두 나아짐)
>
> **2026-12-04 장신구 가방 300칸** (Worker 6314c6da-3c33-4538-83bf-0251fb7109f5 · Pages 26dbbab7 · 소스 8837e6d · 배포 전 D1 북마크 0000037f-0000760c-00005137-3ce2da32115f689dfbfa684c5e000e2a): game-craft `CRAFT.accBag` 300 (가구 가방은 `CRAFT.bag` 100 그대로), craft.js 받기 · 꺼내기 · mine 응답 bag. 업데이트 소식 #118 생활 칸에 한 줄
>
> **2026-12-04 방송 보너스 = 전체 경험치** (Worker dd42e391-147a-48b8-b63b-6e8b771f67c4 · Pages 79916925 · 소스 1538a90 · 배포 전 D1 북마크 0000037f-00003be5-00005137-fff1bca089068dd5873bc6cd679ad9c1): `LIVE_FX` · `FAKE_LIVE.fx`에 `lxAll`(100 · 50) → game-life `lifeXpParts`의 timed `live` = `c.gfx.lxAll` (마을 효과), 생활 효과 표에 '방송 보너스' 줄. 업데이트 소식 #118 생활 칸에 한 줄. 같은 날 클로드AI: 이름을 부르면 모르는 말에도 꼭 대답 · 부른 말은 같은 사람 3초 간격 · 대기 5개 · '○○ 줘' · 황금기 (Worker dbd6e439)
>
> **2026-12-04 클로드AI 대화 키움** (Worker 343dfa59-9763-4640-bb04-c0ec7d4f3487 · 게임 서버만 · 배포 전 D1 북마크 0000037e-0000cd78-00005137-7478d74f7b005607aaa13e74f4629ea5): 6시간 채팅에서 배운 주제 `bot-talk.js` — quiet(조용히 해 · 너 부른 거 아니야) · bald · caveman · weird · brain(세뇌 · 당근) · gpt · king(낚시왕 누구 → 랭킹판) · bag(가방 꽉) · remember(알았지 · 기억해) · sad(슬퍼 · 위로) · raidtip(공략) · unlucky(안 줘 · 안 나와) · sub(구독 · 좋아요) · fav(○○ 좋아해?) · power(전투력) + 진짜로 답하는 것: 간단한 계산(`math`) · 다음 레이드 보스와 남은 분(`raidnow`, raidBossOf · raidSkip). '클로드예요!'로 시작하는 공지는 무시, greet '방가' · ok '네' · praise '사랑' 잘못 걸리던 것 고침, recipe는 ask_do 앞. 주제마다 대사 늘림. 비교 시험: 6시간 사람 말 455줄 중 412 그대로 · 43 바뀜(모두 나아진 쪽)
>
> **2026-12-04 🤖 클로드AI 입주** (Worker c4d1fb69-982b-4882-9f2e-a9017ec6daa8 · Pages c101f030 · 배포 전 D1 북마크 0000037d-00007964-00005137-bf9d23820abc924efb05ad136d20c036 · wrangler 마이그레이션 **v9** ClaudeBot): `game-worker/src/bot.js` — 진짜 계정 '클로드AI'(비밀번호 아무도 모름, 처음 깨어날 때 스스로 만듦)를 DO `ClaudeBot`(바인딩 BOT)이 30초마다 생각해서 굴림. 행동은 모두 `GAME[path]`를 `play()`로 불러서 (플레이어 버튼과 같은 규칙 · 비용), 사냥 · 생활은 화면 보호기 신호(/api/saver)로 계산. 순서 사냥 35~50분 → 생활 12~20분 → 마을 구경 2~4분. 성장(능력치 힘 80% · 운 20% · 물약 · 장비/스킬 뽑기 · 강화 · 분수 · 큰 소원), 코디(`dress`: 스킨 사기 = 바로 입음 · 가진 것 섞어 입기 · 헤어 · 이름표 색, 40~90분마다), 채팅(`LINES` · `brag` 자랑 · idle 뻘글 8~20분마다), 레이드(모집 중이면 신청 → raid.js `/bot` 표시 → `bots()`가 1초마다 움직이고 초당 피해만큼 때림, 큰 공격에 6% 쓰러짐 → 끝나면 claim), 분수 도둑 사건(내 잭팟이면 60% 훔침, 감옥이면 방 -3에서 지냄). 마을엔 Town `act: 'bot'` (op set · go · say, Town storage 'bot', hi 목록에 끼움). 크론(5분)이 `BOT /kick`으로 멈춘 두뇌를 다시 켬. 경매장 · 길드는 route에서 막음 (로그인 자체가 안 되지만). 랭킹 · 왕관에는 들어감
>
> **2026-12-04 #118에 더해 다시 배포** (Worker a3871d36-b1a7-4ccb-bd31-d943b796b4c8 · Pages f4003f13 · 지문 859a208e · 배포 전 D1 북마크 0000037d-000045e6-00005137-391f4d8b5a58f419c8ba3ec75e17f6b3): 레드 드래곤 완화 (`RDIVE.hit` .35 · `RD_HEAT` = 급강하 사이 한가운데 6초 1%, 화상 안 붙임 · `RD_BURN` .008) · 전리품 던전 새 입장 스킬 쿨 0 (화면 enterHunt + 서버 ldg run `delete c.hunt.cd`) · 시간 끝나면 잔몹까지 잡아야 끝 (ldTick live) · 자동 생활 강 점프 (`riverPlan` nearW: 물가 옆 막힘을 건물로 보던 것) · **클로드 채팅 인사** `POST /api/claude/say {key, texts}` (열쇠 = D1 settings `claude_say_key`를 wrangler로 넣고 쓰면 지워짐 → Town act `clsay`, 로그인 없이). 식재료 교환 상자 기획 `plan/자원교환상자-기획.md` (아직 안 만듦). 다음 번호 #119
>
> **2026-12-04 #118에 더해 사이트만 다시 배포** (Pages 772346ec · 지문 30bcd034 · 게임 서버 그대로): 보스 레이드 현황판 = 체력바 + 인원 · 자동 · 나가기만 (`body.rdboss`, 위쪽 캔버스 체력바 안 그림, 주민 수 뺌) · 레이드 중 `.rcol` 숨김 · 보스 발밑 체력바 `bossFootBar` = 히트박스 `RD.bp` (updateRaid가 매 장면, 거울 마녀는 `RD.mwA` 그려지는 자리) · 늦게 들어가는 스킬 타격 · 전직 스킬 연출 · 저주 인장 · 탄막은 `bossNow()` (서리 해골 군주 ldx 두 번 더하던 것) · 휴대폰 거울 마녀 안내 상자는 현황판 밑. 다음 번호 #119
>
> **2026-12-04 #118에 더해 다시 배포** (식물 섬유 `PEARL.crop` .05 → .4, Worker 8884ddc9-f81d-4124-b939-45dc3ec6b6d1 · Pages f868d4a4 · 지문 99f2b3f4 · 배포 전 D1 북마크 0000037c-00009081-00005137-7975d7db125fd30bc570296d05f7f5c0). 다음 번호 #119 (날짜가 바뀔 때)
>
> **2026-12-04 #118 배포** (게임 Worker 3a441fa4-ffba-4f26-8f90-358a15b98fd4 + Pages 609f0f7a, 소스 14c89ac, 화면 지문 c8ea680d, 배포 전 D1 북마크 0000037c-00001643-00005137-5d7d9325eb3cc65330f082835e3cf341, **D1 migration 0043_terms**, 다음 번호 #119):
> - **📜 최초 동의**: `TERMS_VER` '2026-12-04' (화면 · 서버 같게), `users.terms`. 가입 = 체크 3개 + 「동의합니다」(agreeTxt). 예전 유저 = 시작할 때 `#termsGate`(닫기 없음, `termsGateShow`) → `POST /api/terms {ver, txt, a, b, c}`. 동의 전엔 서버가 `TERMS_BLOCK`(새로 시작하는 것: 사냥 · 던전 · 레이드 참가 · 뽑기 · 강화 · 분수 등)만 막음 — 하던 사냥 · 자동 생활 · 보호기 · 채집 구역 · 알바는 그대로. 예전 화면이어도 `VER_FREE`(hunt sync/leave · ldg pause/resume · saver · seen · move)는 426 안 함. 새로 고침은 전리품 던전 끝난 뒤(`reloadSoon`이 HT.ld면 기다림, 새 버전이면 자동 다음 입장 안 함)
> - **🐾 펫샵 (관리자만, 비공개)**: game-rules `PET`(dev: true) · `petFx`(statFx · lifeXpParts · gatherSec), 서버 `/api/pet/open|gacha|pick|wear|snack|ab|abup|dev`(`petGate` = c._adm + Lv.150 또는 생활 합 300), 화면 `petSheet` 4탭(PT_TABS) · `drawPetLook`(코드 그림 10종) · 따라다님 `myPetK`(나에게만). 지도는 그대로 soon. 공개할 때: PET.dev = false + 그림 · 뽑기권 얻는 곳 · 간식(레스토랑) · 방 배경/액세서리
> - 전리품 던전: `body.lding #huntBox` 숨김 · `#ldQuit` 퇴장(`ldQuit`) / 텃밭 근처에서만(`farmNear` · 서버 `farmHere` x, y 12칸) / 채집 구역 안 알바 막기(`inGatherArea`) · 채집 구역에서 사냥 다녀오면 그 자리로(`cbt-raidgather` → `gatherBackAfterRaid`) / 화면 보호기 낚시 그림자 덤 `SAVER_SHADOW` .3 / 손질 최소 1 · 정수(`prepOf`) / '자라는 중' 거절이면 화면 nodes도 맞춤 / 거울 마녀의 거울 닫기 버튼 흰색
>
> **2026-12-04 #117 배포** (게임 Worker 483dcdf3-27cf-4656-b245-74a222e8a0c6 + Pages 7610ba74, 소스 41027af, 화면 지문 6655fdc3, 배포 전 D1 북마크 0000037b-0000e3f1-00005137-9c3c0699135e7d572bcc6d00091dcf87, D1 migration 없음, 다음 번호 #118):
> - **🪞 거울 마녀 정규 레이드**: game-rules `MIRROR_FROM` = 2026-12-04 21:30 KST부터 `raidBossN`이 4보스 순환(`RAID_BOSSES4`), 21:30 칸은 mirror 확정. 그 전엔 관리자도 진짜 서버에서 못 부름(index.js). 체력 `MIRROR.hpMul` 1.68 · 거울 광선 3번(`beam.waves` 3 · warn 1.1 · wgap 1.6) · 파편 흩뿌리기 `MIRROR.spray` (레이드 시작 시각 해시로 정해짐 `mwSprayList/Tick/Draw`, 깨짐 · 맞음 기록은 Set `RD.mwSpBr/mwSpHit` — 하나만 기억하면 겹칠 때 매 장면 다시 깨짐) · `RAID_HIT.mspray` .05 · 마지막 거울 등장 `mwUltMirror` · 화면 번쩍 `mwFlashDraw`. 거울 조각 · 거울 마녀의 거울(`mwSheet`, 옵션 `MW_OPT`)
> - 곡물 전설 요리 15 · 전리품 던전 1분 · 사냥 중 퀵(townOnly 뺌, 장소 바뀌는 건 확인) · 레드 드래곤 화상 `RD_BURN` · 시간 정지/봉인 쿨 늘림 · 배경 음악 4곡(raid-mirror/lich, hunt-clock/library) · 줄인 채팅 줄바꿈 · `body.hunting .gather-board` 숨김 · 와헌 몰이 파동/점선 버그(renderHunt의 zoneDraw/jfxPull else 순서)
>
> **2026-12-03 #116 뒤 조용히 3번** (업데이트 소식 없음): 레이드 맵 로딩 화면 · 예고 표시 통일(빨강, 막기 불가만 점멸) · 가구 효과 = 같은 효과는 설치한 것 중 가장 높은 하나만 · 레이드 도우미 주민도 몹 모으는 스킬 안 씀(raid.js HELP_JS, 화면 raidJobVis도 안 그림) · 로딩 화면에서 모듈 오류(예전 파일 섞임)면 `stale()`이 js를 새로 받고 자동 새로 고침 2번 → 안 되면 안내. **Cloudflare kimchibok.com Browser Cache TTL = Respect Existing Headers로 바꿈** (예전 4시간이 _headers no-cache를 덮어써서 예전 js가 섞였음). Worker 4741cf2f-0422-4553-b4df-8a18f861d693 · Pages 2d832a7a · 소스 943e7cf · 지문 50e6f929 · 배포 전 D1 북마크 00000379-000131f6-00005136-c12bf961465b4896c8440c8ac7cd2a30. 다음 번호 그대로 #117
>
> **2026-12-03 #116 뒤 조용히 2번** (업데이트 소식 없음): `_headers`에 game.html no-cache (F5로 예전 화면이 떠 새로 고침 두 번 하던 것, Pages 16dc8169) · 길드 의뢰 보상 최대 `GUILD_MAX_GOLD` 1억 → 100억 (Worker 7e41da5c-cc32-4d5c-9ea7-b04101231914 · Pages d4fe9d30 · 지문 b8d60746 · 배포 전 D1 북마크 00000379-0000ff4e-00005136-8f690e914b58cb6b39f506f4b5245534). 다음 번호 그대로 #117
>
> **2026-12-03 #116 배포** (게임 Worker d7d888e2-25fd-4928-a3fb-3d12f5ff2732 + Pages fafb725d, 소스 de4e2b6, 화면 지문 ad55fab0, 배포 전 D1 북마크 00000379-0000e5f3-00005136-53727eff404848db7c287e398fc6f979, D1 migration 없음, 다음 번호 #117):
> - **🏹 래피드슈터** (game-rules `JOBS.rapid`, 레인저 자리, `dev: 1` = 관리자만 — 서버 `/api/job/pick`이 c._adm 확인, 전직관엔 ??? 카드). 관리자 화면 → 🛠️ 운영 '🎖️ 개발자 전직하기' (`/api/admin/jobdev`, 진짜 서버도). 색 `tint: 'sky'` (game-vfx `PAL_T.sky` · `glowG(c, mid)` gm 2 · game-jobfx `RS/RSL`). 특성 = 보이는 화살만 많이 (`RS_GHOST`, `rsGhost`), 질풍 유인 `lure` (내 실루엣 `rsSil`이 몬스터 3~5칸 떨어진 곳에 스르륵 들어와 쏘고 사라짐 `lureGhosts`, 몬스터는 가운데까지), 무한 탄막 `barr` (서버 hunt.js 타격마다 치명타, 화면 `barrTick` · `barrSpin` · game-jobfx `jfxBarr*` 화살 포대 6 · 휘는 화살 · 유도 화살 · 깃털 · 마법진), Lv.120 `SK_UP_JOB.rapid` 한계 돌파 30발 (`limitSk`: 공속만큼 쿨 ↓ · 한 발 피해 ↓), 잔상 회피 `sv: 'ghost'`. 스킨 세트 · 문양 그림은 아직 없음
> - 레이드 개편: 몹 모으는 스킬 안 씀 · `RAID_STILL` 6초 정지 → 발밑 50% (`raidStill`, 예전 오우거 trk · 리치 lfl은 `false &&`로 끔) · `RAID_MULTI` 5타 (`raidMultiTick`) · 레드 드래곤 `RD_HEAT` 불바다 (`rdHeat`, 급강하 앞뒤 피함) · 경고는 RAID_STRONG만 점멸 (`raidBlink`)
> - 모험가 길드 주문 제작: item 문자열 `x:<acc|furn|ld>:<품목|*>:<lo>:<hi>:<옵션>` (game-guild `gsParse/gsMatchInst/gsMatchLd`), 제출 = `/api/guild/submit {pick}` → 장신구 · 가구는 mk_items state 'gmail'(의뢰인 소유), 전설 요리는 food_lots에 기록 → claim이 가방으로. 화면 `gsSub` · `GINV`(/api/market/mine items)
> - 경매장 가격 변경 `/api/market/v1/reprice` (mkRepriceH) · 화면 `askNum` · 제작 최대 1000 (`CRAFT.qtyMax/procMax`, craft.js 장신구 · 가구 넣기 15줄씩) · 전설 요리 칭호 0% (같은 fx 객체를 여러 칭호가 같이 써서 lifePriceNerf가 여러 번 곱함 → 칭호마다 복사)
>
> **2026-12-03 #115 배포** (게임 Worker 8a4c183a-3253-46e2-a9d3-ca5f96dcaeb6 + Pages 312396eb, 소스 5ce2412, 화면 지문 04e4b2a4, 배포 전 D1 북마크 00000379-00001319-00005136-ccffc58982f50fd103e5c1b9e9db4e2a, D1 migration 없음, 다음 번호 #116):
> - **⚡ 서울 중계**: 한국 → workers.dev는 미국 시애틀을 거쳐 왕복 0.3~0.9초였음 (pages.dev는 서울 ICN 0.005초). 루트 `_worker.js` + `_routes.json`(/api/* · /ws · /raid-ws · /jack-ws · /jump-ws · /battle-ws · /bingo-ws만)이 Pages에서 service binding `GAME`으로 게임 Worker에 그대로 넘김 (CF-Connecting-IP · Origin 그대로). 화면 `API` = https://kimchibok.pages.dev (app.js · mod-edit.js도), 진짜 서버 판단은 `PROD_API`. 문제 생기면 그 기기 localStorage `cbt-direct` = 1 → 예전 주소. `scripts/deploy-site.mjs`는 이제 `%TEMP%/kimchibok-deploy/wrangler.toml`(services GAME) + `site/`로 올림 (Pages 대시보드 설정 대신 이 설정이 쓰임)
> - 전리품 던전 멈춤 `/api/ldg/pause` → `life.ldp = {h, at}` · `/api/ldg/resume`(멈춘 만큼 ld.at · start를 뒤로). 화면 `saveHuntBeforeTravel`이 HT.ld면 pause, `ldResume`이 1.5초마다(곧 시작할 레이드 · 빙고 등 신청이 있으면 기다림). ldp 있으면 hunt/start · ldg/run 거절. 감옥 구경도 pause. 분수 도둑 사건 체포(heist.js가 c.hunt를 직접 끔)는 아직 던전이 끝남
> - 빙고 · 점프 join은 신청만 (townOnly 뺌), enterBingo/enterJump가 일반 사냥터면 cbt-raidback
> - 채집 구역: 숨은 탭 신호 `bg` → gather-area.js `GRACE_BG` 10분, 입장이 끝나 있어도 이용 시간이 남았으면 같은 자리로 다시 enter (`access.renew`), 돌아오면 바로 확인
> - 요리 뱃지 `fd_<요리>`(cnt.fu_) · `ld_<조합>`(life.ldr, `hide` = 찾기 전엔 뱃지 목록에 안 보임), 그림 `bdImg`
> - 세로 휴대폰인데 innerWidth > 760이면 viewport width=480 (game.html head 스크립트, 갤럭시 버디3) · 휴대폰 빙고 위쪽(빙고 상자 52% · 순위판 48%, place()가 위 끝 · --bgtop) · 채집 남은 시간 칸도 칩 아래로
>
> **2026-12-03 #114 뒤 조용히 (업데이트 소식 없음 — 사용자)**: 🐾 펫샵 준비 중 (game-map.js 35번, (59,18) 5×4 soon, 그림 bld2-art.py petshop). 소스 17f9cb6 · 지문 b5083d8d · Pages ba451352 · Worker bf8cffe4-74b2-4b8d-a447-d823ed79721f. 다음 번호 그대로 #115
>
> **2026-12-03 #114 배포** (Cloudflare Pages + 게임 Worker + D1 0042, 소스 7251989, 화면 지문 987f4fa6, 다음 번호 #115): 서리 해골 군주 개편(얼어붙기 `LFZ` · 얼음 발판 `lfloor` · 해골 병사 돌격 `lrush` · 블리자드 `LICH_BLIZ` · 서리 가시 사슬 `ch` · nova 뺌) · 레이드 히트박스 `BOSS_BOX`/`bossGap`/`ogBody` · 발밑 체력바 · 알바 = 목재 · 석재 가공(`WORK.out/per`) · 특수 미끼 · 비료 1개 = 1번(`LURES.pack`, `lureSt` v2 옮김) · 다 쓰면 꺼짐 · 캐릭터창 가방 탭 삭제 → 생활가방 소모품(`lbConsum`) · 카페 알바 경험치 삭제 · 길드 알림 · 접속자 목록 `/api/online` · 채집 구역 레이드 복귀 · 클로드 인사.
>
> - Pages ed5c1f7f.kimchibok.pages.dev · Worker 2907f732-a13f-4484-900f-69ada42480c6
> - 배포 전 D1 북마크 00000377-0002477f-00005136-70be28c8f614a0bbe23cea6a0d49a2d5
>
> **2026-12-03 #113 배포** (Cloudflare Pages + 게임 Worker + D1 0041, 소스 4fb9fda, 다음 번호 #114): 개인 채집 구역(깊은 숲 · 바위 골짜기) · 모험가 길드 요리 의뢰 · 제작 취소 뒤 다음 주문 시작 · 전리품 던전 자동 입장 켜기/끄기 · 전직 센터 광장 북쪽.
>
> - Pages 63297325.kimchibok.pages.dev · Worker 78dc7e5a-c4b5-4dc7-9073-6d35fa9cc998
> - 배포 전 D1 북마크 00000377-00019ae0-00005136-9f72bad4d32cf0a713a7e6040f567aca
>
> **2026-12-03 #112 배포** (Cloudflare Pages + 게임 Worker + D1 0040, 소스 a567b27a, 화면 지문 d49f4101, 다음 번호 #113): 사냥 보상 반영 · 레벨 기반 보상 · 경매장 거래 기록 · 제작 취소 · 모바일 생활가방.
>
> - Pages 6b30a16e.kimchibok.pages.dev · Worker 02f69035-8462-4b4b-80c9-b277be2439c8
> - 배포 전 D1 북마크 00000377-0000cc8f-00005136-140771dd9485fb87b392a9cb86b3f691
>
> **2026-12-02 #111 배포** (Cloudflare Pages + 게임 Worker, 소스 1b238ced, 화면 지문 10da3dc3, 다음 번호 #112): 전리품 던전 내부 같은 티켓 드롭 차단 · 모바일 키보드 위에 채팅 입력칸 표시.
>
> - 이번 Pages f2d2a6a9.kimchibok.pages.dev · Worker 9526582a-e9c9-4157-812d-239779546fc8
> - #110 업데이트 내역 보강으로 사이트 재배포: Pages c4bc8f72.kimchibok.pages.dev, 소스 ab8cd203, 지문 0e9d84a2.

> **2026-12-02 #110 배포** (Cloudflare Pages + 게임 Worker + D1 0039, 소스 c45636cb, 화면 지문 fec34095, 다음 번호 #111): 0~60 생활 성장 완화 · 일반 사냥터 기본 전리품 3%/보스 50% · 던전 일반 10% 및 서버 확정 수량 표시 · 점프맵·빙고 코인 조정 · 빙고 정시 모집 · 만렙 전체 경험치 쿠폰 구매.
>
> - 이번 Pages 4ae8b983.kimchibok.pages.dev · Worker c65d5994-b584-4eb3-bbc7-59d23e2e5c0d · 배포 전 D1 북마크 00000372-000040b0-00005135-f8375bc3d4e2e5a413d7fb6601a4ea41

> **2026-12-02 #109 배포** (Cloudflare Pages + 게임 Worker, 소스 06aa3613, 화면 지문 39e5e6eb, 다음 번호 #110): 새 길드 의뢰 전체 채팅 알림 · 자동 제목 32종 · 길드 건물과 PC 창 확대 · 생활가방 전리품 탭.
>
> - 이번 Pages c4f7c5f3.kimchibok.pages.dev · Worker eeb2d1c6-60df-457e-995a-7229ef950f3e

> **2026-12-02 #108 배포** (Cloudflare Pages + 게임 Worker + D1 0038, 소스 adf33f39, 화면 지문 e08dde09, 다음 번호 #109): 길드의 최근 납품 30건 공개 · 의뢰자와 수행자 표시 · 취소 건 제외 · 전리품 던전에서 감옥 관람 전 확인 및 저장.
>
> - 이번 Pages b93f4a86.kimchibok.pages.dev · Worker 2cc7b3de-6b91-4038-9874-5f9b847089dc · 배포 전 D1 북마크 00000371-0000a8e9-00005135-9bbc818a42769f634135c027dafa6122

> **2026-12-02 #107 배포** (Cloudflare Pages + 게임 Worker + D1 0037, 소스 2cd78c06, 화면 지문 1eaf99e1, 다음 번호 #108): 내 의뢰 표시 · 최근 의뢰 기록 30건 · 납품 완료 알림 · 보상 인상 제안과 차액 예치 · 장신구 장착 미리보기 수정 · 마을회관에 #106 및 #107 업데이트 노트.
>
> - 이번 Pages adb10d23.kimchibok.pages.dev · Worker a4adc3e9-4974-442c-aa1a-4a818eff6d00 · 배포 전 D1 북마크 00000371-00009a3a-00005135-f4d17849ec9a6a976a8bb0920b53fced

> **2026-12-02 #106 배포** (Cloudflare Pages + 게임 Worker + D1 0033~0036, 소스 3db7718, 화면 지문 6586d01d, 다음 번호 #107): 플레이어 의뢰 전용 모험가 길드 · 의뢰 제목과 양피지 게시판 · 길드 칭호 7종과 생활 칭호 효과 정리 · 던전 입구와 사냥터 포탈 이동 · 사냥 저장 순서 및 경매장 목록 조회 개선.
>
> - 이번 Pages fd5bae2a.kimchibok.pages.dev · Worker 25626d9c-8a26-4803-b68e-5cbddcafabb6 · 배포 전 D1 북마크 00000371-000080a9-00005135-8a3a8f140b547c88dddc4ab58589e297

> **2026-12-02 #105 배포** (Cloudflare Pages + 게임 Worker + D1 0032, 소스 1c55a8e, 화면 지문 b7f90c82, 다음 번호 #106): 전설 가구·장신구 제작 Lv.40부터, 대장간 랭킹 인덱스와 중복 조회 방지, 관리자 되팔기 검토, 구매한 매물 즉시 제거, 생활가방과 미끼·비료 테두리 조정.
> - 현재 Pages 10183e79-6276-433b-b9ae-0a0bfeebff35 · Worker 6ecb17e7-4dcc-46d2-9532-85a8a2cfcc03
> - 직전 Pages 4a58c88e-e715-441c-9b8c-06ee801efcd2 · Worker 16e5efb7-f84b-4a82-a0e0-361037e2c38d · 배포 전 D1 북마크 00000371-0000297e-00005135-6d938c246522a995b20a0cf810f7e8a9
>
> **2026-12-02 #104 배포** (Cloudflare Pages + 게임 Worker, 소스 83e2fcb, 화면 지문 2fcbd036, 다음 번호 #105): 전리품 던전 몬스터·보스는 입장 레벨로 해금된 사냥터만, 뇌절 수염·순백 헤어/수염, 생활가방 바로가기, 경매장·모바일 건물 UI 및 가구 스크롤 수정, 공방 앞길, 생활 도구 스킨 전체 채팅 알림 제거.
> - 현재 Pages 4a58c88e-e715-441c-9b8c-06ee801efcd2 · Worker 16e5efb7-f84b-4a82-a0e0-361037e2c38d
> - 직전 Pages 7ab0aa27-72cc-4cf5-85b4-283fb3575187 · Worker ad2a1974-61fa-40f8-8a0c-b4ef14a16692 · 배포 전 D1 북마크 00000370-0001a1c6-00005135-76dcf586ec7cf246ac5b5bae36fd878a
>
> **2026-12-02 #103 배포** (Cloudflare Pages + 게임 Worker, 소스 e516ba8, 화면 지문 ef51f00f, 다음 번호 #104): 휴대폰 건물 창·하단 버튼 정렬, 경매장 정보와 거래 기록 표시, 연결 복구 및 거래 버전 검사, 전리품 던전 새로고침 집계, 업데이트 탭 첫 인사.
> - 현재 Pages 7ab0aa27-72cc-4cf5-85b4-283fb3575187 · Worker ad2a1974-61fa-40f8-8a0c-b4ef14a16692
> - 직전 Pages a11b356c-0adc-4fff-a823-0197bb41bde0 · Worker fae4959d-f54d-4e93-88e6-f81661c2561a · 배포 전 D1 북마크 00000370-00015a84-00005135-c4c18ef92b792df5f42d6f9ce10a52f0
>
> **2026-12-02 #102 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 00000370-0000f631-00005135-b29a4788de226ead9440e8bac0584a48, 다음 번호 #103): 장신구 착용 효과 상한 없앰 (`ACC_NOCAP` → accCap Infinity) · 전리품 던전 `LOOTDG` hp .455 · atk 1 · 창 가로 넘침 공통 (`.sheet, .bs, .bs-body` minmax(0, 1fr)) · 생활 가방 유동 칸 (컨테이너 쿼리 lbag) · 경매장 휴대폰 팔기 따로 화면(`unpick`) · 창 높이 고정 · 새로고침(`mkre`) · 관리자 화면 같은 탭은 다시 안 읽음
>
> **2026-12-02 #101 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 00000370-0000b79e-00005135-8433661133c528373f4ca3dd79886276, 다음 번호 #102): 벌목 · 채광 경험치 둘 다 1 (`LIFE_XP_EACH` wood · mine) · 위쪽 칩 `#lureChip` = 켜 둔 특수 미끼 · 비료 아이콘만 (둘 다면 한 칩, 마을에서만, 마우스 · 누르면 `lurePopShow` 남은 수량) · 21시 정각 레이드 없앰 (`RAID_SKIP` · `raidSkip`, raid.js open이 건너뜀) + 빙고 레이스 21:00 · 21:10 · 21:20 자동 (`BINGO_AUTO` · `bingoAutoAt`, index.js scheduled 5분 크론 → `bingoOpen`, 관리자 버튼도 같은 함수) · 작물 기본 시간 180 → 360초 (`FARM.growMin`) · 화면 보호기 = 직접과 같은 수확량 (`saverSpeed`: 도구/낚시/성장 속도 · 호미 · 대박 · 채집량 · 운 값, game-life가 `setSaverGatherSec`로 gatherSec을 넣어 줌, 기본 횟수 SAVER는 효과 없을 때 기준) · 화면 보호기 5 → 10분 (`SAVER.idle`) · 미식 스펙 상한 없앰 (`LD_FX.soft` null, 화면 '최대' 글자 뺌) · 내 정보 '200레벨 이후 잡은 몬스터' 칸 삭제 · 테스트 서버 스크립트 생활 표시 뺌 · 생활 폴더 지움 · 생활 경험치 머리 위 숫자 'XP 기본+고정 효과 + 기간제 몫' (`lifeGain`이 a · t 소수를 줌, 화면 `lifeShow`, 제작품 받을 때도 craft.js가 모아 줌) · 생활 탭 '📊 지금 적용 중인 생활 효과' 펼침 칸 (`lfFxHtml`, `LFU.fx`: 출처별 생활 경험치 표 낚시/벌목/채광/농사/제작 + 그 밖의 생활 효과 출처별, 노란 칸 = 기간제, game.html 새 import `GRX` · `GLX` · `GLGX`) — 게임 서버도 같이 배포 · 전리품 던전 10분에 끝나던 버그 — `ldTick`이 살아 있는 보스 수를 10분째 보스를 부르기 **전에** 세서 0마리로 보고 끝냈음 → 부른 뒤에 셈 (화면만) · 생활 경험치 새 보너스 합계 상한 없앰 `LIFE_BONUS_NEW_CAP = Infinity` (game-life.js = 화면 + 게임 서버). 두르미295 제보 확인: 서버 보너스는 정상 (황금기 + 축복 + 쿠폰이면 벌목 한 번 0.40% → 0.86%, 막대는 1 · 2 정수로 올라 0.63% · 1.27%로 보임), 먹은 음식은 대용량 과일차 = 제작 속도라 생활 경험치와 무관, 경험치 쿠폰은 12-02 01:49에 끝나 있었음
>
> **2026-11-30 #97 배포** (사이트만): 새로 고침해도 전체화면 이어 가기(sessionStorage `cbt-fs`) · `verReload`는 같은 주소로 fetch(cache reload) 뒤 reload · 휴대폰 마을 바닥 사라짐 복구(`imgAlive` · `groundCheck` · `groundK`). 다음 번호 #98
>
> **2026-12-01 #98 배포 = 🌱 생활 대개편 본 서버 공개** (사이트 + 게임 서버 + D1 migration 0028_market · 0031_life_econ, 배포 전 D1 북마크 0000036a-00001e17-00005134-ee8fe3530fd0cc9ca423308ef6f91dbd). 생활 폴더(git 연결이 끊겨 있었음)의 파일을 #96 위에 커밋(4b52df3) → main 합침 → 경매장 · 종합 공방 · 세공소 · 레스토랑 soon 뺌 · 요리 COOK_ON 공개. **이제 main 폴더가 원본** (생활 폴더 `김치복 홈페이지 (생활)`는 예전 사본, 기획 자료 `생활 대규모 업데이트/`는 .gitignore라 그 폴더에만 있음). 처음 접속할 때 한 번: 집 단계 1단계로 + 재화 환불(houseReset) · 생활 경험치 소급(lifeMigrate) · 만렙 전리품 25%(m2Loot) · 물고기/작물 새 값. 다음 번호 #99
>
> **2026-12-01 #99 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 0000036b-00009645-00005134-8af6bf92f07bf814be5c32eec6da9dca): 곡물 11종 c41~c51 (임시 그림 scripts/img-export/crop-tmp.py, 전설 곡물은 LD_ING 아님) · 전설 손질 ×1/7 `PREP_LEGEND_K` · 도끼 · 곡괭이 10단계 골드 1억 · 생활 경험치 시간당 상한 없음 `LIFE_BUCKET.on=false` · 텃밭 상점 최고 단계 멈춤 · 세공소/장신구 창 휴대폰 · 보호기 409 반복 `svUnstick` · 경매장 409 메시지에 서버/화면/기준 숫자 (원인 아직 못 찾음). 이제 main 폴더가 원본, 통합 테스트 서버도 main 폴더. 다음 번호 #100
>
> **2026-12-02 다시 배포 (사이트 + 게임 서버, 배포 전 D1 북마크 0000036d-000012ec-00005134-03c7018cf57d9eac4d956f07396bf382)**: 전설 물고기 · 작물 다시 손질 가능, 대신 100 ~ 250개 고정 (`PREP_LEGEND` lo/hi, 값의 로그 비율, 예전 PREP_LEGEND_K는 안 씀). 업데이트 소식은 #100 하나에 모음
>
> **2026-12-02 #101 → #100에 합침 (사용자)**, 그 뒤 사이트만 다시: 레스토랑 손질 전설 체크 뺌 · 생활 가방 탭 4칸 × 2줄. **#101** (사이트 + 게임 서버, 배포 전 D1 북마크 0000036d-000004e4-00005134-77151f1e7c0f8c9dde7bf38d4d5b8238): 가공품 제작 경험치 1/10 (`CRAFT_LV.xp.proc` .03) · 전설 물고기 · 작물 손질 불가 (PREP_FISH/PREP_CROP에서 뺌, 손질 창 prepGroups도) · 여러 개 나오는 가공은 '횟수' · 'N번 가공하기 → M개'. 다음 번호 #101 (업데이트 소식은 #100 하나로 합쳐 둠)
>
> **2026-12-02 #100 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 0000036c-00002430-00005134-83853da956fbb2427b00c80d8080a657): 전리품 던전(`LOOTDG` · `ldgMon` · `LDG_MONS/BOSSES` 모든 사냥터 몬스터 · 전리품 10배 · 경험치/골드 50% · 체력 65% 공격 60% · Lv.165 위는 `LDG_GROW`로 계속 세짐 · 자동 입장 `LDA` · 큰 시간 `#ldBig` · 티켓 `life.ldg` 그림 ldg-ticket.webp) · 전리품은 쓰러지는 순간 (`dropHash`/`killDropOf` 화면 · 서버 같은 굴림, 서버 `killDrops`, `h.dk`) 한 마리당 0.3% · 사냥 현황판 새 디자인(`.huntbox.hb2`) · 새 곡물 그림(grain-art.py) · 생활 도구 기본 그림 `lsk-base-*`(스킨 없을 때 `lskId`) · 앉기 키. 다음 번호 #101
>
> **2026-11-30 #96 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 00000366-0001b883-00005132-601a47b955c390b7113a40b54263a287): 만렙 NPC 공통 대사 '안녕하세요! N위로 200레벨을 달성한 ○○입니다!' (순위 = life.lv200 도달 순: 민대21 1 · 스드1 2 · 민들래 3, 손으로 적음) · 화면 보호기 카페 알바: `saverJobs`가 알바가 없으면(알바 사이 5초) 지난 신호 때 시작한 것으로. 다음 번호 #97
>
> **2026-11-30 #95 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 00000366-0001a865-00005132-104515683472522a9f0ce9c877571b8d): 👑 민들래 NPC (`STAR_NPC.ml` 대박 +0.01%p `fx.lucky .01`, 화면 `ML`, 대사 3개 — 셋째는 사용자가 준 그대로 '** **** **** ***') · 민대 · 스드 · 민들래 이름표 황금 그라데이션 + 👑 (`mdTag`) · 응원은 한 번에 한 명에게만 · 설정 그래픽 상세 '다른 사람 안 눌리게' `GOPT.noP` (tap의 hitP 막음) · 늑대 질풍 타기 등 `{...me}` 복사본 그림에서 수염 · 안경이 빠지던 것 (`accOf`가 me.uid로도 찾음). 수염 배경 투명 제보는 7개 그림 모두 투명이라 원인 못 찾음 (어떤 수염 · 어디서인지 사용자에게 물어봄). 다음 번호 #96
>
> **2026-11-30 #94 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 00000366-00019603-00005132-5168dd866aba92bd10a5fc209bc3e61e): 🌟 스드1 NPC (`STAR_NPC` md · sd = 닉 · 모습 저장 키 · 효과, `starOf(c)`: 민대21 공/마 +5% · 스드1 공속 +5%, 응원 · 쿨타임은 `life.mdAt/mdB` 하나라 둘 중 한 명에게만, 받은 쪽 `life.mdW`. 서버 `/api/mindae?who=sd` · `/api/mindae/buff {who}` · 모습 바꾸기는 그 본인). 화면 `STARS = [MD, SD]` · `starTick`(가끔 빈 벤치에 15~45초 앉음 `starBench`) · 대사 `lines` · 테스트 서버엔 두 캐릭터가 없어서 `STAR_TMP` 임시 모습 · 마을 사건: 하루(한국 시간 01~23시 칸 12개) 앞 7칸 = 7가지 섞은 순서 + 뒤 5칸 (`evDayOrder`) → 하루에 모두 한 번, 마을 소식 시간표 `evSched` (S.evDay 오늘/내일) · 알바 중 이동(분수 · 바닥 · 화살표 · 바로가기 · 치복동 · 전직의 숲 · 임무 찾아가기) = `jobStop` 알바 그만두고 함 (`busyGo`) · PC 위쪽 칩이 두 줄이 되면 홈/전체화면/설정 버튼이 내려가던 것 → 오른쪽 위 고정. 카페 알바 팁이 알바 레벨 10에서 손님당 약 72골드인 건 #93 곡선 그대로 (사용자가 아래쪽 올릴지 아직 안 정함). 다음 번호 #95
>
> **2026-11-29 #93 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 00000366-0000b2f0-00005132-7098326b65669b596dee7e63f88a2907): 생활 수입 대개편 — 최고 물고기 · 작물 5천만(전설은 장비 상관없이 같은 값, 가장 싼 전설도 희귀 최고값 위) · 일반/희귀 값 × `FISH_TV`/`CROP_TV`[`gTier`(두 장비 평균 단계)] · 장비 레벨 제한 `GEAR_LV` [1,10,20,30,50,70,90,110,140,165] (`gearCap` · `fishGear` · `farmGear`, 상점도 거절) · 카페 알바 레벨 `cafeCap` = 3×(단계+1) · 알바비/팁 × `cafeTV` (최고 + 알바왕 세트 약 3천만/h) · 가지고 있던 물고기 · 작물 소급 `repriceLife`(life.pv = 1, 효과 비율 유지) · 목표 = 최고 조건에서 낚시 + 농사 ≈ 사냥 골드 80% (기대값 낚시 46% · 농사 45% · 같이 80%) · 채팅 위로 올려 볼 때 안 내려감 + `#chatNew` 팝업 · 레이드 · 이벤트 뒤 물 위 소환 `unstickTown`. 테스트 서버 전용 '💰 생활 수입 시험'(`LT`, 생활 300번 평균 — 전설 운으로 9번 평균은 ±50%). 다음 번호 #94
>
> **2026-11-29 #92 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 00000365-00009bff-00005132-f51018ddc45de54064e7cc951d66d18a): 보스 피해 능력치 몫은 **따로 곱함** (`mainBossP`, 검사 최대 104% · 마법사 41.5%, 궁수 없음 — 궁수 6.5%는 사용자가 되돌림) · 스킨샵 직장인 `office`(ow-) · 당근 잠옷 `carrot`(cj-) 1억 · critD 0.5 (`shop-skin2.py`), 직장인 머리 `HAT_NOHAIR` = 헤어 늘 숨김(뒷머리도) · 이벤트 상점 조선 `jking jqueen`(critD 1) `jgeneral jscholar`(atkP 1) 30코인 (`joseon-skin.py`, EVENT_SHOP.bingo.keys에 이어 붙임). 위치표(OWS_ · CJS_ · JKS_ 등)는 사용자 요청으로 손질해서 meta와 다름 — 그림을 다시 뽑아도 game.html 값은 그대로 · 분수 이벤트 코인 1~20 · 테스트 서버 '모두 보공 옵션' 레이드 시험. 그림 자를 때 자르는 칸이 그림보다 좁으면 끝이 잘림 → 원본에서 알파 범위를 재고 넉넉히 (합죽선 사고). 다음 번호 #93
>
> **2026-11-29 #91 배포** (사이트 + 게임 서버, 배포 전 D1 북마크 00000365-0000313c-00005132-6863281be2210c543d141a26f9c271f3): 검사 힘 · 마법사 지력 → 보스 피해 `MAIN_BOSS` (최대 280% · 112%, 레이드 딜량 시험 4번으로 맞춤: 와헌 100 기준 팔라딘 약 100 · 워록 약 104) · 능력치 창 '특수'에 보스 피해 줄 · 채팅: Town이 최근 채팅 50줄 · 3시간을 DO 저장소에(잠들어도 유지, `RECENT_N/MS`) + 화면으로 돌아오면 `{t:'rc'}`로 놓친 채팅(`chatCatch`, `chatFill`). 테스트 서버 전용 '🐉 레이드 딜량 시험' · '🤝 레이드 같이 잡기 시험'(rg=1, `rgCalc`)도 같이 들어감. 다음 번호 #92
>
> **2026-11-28 지금 상태**: 진짜 서버에 **#90까지 배포 끝** (#90 뒤 2026-11-29 덧붙임: 순간이동 줄이기 · 느려지면 덜 그리기 AP · 텃밭 FPEND · 사우나도 마을처럼 RDX() · 늦게 들어가도 안 쓰러짐 raidSkipPast · 사우나 재접속 로딩 · 강화 전 운 경고 ENW · 200레벨 몬스터 m2_, 배포 전 D1 북마크 000002b4-0002fa45-00005131-79781d76818b900ceb13909b27243ad4 / #90 생활 콘텐츠 도입 전 공급량 조절: 전설 물고기 · 작물 확률 3분의 1 — BAITS · FERT_TABLE 전설 칸 ÷3, 줄어든 만큼 일반, 최대 물고기 약 0.17% · 작물 약 0.33%, 사이트 + 게임 서버, 배포 전 D1 북마크 000002b4-0000240e-00005131-d44a39d49ea8857375c32909686c2848). 그 전: #89 (#89 사우나 화로 물 붓기(실시간 atk a 4 빌려 씀 · sfx sizzle) · 사우나 ⛲ 버튼 #saWish · 사우나 헤어 유지 · 200레벨 경험치 보상은 그냥 안 줌(골드로 바꾸지 않음 — 사용자 giveExp) · 경험치 쿠폰 막음 · 생활 경험치 0 · 버튼 처리 중 영어 오류도 오류 기록 toastErr · 민대21 대사 MD_LINES, 사이트 + 게임 서버, 배포 전 D1 북마크 000002b2-000003ff-00005130-ebd1a358d1261f641cd0d3be9038b3f8). 그 전: #88 (#88 ♨️ 사우나 오픈 SAUNA.open=true · 칭호 lv200 「200레벨을 달성한」 경험치 +3% · 다시 접속할 때 뽑기 결과 창 안 띄움, 사이트 + 게임 서버, 배포 전 D1 북마크 000002b1-0000b5b4-00005130-5da297b5c72b4e5a12a58d7e860ced26). 그 전: #87 (#87 뽑기 Lv.15부터 캐릭터 레벨 제한 GACHA_LVREQ · gachaCap · 예전 레벨 인정 life.gk / 강화 +21부터 ENH_LVREQ · enhNeed / Lv.200 축하 brag · 200레벨 경험치 0(addExp) / 🌟 민대21 NPC MD · /api/mindae · 공마 +5% 20분 life.mdB · mdAt / ♨️ 사우나 코드(RD.sa, 방 -4, /api/sauna/*)는 들어갔지만 SAUNA.open=false라 진짜 서버에선 준비 중, 사이트 + 게임 서버, 배포 전 D1 북마크 000002b1-0000a9e6-00005130-fcb8ce984edc44dce262c820c48fa3e6). 그 전: #86 (#86 물고기 가방 FISH_BAG 300 · 작물 가방 FARM.bag 300 · 꽉 찬 채 낚시하면 머리 위 말풍선, 사이트 + 게임 서버, 배포 전 D1 북마크 000002b0-00023d52-00005130-f88ab06ae261775f4413ee6d98f2409d). 그 전: #85 (#85 터치 화면 점프 레이스는 이동 · 점프 버튼 + 왼쪽 위 `#jpOut` 나가기만, 캔버스 높이 막대 · 남은 시간도 `JP_BARE`면 안 그림, 사이트만). 그 전: #84 (#84 생방송 시작 큰 빨간 안내 `livePopTick` · 닫기 + 하루 동안 보지 않기 cbt-livepop, 사이트만). 그 전: #83 (#83 레이드 처음 연결 안 붙으면 6초 뒤 다시(`RD.inAt`) · 다시 붙을 때 쓰러짐 맞춤 · 드래곤 즉사 패턴 그림 한 번만(`dvSprite`) · 분수 창 5초마다 잭팟 새로(`ftLoad`가 wf-jp 창도 다시 그림, 서버 FOUNT 4초) · '당첨된 소원' 줄 삭제 · 감옥 수감자 죄수복 `jailLook` + suitParts `prison` · 방송 알림 PC도 LIVE 칩만 · 휴대폰 위쪽 칩 접기 `#hudFold`(cbt-hudfold), 사이트 + 게임 서버). 그 전: #82 (#82 +25 강화 성공 마을 채팅 축하 `ENH_BRAG` · 점프 레이스 '어려운 구간' 글씨 삭제, 사이트 + 게임 서버). 그 전: #81 (#81 +30 강화 · 대장간 랭킹(강화왕 왕관) · 중간 보스 3초 무적 · 인터넷 끊김 안내 · 이벤트 상점 탭 · 황금 배추 칭호 삭제 · 대왕문어 그림 · 거울 마녀 코드(개발자 전용, 진짜 서버에선 못 엶), 사이트 + 게임 서버, 배포 전 D1 북마크 000002b0-00004760-00005130-f576fae08a1b8eb62f044239544160ad). 그 전: #80 (#80 예전 화면 막기 X-Ver · verOk 426, 사이트 먼저 → 3분 뒤 게임 서버). 그 전: #79 (#79 접은 채팅 · 휴대폰 알림 줄 [이름] 클릭(pointer-events) · 마을 소식 전설 작물 무게, 사이트 + 게임 서버). 그 전: #78 (#78 채팅 자랑 chatBrag · bg 정보 창 · 전설 채팅 알림 · 자동 생활 체크(life에서) · 새 건물 5곳 soon(game-map 30 · 31번) · 휴대폰 글자 선택 막기 · 낚시왕 하늘색 · 강화왕 왕관 뺌, 사이트 + 게임 서버, 배포 전 D1 북마크 000002af-00003a53-00005130-fa5e9de8265e1ff1280bfb837bb430cb). 그 전: #77 (#77 옵션 범위 최대치 안으로 optVal · 화면 보호기 낚시 · 수확도 자동 판매 설정대로 · 빙고/점프 순위판 rankHtml · 팬카페 미리보기(서버 thumb) · 잭팟 × 2 · ⛓️ → 🚨 · 초보자 가이드 게시판 → 새 가이드, 사이트 + 게임 서버, 배포 전 D1 북마크 000002af-00001d3c-00005130-7df1e267d046fd60fd65957db0d015b8). 그 전: #76 (#76 일일 · 주간 미션 · 치복 온라인 이름 · 로고 · 빙고/점프 레이스 · 가이드 개편 · 마을회관 개편 · 분수 UI, 사이트 + 게임 서버 + D1 migration 0028~0030, 배포 전 D1 북마크 000002ad-00001933-0000512f-c636bd44dac0aab12a583faf8a198981). 그 전: (#75 말린 콧수염 b7 추가, 사이트 + 게임 서버, 배포 전 D1 북마크 000002a9-0000daaf-0000512f-b7b5a0d0581b1c78c773d8a35a6eaf4e). 그 전: #74 (#74 스킨 악세사리 안경 7 · 수염 6 ACCS · 수염 색 · 수염 틀 beard-tpl.py, 사이트 + 게임 서버, 배포 전 D1 북마크 000002a9-0000cc34-0000512f-3c259067cd651214a33ded9bab6d3307). 그 전: #73 (#73 감옥 칭호 15개 · 감옥 탭 · 감옥 방 -3(움직임 · 기본 공격) · 철창 밑 · 감옥 하나만 · 감옥 중 잭팟 안 터짐, 사이트 + 게임 서버, 배포 전 D1 북마크 000002a9-000093a6-0000512f-faabe8844abab7d56c6b269b2426fe44). 그 전: #72 (#72 레이드 조용한 연결 끊김 6초 뒤 다시 붙기 · 관리자 감옥 보내기 admJail, 사이트 + 게임 서버, 배포 전 D1 북마크 000002a9-000080c8-0000512f-6d677d4c76a4873f6187af2f6377b42c). 그 전: #71 (#71 분수 잭팟 Lv.50까지 0% · Lv.51 10% → 1위 레벨 0.5% WISH_JP · 감옥 구경꾼 이동 · 감옥 말풍선 · 공범 캐릭터 둘 고침 · 휴대폰 감옥 버튼, 사이트 + 게임 서버, 배포 전 D1 북마크 000002a9-00007124-0000512f-d1af98548930be4bb9c9fbf2dc50ccfe). 그 전: #70 (#70 분수 잭팟 Lv.150에서 0.3% WISH_JP_LV, 사이트 + 게임 서버, 배포 전 D1 북마크 000002a9-00005897-0000512f-c790558c5a7ddfc7f4d8d38d98301806). 그 전: #69 (#69 레이드 다시 붙을 때 끝났으면 쫓아내지 않고 raidClaim, 사이트만). 그 전: #68 (#68 주민 임무 개편 · 팬카페 게시판 · 화면 보호기 사냥 실제 속도 · 레이드 도우미 이름 주민 · 분수 도둑 사건(꺼 둠, Heist DO v7) · 그리기 부하 줄이기, 배포 전 D1 북마크 000002a9-00000f7b-0000512f-e8d41b4c9598454bec98ac2833b8ef9f). 그 전: #67 (#67 장비 가방 카드(invMain · 옵션 꼬리표) · 옵션 이름 공격력/마력 · 무기 없으면 공격력 0(derive noWpn, 사냥·레이드·황던·잭팟 입장 거절, 사냥 중 무기 빼기·무기 없는 직업 금지), 배포 전 D1 북마크 000002a6-00027178-0000512e-61003e2c3370e12c8217b24268c72d43). 그 전: #66 (#66 ⬆️ 등급 업(대장간 탭 gu, /api/gear/gradeup, GRADE_UP 20·60·20, 주문서 life.gus = 파편 100만 SHARD_SHOP gus, 그림 gus.webp 테두리 구움, 치트 gus) · 9단계 신화 뽑기 · 분수 잭팟 → 마을 채팅 빨간 알림(toRooms act brag → town.js t brag → addChat brag), 배포 전 D1 북마크 000002a6-00024a54-0000512e-b380c49e550db6f495d73fa9fe147e0f). 그 전: #65 (#65 사냥 처치 수 검증(flags hunt-kill) · 장비 잠금(it.lk, /api/item/lock, 뽑기로 바꾸면 가방으로) · 현황판 다음 서버 갱신(HT.nextSync), 배포 전 D1 북마크 000002a6-0002250e-0000512e-3a2d9d13450471d68e308ddc4fbdeec1). 그 전: #64 (#64 필살기 확률 외부 상한 없앰(능력치 몫만 10·30%, 마법 보호막 +10%도 무제한) · 황금기 필살기 뺌 · 능력치 창 UI 정리(.dvr 줄 툴팁 · 그룹 · MAX · tz 숫자), 배포 전 D1 북마크 000002a6-0001f30c-0000512e-ab68974e916e6f7e93df2e9348f2fa9a). 그 전: #63 (#63 방치 보상 개편 · 능력치 상한 표시(DV_CAP · dvLock · 공격 속도 % aspdP · 이동 속도 상한 없앰 · 스킬 버프 보라색) · 황던 튕김 정산(cbt-gdrun, gdRecover, 잠금 dur+20초) · 확률 보기, 배포 전 D1 북마크 000002a6-0001be48-0000512e-3947c3941e434cb3f1d9e5c73797a133). 그 전: #62 (#62 매일 밤 9~11시 방송하는 척(업데이트 소식엔 안 씀 — 사용자) · 휴대폰 고정 공지, 배포 전 D1 북마크 000002a6-00014928-0000512e-44ea746ef5a8a5b5d6d521b557e523db). 그 전: #60까지 (#60 오우거 레이드 대개편(멈추면 바위 노림 · 죽음의 회오리 · 난동 돌진 · E 깨진 노면) · 레이드 도우미 주민 3명 · 강한 공격만 체력 % · 잭팟 레이드 꺼 둠 · 관리자 채팅 탭, 사이트 + 게임 서버, 배포 전 D1 북마크 000002a5-000036b9-0000512e-8ace6d7e57b139826bf080469be78c51). 그 전: #59까지 (#59 전직 Lv.120 첫 스킬 다시 맞춤(회전 베기 430% · 3.2칸 · 9마리 · 2.3초 + 돌진 / 연속 사격 3발 · 330% · 3.4초 / 폭발하는 불덩이 630% · 2.45칸 · 7마리 · 4.25초, 태엽에서 세 직업 같은 처치 수) · 전직 스킬 전용 효과음 · 데미지 숫자 ±3% · 사냥터 렉 · 클로드 NPC는 숨김(CL_OPEN · CLAUDE_OPEN false), 사이트 + 게임 서버, D1 claude_log 표 추가, 배포 전 D1 북마크 000002a1-000021e1-0000512d-9ba92027e4dc9573ca07fc8fe73dc074). 그 전: #58까지 (#58 전직 Lv.120 첫 스킬 강화 공개(SK_UP_ON=true, 회전 베기 · 연속 사격 강화 · 폭발하는 불덩이, 조건 Lv.120 · 처치 3만 · 강화될 스킬 MAX, Lv.110 처치 1만) · 장비 뽑기 Lv.17 · 휴대폰 60번 제한 · 그림자 낚으면 새로 생김 · 순간이동처럼 보이던 것 고침 · 1000번 다시 고침, 사이트 + 게임 서버, 배포 전 D1 북마크 0000029f-00004ba3-0000512d-6da5d50c255e1c537e376c50f652b4cc). 그 전: #57까지 (#57 직업 밸런스 조율(활 ×1.62 · 지팡이 ×1.33 · 마법사 쿨타임 · 관통 2마리 · 마법 폭발 · 늑대 질풍 1,200% · 죽음의 저주 1,400%) · 사냥 보상 = 화면에서 쓰러뜨린 몬스터 · 레이드 기간제 버프 없음 · 가챠 1000회 · 잭팟 레이드 1분 모집 30초 · 자석 · 운 강화 상한 설명, 사이트 + 게임 서버, 배포 전 D1 북마크 0000029f-0000061e-0000512d-c9d006678e5488d7e0535c41a465ad93. Lv.120 첫 스킬 강화는 숨김 SK_UP_ON=false. 개발자 기능(배속 · 분신 시험 · 스킬 빼기/추가 · 바로 전직)은 테스트 서버에서만). 그 전: #56까지 (#56 텃밭 심기 · 수확 바로 반응 · 새 몬스터 뱃지 안내, 사이트만). 그 전: #55까지 (#55 시계태엽 성채 · 봉인된 마도서관 · 자동 강화 · 사냥터 추천(DPS) · 채팅 최소화 · 뽑기 100번 다시 · 맵 사건 % 피해 · 스킬 설명 정리 · 사냥터 음악 4곡, 점프맵 · 수정 기둥은 비공개(소식에 없음), 배포 전 D1 북마크 00000294-00002d4d-0000512d-6c68aa17ec33aed81424ad3b459df34a). 그 전: #54까지 (#54 대장간 옵션 변경 · 장비 가방 · 장비 파편(지난 뽑기 20% 지급 · 변경권 3종 1장씩 선물) · 강화왕 세트 · 레이드 경험치 = 사냥 30분어치 · 최고 레벨 200 · 작물 순위대, 배포 전 D1 북마크 00000292-00005293-0000512d-95aeedfb26dbec92af11cbb2a7c66357). 그 전: #53까지 (#53 스킨샵 새 세트 4종 · 세트 바로 착용 · 레이드 수락 = 신청 후 5초 전 입장 · 황금 던전 다시 엶 · 잭팟 끊김 고침 · 돌진 베기 · 가로 화면 버튼 · 새로 고침 새 파일, 배포 전 D1 북마크 00000291-000042c9-0000512d-4a871271737a330231359921e08abcfe). 그 전: #52까지 (#52 레이드 보상 오류 긴급 수정 · #51 레이드 골드 개편·잭팟 3명 이하 취소·능력치 설명·운 경고 · #50 강화 의뢰 교체 · #49 레이드 무기 잠금 · 전직 할인 켜 둠 · #48 전직 할인 이벤트·잭팟 참여 방식·연속 사격·불덩이 3초 · #47 궁수·마법사 상향·자동 스킬·잭팟 정리 · #46 능력치 0.7배 조정 · 능력치 개편 · 잭팟 레이드 · 향로 10단계 · 황금 던전 잠금) (사이트 + 게임 서버). **전직 시스템 공개됨 (`JOB_OPEN = true`)** — 팔라딘·와일드헌터·워록만 열림, 버서커·레인저·서머너는 `soon`(추후 업데이트). 업데이트 번호 다음은 #91
> - 집 컴퓨터는 사용자 이름이 다르면 `safe.directory` 오류가 날 수 있음 → `새 컴퓨터 세팅.bat`
> - **2026-11-24 아침 집 → 사무실 메모**: 모든 작업이 main에 올라가 있음 (보관할 wip 없음). 사무실에서는 `git pull --rebase`만 하면 됨
>   - 아직 켜져 있는 것: **전직 90% 할인** (끝낼 때 관리자 화면 → 🛠️ 운영에서 끄기). 황금 던전은 2026-11-24 #53에서 다시 엶 (`GDG_LOCK = false`, 개발자 입장 버튼은 뺌)
>   - 새로 들어온 그림(아직 게임에 안 넣음): `텍스쳐 템플릿/내 디자인/`의 스킨 겨울 준비·깃털·깃털 갑주·남자 교복(지팡이 빼고/지팡이만)·여자 교복·독수리 헌터·메카·바람용1·2·바람의 정령·스트릿 패션·치타·치타헌터·카레이서 — 사용자가 시키면 스킨으로 넣기
>   - #51 확인할 것: 레이드 골드(레벨 × 66,000 × 피해 순위 배율)가 실제로 잘 들어오는지, 운 경고가 잘 뜨는지, 잭팟 3명 이하 취소

## 🚨 2026-11-29 GitHub 계정 숨김 → 배포 · 자동 갱신을 Cloudflare로 옮김 (꼭 먼저 읽기)
- 2026-11-29 01:0x(KST) 업데이트를 올린 직후 GitHub가 계정 kimchibok75-code를 숨김(flag): 로그인하면 정상, 밖에서는 계정 · 저장소 · Pages 모두 404, gh 토큰도 끊김. GitHub 장애 아님. 원인 추정 = 새 계정 + 5분마다 자동 실행 · 봇 커밋(하루 최대 100개) · 잦은 배포 · 저장소의 실행 파일. 해제는 사용자가 GitHub 지원팀에 요청함
- **홈페이지만 바꿨으면 `홈페이지만 올리기.bat`** (`node scripts/deploy-site.mjs --site`, 2026-12-07 사용자: 홈페이지 올릴 때 게임이 새로 고침되면 안 됨): game.html · game-*.js · game-version.txt는 지금 서버(kimchibok.pages.dev) 것을 그대로 받아 씀 → 게임 지문이 안 바뀌고, 아직 안 올린 게임 커밋도 안 나감. 게임까지 올릴 때만 아래 '사이트 올리기'
  - **2026-12-07 사고**: 이 방식으로 홈페이지를 6번 올리는 동안 예전 게임 파일이 올라가 가방 리뉴얼 · 미니 게임 센터가 진짜 사이트에서 사라졌음 (게임 지문 19d477a9 → dd4901ee). 마지막 커밋으로 다시 올려 복구 (Pages d7121578). 이제 --site는 받은 game.html에 지금 지문이 있는지 · js 빌드 번호가 같은지 확인하고 다르면 멈춤. **홈페이지를 올린 뒤엔 kimchibok.com/game-version.txt가 올리기 전과 같은지 꼭 확인**
- 모드 모음집 상세 페이지 `pack.html?id=<id>` = `data/packs/<id>.json` (모드마다 name · url · desc · tag · ver · img · note), mods.json 항목의 `page`가 있으면 그 페이지로 연결, `thumb` = 스팀 썸네일이 없을 때 쓰는 그림 (유튜브 영상)
- **사이트 배포 = `사이트 올리기.bat`** (`node scripts/deploy-site.mjs`, `--dry`는 만들기만): **마지막 커밋(HEAD)** 을 꺼내 예전 update.yml과 같은 준비(game-version.txt · __GAMEV__ · __BUILD__ · 안 올릴 폴더 빼기) → `wrangler pages deploy` → Cloudflare Pages 프로젝트 **kimchibok** (https://kimchibok.pages.dev). 꼭 커밋한 뒤에 (커밋 안 한 수정은 안 올라감). 예전 `git push` → gh run watch 순서는 이제 안 씀
- **데이터 자동 갱신 = Cloudflare** `worker/`(kimchibok-live)의 1분 크론이 `worker/src/data.js` → `scripts/update.mjs`의 `run()`: 카페 10분 · 유튜브 30분(새 영상 푸시도) · 창작마당 6시간. 저장은 KV STATE의 `d:<이름>.json`, 사이트는 `https://kimchibok-live.kimchibok.workers.dev/data/<youtube|cafe|workshop>.json`을 먼저 읽고(app.js LIVE_DATA) 못 받으면 사이트 안 data/ 파일. **봇 커밋 없음**
  - scripts/lib-core.mjs = node · Cloudflare 공용 (파일 대신 STORE), scripts/lib.mjs = node용(data/ 폴더). 이 컴퓨터에서 `node scripts/update.mjs mods` 등은 예전처럼 data/ 파일에 씀
  - 모드 스팀 정보(update.mjs mods)는 자동으로 안 돎 → 가끔 이 컴퓨터에서 돌리고 커밋 · 사이트 올리기
- GitHub 자동 실행은 끔: `.github/workflows/update.yml` → `.github/update.yml.off` (다시 켜지 말 것). 실행 파일 `windows-app/*.exe`는 저장소에서 뺌(.gitignore, 파일은 컴퓨터에 그대로)
- 게임 서버 ORIGINS에 https://kimchibok.pages.dev 추가 · 버전 확인(verNow)은 kimchibok.com → kimchibok.pages.dev 순서로
- 2026-11-29 도메인: 후이즈 네임서버 → Cloudflare(lochlan · opal.ns.cloudflare.com), Cloudflare 존 kimchibok.com(Free). Pages 사용자 도메인 kimchibok.com · www.kimchibok.com 둘 다. **www는 모든 html 맨 위 스크립트가 www 없는 주소로 넘김** (로그인 · 설정이 주소마다 따로 저장되지 않게). 게임 서버 verNow는 pages.dev를 먼저 읽음 (주소가 옮겨 가는 동안 예전 사이트 버전을 읽어 최신 화면을 막았음). GitHub 계정은 다시 보이고 push 됨 — 코드 보관용으로만

- 2026-11-29 그 밖에: 모드 추천 스팀 정보는 kimchibok-live가 12시간마다 KV d:modsteam.json → app.js가 mods.json 위에 덮어씀 · 레벨 랭킹 200레벨끼리는 life.lv200(도달 시각) 빠른 순 · 게임 서버 verOk는 2026-12-01 12시까지 예전 지문(4fe27212, a31b6023)도 받음(VER_OLD) · 저장소 비공개 전환은 하지 않기로 (사용자)

## 🌱 생활 대규모 업데이트 = 별도 폴더 · `life` 브랜치 (2026-11-25 사용자 결정)
- 작업 폴더가 둘: **`김치복 홈페이지`** (main = 진짜 서버와 같음, 급한 수정용) / **`김치복 홈페이지 (생활)`** (life 브랜치 = 생활 대개편, git worktree로 연결된 같은 저장소)
  - 지금 열린 폴더가 어느 쪽인지 `git branch --show-current`로 먼저 확인. 생활 개편 코드는 **life 폴더에서만**, 급한 수정은 **main 폴더에서만**
  - 배포는 main에서만 (update.yml은 main push만, 게임 서버는 손으로 배포). **life 폴더에서 `wrangler deploy`·`d1 migrations apply --remote` 절대 하지 않기** (생활 개편 저장 형식이 진짜 서버에 들어가면 안 됨)
  - 테스트 서버는 폴더마다 따로 (`테스트 서버 켜기.bat`이 자기 폴더 기준, 로컬 D1 `game-worker/.wrangler/state`도 폴더마다). 두 폴더 테스트 서버를 동시에 켜면 5173·8787이 겹침 → 한 번에 하나만
- **급한 수정 순서**: main 폴더에서 고침 → 사용자 확인 → 배포 → life 폴더에서 `git merge main` (main을 먼저 `git pull --rebase`로 최신으로). 겹치는 파일은 사용자와 같이 정하기
- **집 ↔ 사무실**: life 폴더에서 커밋 → `git push origin life` / 받을 때 `git fetch origin` → `git merge origin/life` (사무실에 폴더가 없으면 main 폴더에서 `git worktree add "../김치복 홈페이지 (생활)" life`). wip 브랜치 방식은 main 폴더 쪽 일에만
- **최종 배포**: life에 main을 한 번 더 합침 → 테스트 서버 확인 → main 폴더에서 `git merge life` → 배포 (D1 migration·데이터 이전은 그때 진짜 서버에). 끝나면 `git worktree remove "../김치복 홈페이지 (생활)"`, life 브랜치 지움
- 기획 자료: life 폴더의 `생활 대규모 업데이트/개발패키지 V1.1/` (00_먼저읽기 → 01 지시서 → 02 상세 규칙 → 03 검증·출시 체크리스트 → 04 이미지 → 05 시뮬, 표 01~18 CSV가 정본, xlsx는 열람용), `plan/생활개편-기존시스템-분석/`(사전 조사 보고서)
- **📊 경제 기록 장치 (2026-11-25 진짜 서버에 배포, 커밋 4a62ee8, 업데이트 소식에는 안 넣음 — 사용자)**: 경매장 공개 조건(7일 정상 집계)용. 게임 동작은 안 바뀜
  - 들어온 골드 `life.cnt` 키: raidG · npcG · dailyG · loginG · offG(자리 비움) · svG(화면 보호기, 그 안의 물고기·작물 판 값은 fishG·cropG에도 들어감) · gdgG · eventG(골드 주머니) · guideG · jpG(분수 잭팟) · rentG(임대) · convG(예전 코인 바꿔 준 것). 예전부터: huntG · fishG · cropG · cafeG
  - 쓴 골드(spend 셋째 값): jobG · presetG · skpG · statResetG · fishShopG · farmShopG · incG · giveG(공동 건설) · hireG · houseG. 예전부터: gachaG · skgG · enhG · wishG · potG · skinG
  - D1 `ccu` (5분마다 마을 채널 인원, Town `/count`, 90일) · `econ_day` (매일 새벽 4시 모든 캐릭터 cnt 합계·보유 골드·금고, 테스트·zz 제외) — `migrations/0027_econ_log.sql`
  - 기록 시작: 2026-11-25 낮. 배포 전 D1 북마크 000002a5-00002b81-0000512e-d27b3e3cc8bf358c3f7405fc6fd11ab3
  - **생활 개편 진행 (life 폴더)**: 단계 보고서 `plan/생활개편-진행/` (0~1단계 `01_…`, 2단계 `02_2단계_보고.md`). GPT(기획 검토)가 단계마다 승인 → 다음은 3단계 경매장 (별도 승인 뒤, D1 0줄 UPDATE · batch 롤백 시험부터)
    - 2단계: 희귀 노드(`life.ncy` 회차로 종류 결정) · 재료 `life.mat` · 도구 `life.tool` · 전리품 `life.ldrop` · 생활 도구 스킨 `life.lsk` + hats `lsk:부위:id`. 기능 끄기 `LIFE2` (game-life.js). 새 건물 auction · workshop · jeweler (game-map.js 28번, soon)
    - **사용자 그림 판 (2026-11-25)**: `텍스쳐 템플릿/생활/*.png` (파일 이름 = 왼쪽부터 순서) → `PYTHONUTF8=1 python scripts/img-export/life-sheets.py` (재료는 검은 외곽선을 그림에 넣음, 노드 · 그루터기 · 돌조각, 도구 스킨 14세트 `도구 <이름>.png` → 도구스킨/<id>/) → 그다음 life-art.py. 목재 · 석재 아이콘(🪵 🪨)도 item-wood · item-stone 그림 (setIconOverride). 새 14세트는 LSKINS에 있고 얻는 법(랜덤 · 업적)은 GPT 결정 전이라 교환 · 테스트 지급만, 그림은 쓸 때 불러옴(`lskArt`). 낚시 의자는 그림을 뒤집어 그림 (사용자: 방향 반대)
    - 그림: `텍스쳐 템플릿/생활/` PNG(임시 그림, 사용자가 덮어씀) → `PYTHONUTF8=1 python scripts/img-export/life-art.py` → assets/img/town/*.webp + `game-life-art.js`(도구 스킨 위치표). 없는 것만 임시 그림을 만들고 덮어쓴 그림은 안 건드림
    - 시험 추가: `game-worker/test/life2-unit.mjs` (231개, 100만 번 추첨 포함)
    - 운영 DB 읽기 전용 조사는 GPT가 '소급 분포' 한 번만 승인 (2026-11-25 완료). 다른 조회는 다시 물어볼 것
    - **3단계 (경매장, 개발 환경만)**: 보고서 `03_3단계_보고.md`. 규칙 `assets/js/game-market.js`, 서버 `game-worker/src/market.js`, 표 `migrations/0028_market.sql`(로컬만)
      - 거래 안전: play()가 `res.tx`를 캐릭터 저장 + 가드(`INSERT INTO mk_g_* SELECT 1 WHERE changes() = 0`, CHECK로 실패)와 **한 batch**로 → 0줄이면 전체 되돌림. 0줄 UPDATE는 오류가 아니라서 가드 없으면 뒤 문장이 실행됨 (D1 사전 시험 `game-worker/test/d1tx/`, 결과 `plan/생활개편-진행/03_D1사전시험_결과.json`)
      - 요청 id `rid`(mk_req), 정산함 `mk_mail`, 개별 아이템 주인 `mk_items` 한 곳, 원장 `mk_ledger`, 관리자 복구는 거래 기록 있으면 거절
      - 2026-11-25 사용자 변경 (GPT 규칙과 다름, 보고서 04에 적음): 재료 · 가공품 마진 상한 `MK.rawMax` 30 → 100 · NPC 공급 `NPC_MK.supplyEvery` 6시간 → 1시간 갱신 (매시 안 팔린 NPC 매물을 내리고 새로 올림, NPC 매물 기간 = 다음 갱신까지, 하루 상한 200) · NPC 판매자 이름 = 주민 이름 · 사기 탭에 다음 갱신 남은 시간 · 차례 번호 mk_npc(tick)로 한 번만 · 테스트 서버는 GET /api/market 때 크론 대신. 시험 버튼(`/api/admin/market-tick {force}`)은 시간대 상관없이 구매 · 공급을 한 번 돌림
      - 경매장은 테스트 서버에서만 열림 (진짜 서버는 soon). NPC 구매 · 공급 기본 꺼짐, 예산은 localhost에서만 바꿀 수 있음
      - 시험 `game-worker/test/life-market-api.mjs` (새 DB 사본에서 41개, 재사용 DB면 실패할 수 있음)
    - **3단계 보완 · 4단계 (2026-11-25, GPT 승인, 개발 환경만)**: 보고서 `05_4단계_보고.md`
      - NPC 공급 = 지금 살 수 있는 유저 적정가 매물 기준, 차례 번호 `mk_npc('tick')`로 한 번만, 품목별 24시간 흐름(시세 `flow`)
      - 사기 탭 검색 · 필터: 규칙 `game-market.js` `mkFilter`(화면 · 서버 같이), 180개(`MK_FULL`) 넘으면 서버 검색 60개씩(`MK_PAGE`), 조건별 10초 기억
      - 생활 스킨 15세트: `LSKINS`(등급 r) · 공유 풀 `LSK_POOL` → 등급 `LSK_GRADE` 60/35/5 → 세트 균등, 14세트 미션 `LSK_MISSION` (`lskTrack` 카운터 `life.lm` + 예전 기록 사본 `life.lm0`, 받은 단계 `life.lmc`), `/api/lskin/mission`
      - 제작: 규칙 `assets/js/game-craft.js`(1차 제작법 49, 품질 확률 · 옵션 추첨 · 대기열 계산), 서버 `game-worker/src/craft.js`. 대기열 `life.cq`(씨앗 seed는 화면에 안 보냄), 장신구 실물 `mk_items`(state bag · stored · equip · listed · mail), 장착 uuid `life.acc`, 칸 `life.accBuy`
      - 장신구 효과: `game-rules.js` `accFx`(gearFx 안) · `ACC_CAP`(피해 · 생존 옵션 장신구 상한 약 0.45배 — GPT 확인 대기). 서버 `accLoad`가 장착이 있을 때만 `c._acc`를 읽음, 화면 `me._acc`
      - 시험: `bash game-worker/test/life-market-all.sh <빈 폴더>` (경매장 41 + 보완 17 + 제작 32, 서버 재시작 포함) · 밸런스 `node plan/sim-acc.mjs` · 차익 `node plan/check-exploit.mjs` · 스킨 시간 `node plan/sim-skin-time.mjs`
      - 경제 기록: 사냥 중 자리 비움 마을 골드 `offG` 추가, 직접/자동 생활 `lifeD_*` · `lifeA_*` (화면 `auFlag`)
    - **5단계 하우징 · 가구 (2026-11-25, GPT 승인, 개발 환경만)**: 보고서 `07_5단계_보고.md` · 보낼 폴더 `07_보낼것_5단계보고/` (확인 요청 5가지: 장신구 9~17칸 값 · 가구/장신구 가방 같이 씀 · 벽 장식 겹침 금지 · 철거 → 보관함 · 경제 기록 이미 운영)
      - 규칙 `assets/js/game-house.js` (화면 · 서버 같이): `roomOf(lv)` = 13_houses 바닥(벽 2줄 + 문 아래 가운데), `furnCheck`(범위 · 겹침 · 카펫 · 벽 줄 y -1 · 벽끼리 겹침 · 한도 · 문 앞 · 갇힌 칸), `furnFx`(같은 종류 가장 좋은 하나 · 합친 뒤 상한, 운은 내림) → game-rules `furnFxC`가 statFx에만 (pureFx 빠짐 = 레이드 · 황금 던전 제외)
      - 저장: 실물 mk_items state 'placed', 배치 `life.house.furn = [{u, x, y, f}]`. 서버 craft.js `furnPlaceH/MoveH/RemoveH`(0줄 가드 batch) · `furnRefit`(집 올릴 때 안 맞는 것 보관함) · `houseRoom`(남의 집, `GET /api/house/room`). 가구 제작은 공방 '가구 제작' 탭 (RECIPES `furn` · `uniq`, 주문 20개)
      - 화면 game.html: `setRoom`(방 크기 · 못 지나가는 칸 `RMS.solid`) · `myRoomFurn` · `renderRoom` 가구 그리기 · 꾸미기 창 `houseEditSheet`(`#decoBtn`, `HE`) · `crLoadAcc`가 가구를 장신구 창에서 뺌(`CRS.furn`)
      - **추가 수정 (2026-11-25, 보고서 `09_5단계_추가수정_보고.md`, 확인 요청)**: 공방 · 세공소 대기열 따로 (`cqView(c, now, 건물)`, `cqBld`, 받기 `{bld}`) · 완성품 있으면 건물 위 📦 (`bFull`) · 공방 그림 `BSC.workshop` .78 · 승급 제작법 4개 (game-craft.js `UPG`, 원가 1.14~1.44배) · 대장간 길 (game-map.js 29번)
      - **제작 창 새 디자인** (`.bs.cf`, bsWrap `o.cls`): `craftSheet` = 왼쪽 목록 `cfLeft` + 오른쪽 상세 `cfDetail` / 대기열 `cfQueue` / 내 장신구 `cfAccBody`(장착 칸 · 적용 효과 · 가방 그리드 · `cfAccDet` 비교 `accSim`) · 입력칸 · 스크롤 유지 `cfInputs`(`CF`). 캐릭터창 장신구 창 `accSheet`도 같은 화면. 스크린샷 `08_스크린샷_제작창/`
      - 시험: `life-furn-api.mjs`(a 27 · b 2, life-market-all.sh에 들어감) · life5-unit 235 · `node plan/sim-house.mjs` (칸 성장 · 장신구+가구 · 생활 생산) · 가구 그림 규격 `07_가구_이미지_규격.txt` (그림은 `텍스쳐 템플릿/생활/가구/furn-*.png` → life-art.py)
    - **6단계 경제 재설계 · 카페 요리 (2026-11-25, GPT 승인, 개발 환경만)**: 보고서 `12_6단계_보고.md` · 보낼 폴더 `12_보낼것_6단계보고/`
      - 재료 값 단계 game-life.js `ECON_V2` · `ECON_OF`(t1 ×2 ~ t5 ×30, 시간당 획득량 · 사냥터 단계) · 원래 값 `v0`. 가공품 · 장신구 · 가구 · 요리 값은 game-craft.js가 다시 계산 (game-market.js가 game-craft.js를 불러야 같은 값 — 안 부르면 옛 값이 됨)
      - 대체 제작법 수량 `ALT_FIX`(원가 1.0~1.25배) · 승급 `UPG`(1.15~1.4배). 비교 CSV `node plan/econ-v2-csv.mjs`
      - 경매장 마진 상한 `MK_TIER_MARGIN` · `MK_Q_MARGIN` · 요리 100, NPC는 마진 30% 이하만(`npcMaxM`), `rawMaxV` 10만
      - 카페 요리 (테스트 서버만 `COOK_ON`): 손질 `PREP_FISH` · `PREP_CROP`(수율 = 기본가 ÷ 식재료 값, 75% 아래 불가, 전설은 확인) `/api/cook/prep` · 요리 10종(RECIPES bld 'cafe', 카페 대기열 따로) · 먹기 `/api/food/use {id, replace}` → `life.food = {id, until}` · 효과 game-rules.js `foodFx`(statFx만, pureFx 없음) · 화면 `cfPrep` · `cfFood` · `#foodChip`
      - 장신구 전투 옵션 상한 = 0.6 + 0.4 × (칸 − 6)/11 (`accCap`, `ACC_CAP_GROW`), 바꿀 칸 고르기(`accSim(it, mode, sw)`), 가구 · 장신구 가방 따로 100칸(서버 `bagCount`, tpl furn_)
      - 시험: `life6-unit.mjs`(94) · `life-cook-api.mjs`(18, life-market-all.sh에 들어감) · 시뮬 `plan/sim-slot6.mjs` · `sim-stage6.mjs`(같은 씨앗) · `sim-lifetime.mjs` · `sim-market6.mjs`
      - **시험 스크립트 주의**: life-market-all.sh는 끝에 명령줄에 '8791'이 들어간 프로세스를 끔 → 그 숫자가 들어간 셸 명령으로 돌리면 자기 셸도 꺼짐 (따로 실행할 것)
    - **가구 돌리기 · 크기 (2026-11-25 검수)**: 침대 1×2 · 테이블 2×1 (`game-house.js` `FURN_SIZE`가 자동 데이터 물건을 덮어씀, life-art.py `FURN_SIZE`도 같은 값). 바닥 가구만 `life.house.furn[].r` 0~3 (없으면 0, `furnDim`이 90 · 270도에 가로 · 세로 바꿈), 카펫 · 벽은 0만. 그림은 방향마다 `furn-<이름>-r1/r2/r3.webp` (있는 것 목록 = game-life-art.js `FURN_DIRS`, r2 없으면 r0 뒤집기 `furnFlip`). 집 꾸미기 창: PC R 키 · ↻ 버튼, 놓인 가구 돌리기 = `/api/furn/move` + r (`heRotate`). 예전 배치가 새 크기에서 안 맞으면 play()의 `furnRefit`이 그 가구만 보관함으로 (응답 `furnOut`)
    - **집 꾸미기 새 편집기 (2026-11-26 사용자)**: 위 'R 키 · ↻ 버튼 · heRotate'의 예전 격자 창은 없앰. game.html `houseEditSheet` = 위 칩(단계 · 바닥 · 가구 · 벽 · 카펫) + PC 왼쪽 방 그림 · 오른쪽 목록 / 휴대폰 위 방 · 아래 목록(`HE_STACK`). 방은 캔버스 `.he-cv`에 게임 속 방과 같은 그림(`roomGroundOf(w, h)` · 공용 `drawFurn`/`furnArt` — renderRoom도 이걸 씀, 아래 끝 순서)
      - 상태 `HE`: `draft`(편집 중 배치) · `base` · `undo/redo`(Ctrl+Z · Ctrl+Y) · `hold`(들고 있는 가구가 마우스 · 손가락을 따라다님, `heTry` = furnCheck로 초록/빨강) · `sel` · `mode` edit/view(👁 보기) · `grid`. 목록은 종류+품질로 묶어 ×개수(`heSide`), 거르기 바닥/카펫/벽 · 품질 순. 키: R 돌리기 · F 반전 · Delete 빼기 · Esc 들기 취소
      - 편집 중엔 서버 요청 없음 → '✅ 저장'에 **`POST /api/furn/save {layout: [{u, x, y, r, f}], rid}`** (craft.js `furnSaveH`): 내 가구(bag · stored · placed)만 · 같은 uuid X · 배치 전체 furnCheck → 하나라도 어긋나면 통째로 400. 새로 놓은 것 → placed, 빠진 것 → bag (가구 가방이 꽉 차면 stored, 지우지 않음), 그대로인 것도 '아직 placed' 가드 → 캐릭터 저장과 한 batch. 같은 rid면 그대로(`life.house.sr`). 예전 /api/furn/place · move · remove도 그대로 씀
      - 저장 안 하고 닫으면 `ask`로 확인: 공용 `modalLeave`(async → true면 닫음) + `modalTryClose` (✕ · 바깥 · Esc가 거침, openModal · closeModal이 지움)
      - 시험 `game-worker/test/life-furn-save-api.mjs` (27개, 시험 캐릭터 9001, life-market-all.sh 안)
      - **2026-12-01 화면 개편 (사용자 PDF home_ui_redesign)**: 창 최대 1200px · 왼쪽 56% `.he-roomw`(편집/미리보기 · 격자 · ↶↷ · 📦 가구 회수 `HE.rec` / 개수 한 줄 `.he-cnt`, 한도 찬 것만 빨강 / 방 `.he-stage` / 안내 `.he-bar`) · 오른쪽 44% `.he-side`(보유 가구 · ✨ 적용 효과 보기 `HE.fx` · 탭 전체/가구/카펫/벽 · 검색 `HE.q`(이름 · 효과) · 정렬 품질↑↓/이름 · 2열 카드 · 아래 고정 상세 `heDet`) · 맨 아래 상태 + 취소 · 저장하고 닫기. 한도에 걸린 카드는 들지 않고 고르기만(`HE.pick`, `heLimit` 이유 + '배치하기' 꺼짐). 들고 있으면 놓을 수 있는 칸 옅은 초록 · 안 되는 칸 옅은 빨강(`heValid`, 캐시). 휴대폰은 방/보유 가구 탭(`HE.mt`). 저장 실패면 편집 상태 그대로 + 안내
    - **7단계 특수 미끼 · 특수 비료** (2026-11-25, 개발 환경만): 규칙 game-rules.js `LURES` · `lureFish/lureCrop/lureSpend/lureUseCheck/lureActivate` · `lureRare`(fishPool/cropPool/rollFish/rollCrop의 넷째(셋째) 인자 mod). 칸 `life.lure = {bait: {id, left}, fert: {id, left}}`, 켜기 `/api/lure/use {id, replace}` (craft.js `lureUseH`)
      - 특수 미끼(30번) · 특수 비료(20칸) = 영구 단계 +2 확률표(최대 Lv10) / 반짝 특수 미끼 · 비료 = 희귀 ×1.25 (전설 · 대박 그대로). 효과 없는 한 번은 안 씀. 낚시 = 당긴 횟수(놓쳐도), 비료 = 심은 칸. 직접 · 자동 · 화면 보호기(saverLife)만, 자리 비움 · 고용 알바는 안 씀
      - 카페 제작법 `LURE_RECIPES`(game-craft.js, 값 = 원가), MAT_BY `lure: 1, food: 1`(경매장 소비품). 화면: 카페 → 🍱 내 요리 `cfLure` · 위쪽 칩 `#lureChip` · 낚시점/텃밭 칩 `lureChip`. 시험 `life7-lure-unit.mjs` · life-cook-api.mjs 7번
    - **7단계 (2026-11-25, 개발 환경만)**: 보고서 `25_7단계_보고.md` · 보낼 폴더 `25_보낼것_7단계보고/`(+zip). 값 세 가지 = 원가 `data.b` · 평가 가치 `evalOf`(game-craft.js `QV` · `EN` · `OPT_W` · `optF`) · 판매가(경매장 직접 입력 `mkPriceRange/mkPriceOk`, 숫자 타입만, 할인 −50% `MK_DISC`). NPC는 조잡 · 보통 · 원가 × 1.3 · 50만 이하만
      - 경제 모의실험 `node plan/sim-econ7.mjs 5` (운영 익명 자료 13번 기준) → 19~22번. 고액 시험 `life-market-hv.mjs`(life-market-all.sh 안) · 부하 `bash game-worker/test/life-stress.sh <폴더>` (동시 5~50, 골드 보존)
      - 손질 창 `PREP.sel` = Map(개수), − + · 전체 선택(전설 빼고). 경제 기록 보완 패치(main 기준) `24_경제기록_보완패치.diff` — 배포 승인 대기
      - **사용 기간 · 섭취 기한 (2026-11-26 사용자)**: 장신구 14일 **산 직후부터** (직접 만든 것은 처음 낄 때부터) · 음식 5일 **만든(받은) 때부터** (묶음에 없는 새 음식은 foodLots가 그때부터 5일 묶음으로), 되팔면 남은 기간 그대로. 규칙 game-rules.js `WEAR` · `accWorn` · `wearTxt` · 음식 묶음 `life.fexp` `foodLots/foodTake/foodGive`. 장신구 `data.ex` (경매장 buy · accEquipH), 끝나면 play()가 mk_items state 'worn' (10분에 한 번), 효과는 accSum이 뺌, 경매장 값은 남은 날 ÷ 14 (최소 10%). 시험 `life-wear-api.mjs` (22)
      - **NPC 장신구 · 가구 매입 (2026-11-26 사용자)**: 품질로 막지 않음. 올린 지 실제 6시간 뒤부터(`NPC_MK.instWait`), 확률은 마진(평가 가치보다 비쌀수록 드묾, `npcBuyP`) → 영영 안 팔릴 수도. 한도는 예산 · 1인 = 예산 × 20% (재료 묶음만 1인 100만 · 마진 30%). 예산 상한은 테스트 5천만, 운영 0
      - **나무 · 바위 1.5배 (2026-11-26 사용자)**: game-map.js **30번**이 캘 수 있는 88개 → 133개 (번호 139부터 이어 붙임, 예전 번호 · 캔 기록 그대로). 길 · 건물 · 광장 · 해안 · 가장자리 피함
      - 줄 끝 주석에 코드가 들어간 것 검사: scratchpad `swallow2.py` 같은 스크립트로 `   // …; 코드;` 를 찾음 (2026-11-25 svG · 제작품 받기 · 왕관 칩 3곳 고침)
    - **전설 물고기 활용 · 요리 3칸 (2026-11-26 사용자, 기획 `26_전설물고기_활용기획.md`)**: 데이터는 `assets/js/game-legend.js` 한 곳 (자동 파일 game-life-data.js에 줄을 더함 → game-rules · game-house · game-life · game-craft가 맨 앞에서 import)
      - 전설 손질 = 전설 생선살 `fish_legend` + 전설 비늘 `legend_scale` (단계표 `LEGEND_PREP`, 대어 +1, PREP_FISH의 `ex`), 희귀 생선살 안 나옴. 쓰는 곳: 전설 요리 2종(60분 · 효과 둘 fx2) · 전설 미끼 `lure_bait_legend`(전설 ×1.5, lureRare의 mod.legend) · 용비늘 장신구 2종(`qmin` 우수함 · `plus` 옵션 +1) · 가구 박제 · 산호 수조 · 호화로운 빌라 비늘 10 · **품질 올리기** `/api/item/requal`(REQUAL, 장신구는 `accAddOpts`로 옵션 채움)
      - 요리: `life.food` = 목록 최대 `FOOD_SLOTS` 3 (예전 한 개짜리도 읽음, `foodsOn`), 같은 요리 = 시간만 다시, 칸이 차면 `/api/food/use {id, drop}` (화면 `foodDropPick`). 생활 가방 → 요리 재료 탭에서 바로 먹기
      - 임시 그림 `scripts/img-export/legend-art.py` (텍스쳐 템플릿/생활/재료 · 가구 PNG를 덮어쓰면 그 그림 사용). 시험 `life-legend-unit.mjs` · `life-legend-api.mjs`(life-market-all.sh 안)
    - **2026-11-30 생활 화면 정리 (사용자)**: 외곽선 어긋남 — `outlineOf`가 판 크기를 올림한 만큼 정확히 그림(예전엔 오른쪽 · 아래로 최대 1px 밀림) · CSS 도구 스킨 외곽선 `--lsk-ol` = SVG 필터 `#lskol`(둥근 외곽선, 예전 네 방향 그림자는 모서리가 어긋나 보임). 도끼 · 곡괭이 표기는 '단계' 대신 **Lv.N** · 화면 새로 `toolSheet`(tl-: 지금→다음 비교 · 조건 체크 목록 · 나올 나무/바위 확률 막대 · 레벨표), 도구 탭에서 다른 탭(벌목왕 등)이 안 눌리던 것 고침(reopen = workSheet). **세공소도 공방 화면**(NU, 탭 가공 · 장신구 제작 · 내 장신구, 대기열은 아래 제작 현황). 대기열 있는 곳(레스토랑 · 공방 · 세공소) **⚡ 즉시 완료** 버튼 = 테스트 서버만 (`TEST_SRV`, `/api/craft/dev/skip`은 localhost만)
    - **2026-12-01 사용자**: 경험치(expP) 효과는 모두 **'사냥 경험치'** (FX_N · OPTS · 버프 · 쿠폰 글자) → 생활 경험치에 안 붙음 (`lifeXpBonus`의 old = 0, 생활 전용 보너스만) · **🍱 대용량 음식** = 같은 음식 10개 → 1개, 효과 그대로 2시간 (`FOOD_BIG`, id `<음식>_big`, `F.big`, `foodBase` = 보통과 같은 칸, 더 긴 효과가 남아 있으면 짧은 것 못 먹음). **레스토랑 일반 요리 목록의 제작법** `make_big_<음식>` (game-craft.js, 재료 = 그 음식 10개, 시간 = 그 요리 ×2, 요리 경험치 있음 · '하나 더'만 없음, MAT_BY에 넣어서 경매장 거래 됨(NPC 공급 목록엔 없음), 받은 때부터 기한 5일). **분수(경험치 버프 · 무지개 · 황금기 · 축복) · 이벤트 상점 경험치 쿠폰 = '전체 경험치'** (lifeXpBonus가 생활에도 더함), 나머지 경험치 효과는 사냥만 · 같은 요리 자동으로 다시 먹기 없앰 (`/api/food/auto`, life.fauto 지움) · 제작 설명 분류는 [요리] [가구] [소모품]처럼 · 배경 음악은 끝나면 `load()`로 처음부터 (서버가 Range를 안 줘서 loop가 안 됐음 — 진짜 사이트도 같아서 main에도 필요)
    - **2026-12-01 사용자 (가구 효과 리뉴얼)**: `FURN_FX`(game-house.js) = 미식 스펙과 같은 19가지 (키 = fx 키 그대로: atkP · hpP · defP · crit · bossP · expP · goldP · spdP · fishP · farmP · lucky · lxAll · fishSpd · woodSpd · mineSpd · growSpd · furnSpd · accSpd · cookSpd), **합계 상한 없음**. D[3]은 상한이 아니라 기준값 (GM_SOFT.B5 + 생활 5/3): 값 = 기준값 × FURN_STR/10 × 굴림 ±20% × 품질 (침대 보통 공격 0.65% · 전설 3.25%). 같은 종류(tpl)는 가장 센 하나만 그대로. 예전 효과(hp · attack · … · luck, 옵션 없는 예전 가구 포함)는 `furnOpt`가 세기(값 ÷ 예전 상한) 그대로 새 효과로 옮겨 읽음 (`FURN_FX_OLD`, 물고기 · 작물 값 / 채집 속도는 uuid로 반반). 생활 쪽 `FURN_LIFE`(화면 연두색) · 전투 `FURN_COMBAT`(일반 사냥만). 벌목 · 채광 속도는 gatherSec, 제작 속도는 craftTimeMul이 가구도 더함
    - **2026-12-01 사용자 (장신구 옵션 리뉴얼)**: `ACC_OPT`(game-rules) = 미식 스펙과 같은 19가지 (id = 효과 키, `ACC_FX`는 같은 이름). 상한 · 연 칸에 따른 전투 상한(`accCap`)은 그대로. 예전 옵션(attack · hp · … · rare_weight)은 `accOptN`/`accOptsOf`가 새 효과로 옮겨 읽음 (값 = 예전 최대 대비 비율 × 새 최대, `ACC_OPT_OLD`). 저장 데이터는 안 바꿈 → 옵션을 읽는 곳은 꼭 `accOptsOf(it.data)` (예전 `it.data.o` 그대로 쓰지 말 것). 경매장 옵션 검색 `MK_OPTS` = 새 19가지. 벌목 · 채광 속도(gatherSec) · 제작 속도(craftTimeMul)는 미식 + 가구 + 장신구 + 칭호를 더함
    - **2026-12-01 사용자 (전설 요리 칭호 53개)**: game-rules.js `LD_TITLES()` (묶음 '전설 요리'): 숨겨진 레시피 30개마다 「이름」 맛을 본 (cnt.ld_<키> 1, 효과는 미식 스펙 키 하나씩 작게) · 만들기 5~1000 · 먹기 1~1000 · 레시피 1 · 5 · 20 · 그저 그런 조합 10 · 48 · 78가지 모두 · 최상 등급 먹기 `cnt.ldTop`(craft.js ldEatH, 굴림 ≥ .9) 1 · 10 · 미식 스펙 종류 5 · 10 · 19. 칭호의 lxAll은 lifeXpBonus, 생활 속도는 gatherSec · craftTimeMul이 titleFx를 읽음
    - **2026-12-01 사용자 (제작 확률 보기)**: 장신구 · 가구 제작 상세의 '품질 확률 보기' 없앰 → 목록 제목 오른쪽 🎲 확률 보기 칩(`codds` → `craftOddsShow`): 품질 확률 · 장신구 옵션 19가지(첫 옵션 확률 · 붙을 확률 정확 계산 · 한 줄 값 범위 × 재료 등급 · 상한) / 가구 효과 19가지(각 1/19 · 보통 · 전설 값 범위) · 모든 장신구 성향 · 모든 가구 세기. 가구 설명(cfDesc)은 '[가구] 2×1칸 바닥'만. 집 꾸미기: 놓인 가구를 방 밖으로 끌어 놓으면 회수(`heOutDrop`), 목록에서 끌다 방 밖에서 놓으면 내려놓기
    - **2026-12-01 사용자 (집 단계 초기화 준비, 본 서버 반영 때)**: `houseReset`(game-rules) — 처음 접속할 때 한 번 lv → 0, 본 서버 값 `HOUSE_TIERS_OLD`로 골드 · 목재 · 석재 모두 환불 + 쌓인 임대 수입, 자리 그대로, `life.house.rs`, D1 houses.lv 0, 회계 키 `houseRefG`, 화면 안내 창(`j.houseReset`). 끄기 `HOUSE_RESET.on`. 생활 경험치 소급 = **지금 코드 그대로 (횟수 × 1회 경험치, 상한 Lv.70) 사용자 확정**, 낚시는 던진 횟수 `cnt.cast` 기준으로 바꿈 (`lifeRetroPlan`, 비교 문서 `plan/생활개편-진행/40_집초기화_생활경험치소급_보상안.md`)
    - **2026-12-01 사용자 (생활 분야별 랭킹)**: 🏆 랭킹에 낚시 · 벌목 · 채광 · 농사 · 가구 제작 · 장신구 제작 · 요리 (`RANK.lx_<분야>` = `life.lx.xp.<분야>` 순). Lv.100(LXP_MAX)끼리는 도달 시각 `life.lx.t100.<분야>`(lifeGain이 처음 100이 될 때 적음)이 빠른 사람이 위, 기록 없으면 뒤. 만렙 전리품 소급 = `m2Loot`(game-life.js): 200 뒤 처치 기록의 보스 수 ÷ 12 = 사냥 시간 → 기대 개수의 25%, 상한 없음 (사용자 확정), 처음 접속할 때 한 번 `life.m2d`, 화면 안내 `j.m2Loot`
    - **2026-12-01 사용자 (물고기 · 작물 도감)**: `DEX_FX.fish/crop` = 낚시 · 농사 효과만 (물고기/작물 값 · 낚시 속도 fishSpd/작물 성장 속도 growSpd · 낚시/농사 경험치 lxFish/lxFarm → lifeXpBonus가 dexFx를 읽음), 사냥 골드 · 경험치 · 낚을 확률은 뺌. 다 채우면 `DEX_DONE` 전설 확률 ×1.2 (fishLg · farmLg → lureFish · lureCrop가 미끼 · 비료 없어도 mod.legend). 작물 성장 속도는 이제 derive(c).fx.growSpd (미식 스펙 + 도감)
    - **2026-12-01 사용자 (음식 도감)**: 발견 = 찾은 숨겨진 전설 레시피(life.ldr) + 먹어 본 일반 요리(fu_, 대용량을 먹어도 그 요리로 침) 최대 40 → 5개마다 **요리 제작 속도 +2%** (game-craft `FOOD_DEX` · `foodDexN` · `foodDexSpd`, craftTimeMul의 레스토랑 주문 · 전설 요리 포함). 도감 센터 🌟 전설 탭은 뺌 (DEX_TABS, 물고기 · 작물 도감에 이미 있음). 도감의 요리 그림은 #fink 외곽선 안 씌움 (그림에 이미 있음)
    - **2026-12-01 사용자 (미끼 · 비료)**: 이름에 횟수 (`특수 미끼 ×30` · `특수 비료 ×20`, LURES n → game-craft가 MAT_BY 이름도 바꿈) · 반짝 미끼 · 비료 = 희귀 ×1.6 + **전설 ×1.3** (`lureRare`가 둘 다, 늘어난 몫은 일반에서) · 재료 · 제작비 더 받음 (미끼 고급 생선살 5 · 과일 15 · 섬유 2 · 수액 3 · 2000G / 비료 과일 20 · 채소 20 · 섬유 3 · 수액 2 · 2000G, 원가 약 1만)
    - **본 서버 #96까지 합침 (2026-11-30)**: 낚시 · 농사 수입 개편과 겹친 것 — 장비 단계 캐릭터 레벨 제한은 본 서버 `GEAR_LV`(캐릭터 Lv) 그대로, 생활 쪽 생활 레벨 조건은 이름을 **`GEAR_LLV`**로 바꿔 둘 다 (값 `GEAR_GOLD`는 생활 쪽), `rollFish(rod, bait, sea, mod, tv)` · `rollCrop(hoe, fert, mod, tv)` (tv = 값 배율 단계, 특수 미끼 · 비료가 단계를 올려도 값은 내 장비 단계), 특수 미끼 단계도 레벨 제한(`lureTier`의 gearCap). 작물 자라는 시간은 생활 쪽 216초 그대로
    - **본 서버 #82까지 합침 · 레스토랑 (2026-11-28)**: life에 origin/main을 합침. 겹친 것 정리:
      - **장신구 장착 칸 = `life.jw`** (본 서버 `life.acc` = 안경 · 수염 스킨 악세사리 {g, b, c}와 겹쳐서 생활 쪽 이름을 바꿈). fixLife가 예전 생활 테스트 데이터(life.acc의 ring · neck 배열)를 jw로 옮김. 새 코드에서 장신구 칸은 꼭 `jw`
      - 지도: 본 서버 28 · 29 · 30(생활 건물 3곳 같은 값) · 31(레스토랑 · 사우나) 그대로 + 생활 29번 → **32번**(대장간 길) · 생활 30번 → **33번**(나무 · 바위 1.5배, 본 서버 번호 0~138 뒤에 이어 붙임)
      - 확인 창 `ask`의 셋째 버튼은 본 서버 방식 = **2를 돌려줌** (예전 생활 'alt' 아님)
      - **요리는 🍽️ 레스토랑** (사용자): game-craft `FAC_OF` 카페 → `restaurant`, `FACS.restaurant`, 대기열 bld 'restaurant'. 화면 `restTabs`(손질 · 요리 · 대기열 · 내 요리 + 특수 미끼/비료), 카페 `cafeTabs` = 알바 · 알바왕 · 음료만. 레스토랑은 지도에 soon이라 테스트 서버만 열림 (`openBuilding`)
    - **2026-11-27 (사용자)**: 예전 '전설 물고기 활용'(생선살 · 비늘 · 전설 요리 2종 · 전설 미끼 · 용비늘 · 박제 · 산호 수조 · 품질 올리기 · 빌라 비늘)은 **모두 뺌** → 전설 물고기 손질 = 고급 생선살
      - **🌟 전설 요리 v2 (2026-11-30 사용자)**: 전설 재료(물고기 13 · 채소/과일 6 = `LD_ING`) 아무거나 통째로 2개 → 그 조합 요리 (같은 재료 2개 · 채소끼리도 됨, 순서 상관없음, 실패 없음, 조합 숨기지 않음). 조합 190가지 = `game-legend.js` `LDISH`(키 `ldKey(a, b)` 예 `f32_c40`), 이름은 `LD_NAMED`(예전 13개, 그림 키 img = kimchi_jjim 등) 아니면 재료로 지음. 요리 Lv.40부터 · 개당 30분 대기열(`LD_SEC`)
        - 옵션은 받을 때 랜덤 `ldRoll(s)`: 재료 점수 `ldScore(p1, p2)` (두 재료 실제 값 60만 → 0, 5천만 → 1, 로그) — 점수가 높을수록 옵션 수(1~3, `ldOptOdds`) · 높은 값(rand^(1/(1+3s))) 잘 나옴. 등급 표시 `ldGrade` (하 · 중 · 상 · 최상)
        - 먹으면 옵션이 **🍽️ 미식 스펙** `life.gm`에 영구로 쌓임 (`gmEat`, **상한 없음** — 2026-11-30 사용자. 한 번 굴릴 범위 `GOURMET`는 임시 값) → `gmFx`가 statFx · pureFx · deriveSteps('미식')에. **예전 '○○을 먹어본' 칭호 효과는 없앰** (TITLES에서 뺌). 레스토랑 탭 '미식 스펙'(`rsSpec`) · '전설 요리'(`rsLegend`: 재료 2칸 · 재료 등급 · 도감 190칸)
        - 저장: 가진 요리 `life.ldi = [{k, d: 키, o: [[효과, 값, 굴림]…], s, at}]` · 처음 만든 조합 `life.ldr = {키: [시각, 재료1, 재료2]}` · 먹은 횟수 cnt.ld_<키> · ldEat. 예전 ldb는 fixLife가 옮김. API `/api/ldish/cook {items: [{t: 'f'|'c', k}, {t, k}]}` · `/api/ldish/eat {k}`. 그저 그런 전설 요리 · ldish-combo.js는 없앰
        - **2026-11-30 사용자 (밸런스)**: 물고기 · 작물 값 효과 모두 × `LIFE_PRICE_K` .4 (game-rules 맨 끝 `lifePriceNerf`가 표마다 곱함 + wishBuff · LUK_VAL · foodFx · 가구 · 미식 스펙 따로) · 생활 경험치 1/10 (`LIFE_XP_EACH` · `LIFE_BUCKET` 120/h · `CRAFT_LV.xp` · `ldXp` 60) · 생활 칭호 31개 (묶음 '생활' · '제작 · 요리', `titleProg`이 `x.f` 함수도 봄) · 도감 센터 🍽️ 음식 탭 · 생활 가방 🌟 전설 요리 탭
        - **2026-11-30 사용자: 숨겨진 레시피 30개** = `LD_NAMED` 표 (이름은 재료를 알 수 없게 은유로, 앞 13개는 예전 그림 키) → `LD_HIDDEN` · 도감 `LDISH`(30). 나머지 48가지 조합 = 「그저 그런 전설 요리」 `LD_MEH` (id meh, 점수 × `LD_MEH_K` .35, 해 본 조합 `life.ldm`), `ldDishOf(조합)`. 화면은 해 본 조합만 결과를 보여 줌. 그림 31장 목록 `node scripts/ldish-list.mjs`
        - **2026-12-01 사용자: 미식 스펙 생활 능력치** = `GOURMET`에 lxAll(생활 경험치, lifeXpBonus) · fishSpd(낚시 속도 = 입질까지 시간 ÷, 서버 fishCast) · woodSpd · mineSpd(벌목 · 채광 속도, gatherSec) · growSpd(작물 성장 속도, 서버 심기 + 화면 FPEND) · furnSpd · accSpd · cookSpd(가구 · 장신구 · 요리 제작 속도, craftTimeMul, 가공품은 없음). 모두 한 번 +0.03~0.2%(생활 경험치 0.05~0.3), B10 최대 6%(생활 경험치 10%). 낚을 확률 · 채집 속도 · 제작 속도(전체)는 사용자가 뺌. 한 번 굴릴 범위는 `GM_UP` ×5 (사용자 '조금만 올려 보자' ×2 → '더 올리자' ×5, 본 서버 뿔베리 재료 다 쓰면 공격력 평균 약 +2.1%). 생활 묶음 `GM_LIFE`(물고기 · 작물 값 · 대박 포함) = 화면 연두색 칸 (`.gm-r.lf`). 옵션 19가지
        - **2026-11-30 사용자: 전설 요리는 물고기 하나 + 작물 하나만** (13 × 6 = 78가지, `LDISH` = 78 · `LDISH_BY`는 예전 190 그대로라 이미 가진 요리도 보이고 먹힘, `ldFC`, 칸 1 물고기 · 칸 2 작물)
        - **2026-11-30 사용자: 특수 미끼 · 비료 = 체크박스** (`life.lure = {bait: 켜 둔 id | '', fert, open: {id: 뜯은 묶음 남은 횟수}}`, `lureSt`가 예전 {id, left}를 옮김 · `lureLeft` = 뜯은 것 + 가진 개수 × uses · 켜 두면 쓸 때 하나씩 뜯음, 끄거나 바꿔도 뜯은 것은 남음 · `/api/lure/use {id, on}`) · **같은 요리 자동으로 다시 먹기** `life.fauto` (기본 꺼짐, `/api/food/auto {on}`, play()의 `foodAuto`가 끝난 칸을 가방에 있으면 그때부터 다시 · 응답 foodAuto)
        - **2026-11-30 사용자: 옵션은 하나만** (`LD_OPT_MAX` 1, ldOptOdds 없앰) · 장신구는 **한 번 착용하면 귀속** (`data.bd`, accEquipH가 넣음 → 경매장 등록 거절 · 팔기 목록에서 뺌) · 장신구 **여러 개 분해** (`/api/acc/dismantle {uuids}`, 100개까지, 하나라도 안 되면 통째로 거절, 화면 내 장신구 '🔨 분해하기' `CF.acc.dm/ds`) · 장신구 제작 부위 필터(rsList, CRS.slot)
        - 2026-11-30 사용자: 옵션은 **최대 2개** (2개 = 20% + 60% × 점수, `ldOptOdds`), 등급 확률 `ldGradeOdds`, 레스토랑 '🎲 확률 보기' 창(`ldOddsShow`), 미식 스펙 맨 아래 '지금까지 먹은 요리' 팝업(`ldAteShow`, 글자만). 요리 그림 외곽선은 얇게 (r 6, 다른 재료 11) + 흐린 바탕 번짐 지움
        - **그림 판** (2026-11-30): `텍스쳐 템플릿/내 디자인2/<요리 이름들>.png` → `PYTHONUTF8=1 python scripts/img-export/ldish-sheets.py` (판을 2줄 격자로 잘라 전설요리/<이름>.png, 흰 · 체크무늬 바탕 지움) → ldish-each.py
        - **그림**: 목록 `텍스쳐 템플릿/생활/전설요리_목록.csv` (`node scripts/ldish-list.mjs`로 다시 만듦, 그림 있음 O) → 사용자가 `텍스쳐 템플릿/생활/전설요리/<요리 이름 또는 키>.png` → `PYTHONUTF8=1 python scripts/img-export/ldish-each.py` (외곽선 넣어 `item-ld_<그림 키>.webp`). 그림 없으면 이모지
      - 2026-11-30 사용자: 텃밭에 바로 붙은 나무 2그루 끔 (game-map.js **34번**, 자원 번호 125 · 154 off)
      - 🧱 벽돌 `brick` (공방, 석재 3 → 1): 집 단계 mats 30~900 · 가구 화분 · 조각상 · 수조 · 조명 (game-legend.js ADD + FURN_BRICK)
      - 생활 가방 탭: 물고기 · 작물 · 제작 재료(목재 · 석재 맨 앞) · 요리 재료 · 🍲 요리(칸 + 먹기 + 특수 미끼/비료, `cfFood`). 레스토랑 '내 요리' 탭은 없앰
      - **제작 레벨** 🪑 가구 제작 `furn` · 💍 장신구 제작 `acc` · 🍳 요리 `cook` (LIFE_SK 7개, LIFE_SUM_MAX 700, 채집 4개 = LIFE_GATHER). 경험치 = 완성품 받을 때 `craftXp`(원가^0.4 × 배율, 시간당 한도 없음), 잠금 `recSk`(가구 · 장신구 · 요리는 제작 레벨, 가공품은 예전 벌목 · 채광), 혜택 `CRAFT_LV`: 시간 −30%(Lv.100, 주문 때 o.spd) · 가구/장신구 품질 = 제작 레벨 60% + 재료 레벨 40% · 요리 하나 더 30%. 소급 `craftRetro`(cnt.crF × 40 · crA × 60, Lv.50까지, x.cm). 시험 `life-craftlv-unit.mjs`
    - **💰 지시서 32 경제 수정 (2026-11-30, life만, 보고서 `plan/경제검증/00_수정_및_재검증_보고서.md`, 변경 전 결과 `plan/경제검증/변경전/`, 새 분석 `F_재검증/`)**: NPC는 장신구 · 가구를 조잡/보통 + 등록가 ≤ min(원가 `outB` × 1, 50만)만 (`npcInstOk`, 하루 서버 40건 · 판매자 5건, `npcBuy`는 자격을 먼저 거른 뒤 판매자 · 품목 묶음) · 골드 회계 키 `GOLD_IN/GOLD_OUT` + 요청마다 차이 `cnt.goldUnk`(0이 정상) · 도둑 사건 `jpHsG/hsOutG` · 쓰러짐 `lostG` · 공동 건설 돌려받기 `giveBackG` · 화면 보호기(생활) 중 손 생활 409 `notSaverLife` · 채집 간격 = 채집 시간 × .8 · 평가 가치 `EVAL_V2` (`outB × EV_Q` · 장신구 `evOptF`, 예전 `evalOfOld`) · 전설 요리 거래 가치 `iv` · 장신구 재료 등급 `ACC_TIER_MUL` · 가구 `FURN_STR/furnFrac` · `FISH_TV[8]` 52 · `CROP_TV[8]` 50 · 제작 경험치 수령 손실 미리 표시 `claimXpWarn`. 미식 연착륙은 **테스트 플래그만** (`LD_FX.soft` · `LD_FX.sMode`, 기본 꺼짐 — C값 · s 공식은 운영 결정 대기). 회귀 시험 `life-fix32-api.mjs` (life-market-all.sh 안, 관리자 호출은 9002). 운영 데이터 원본 `plan/경제검증/data/`는 gitignore (공개 저장소)
    - **🏁 지시서 33 경제 최종 밸런스 (2026-11-30, 마지막 경제 개편, life만, 보고서 `plan/경제검증/00_최종밸런스_및_배포전검수_보고서.md` · 결론 조건부 배포 가능)**: 미식 **B10 + lin 적용** (`LD_FX = {sMode: 'lin', soft: GM_SOFT.B10}`, 원시 `life.gm` 그대로, 화면은 적용값 굵게 + 쌓임 · 최대 작게, 등급 확률 lin은 10/20/30/40 고정) · 전설 요리 '하나 더' 안 굴림 · 카페 알바 레벨 28/29/30 = 캐릭터 Lv.170/175/180 (`CAFE_HI`, 쌓인 알바 레벨은 그대로) · 도끼 · 곡괭이 도구마다 가격 (`TOOL_COST_K` · `toolCostOf` · `toolsOf`, 계산 `G_최종/g1`, 1→10 도끼 615만 · 곡괭이 1,767만) · 반짝 미끼/비료 ×1.6 + 재료 줄임 (`G_최종/g2`) · 소파 1.65 · 카펫 1.6 · 회계 키 `npcMkG`(NPC 경매장 대금) · `jpJkG` · 관리자 `adminG/otherOutG` · 일일 관찰 지표 `econ_day.data.m` (`econMon`, 시험 `POST /api/admin/econ-day-now`) · 운영 사본 마이그레이션 시험 `G_최종/g3` (운영 캐릭터는 `plan/경제검증/data/prod_chars_full.json`, gitignore). 시험 `life-fix33-unit.mjs`
    - **📊 생활 경제 지표** (2026-11-27 사용자: 과잉 공급 · 수요 검토): `game-worker/src/econ.js` `lifeEcon` — 크론이 3시간마다(UTC 3의 배수 시 첫 5분 = 한국 0 · 3 · 6 …시) 모든 캐릭터(테스트 · zz 빼고) 보유(life.mat · res · ldb · 가방 등급별) · 누적 얻음(cnt.mt_*) · 만듦(cnt.cf_<제작법>, 받을 때 셈) · 먹음(fu_ · ld_) · 활동 · 실물(mk_items) · 지난 3시간 경매장 원장 · 열린 매물을 D1 `life_econ`(migration 0031, 없으면 스스로 만듦) 한 줄로, 90일. 관리자 화면 📊 경제 탭 = 두 줄 차이(3시간 · 12시간 · 하루 · 이틀): 얻음 · 씀(추정 = 얻음 − 보유 변화) · 쓰는 비율 · 신호(📦 과잉 · 🔥 부족 · 🛑 안 팔림). API `GET /api/admin/econ?n=` · 시험 `POST /api/admin/econ-now {skip}`(isDev). 시험 `life-econ-unit.mjs`
    - **REV 02 (2026-11-27 PDF restaurant_redesign_v2 · workshop_redesign_v2)**: 레스토랑 + 🪚 종합 공방이 같은 새 화면(`NU`, `.bs.rs`): 머리(이름 · 'Lv · 상세 정보' · 오른쪽 큰 골드) · 카드형 목록 `rsList`(이미지 타일 3열) · `rsDetail(b, r, st, verb)`(필요 재료 칸 · 수량 · 총 비용/시간 · 경제 정보 또는 가구 '품질 확률 보기' 접기 · 부족하면 버튼에 이유) · 현황 `rsStatus(V, cap, '조리'|'제작')`. 공방 탭 = 가공 · 가구 제작 (대기열 탭 없음). 세공소는 예전 화면
    - **🍽️ 레스토랑 개편** (2026-11-27 사용자 PDF): 탭 재료 손질 · 일반 요리 · 전설 요리 (대기열 탭 없음) + 모든 탭 아래 조리 현황 `rsStatus`(칸 아이콘 · 남은 시간 · 완성품 받기, 누르면 펼쳐서 순서 · 진행률 · 대기 취소). 손질 `rsPrep`(왼쪽 cfPrep 그리드 · 오른쪽 손질 결과), 일반 요리 `rsDetail`(메뉴판, 경제 정보는 접기), 전설 요리 `rsLegend`(물고기 + 작물 = ? 조합 칸 · 레시피 도감 13칸). CSS `rs-` · `.bs.rs`. 공방 · 세공소는 예전 화면(cfDetail · cfQueue) 그대로
    - 소급 v2 = Lv70 (v1 계정은 그때 기록한 횟수로 차이만). 도구 4~10단계는 `LIFE2.craft`가 켜질 때까지 잠금 표시. 생활 도구 스킨은 골드 판매 없음 → `LSK_SRC`(랜덤 · 업적) + 조각 교환
    - 생활 레벨: `assets/js/game-life.js` (규칙) + `game-life-data.js` (자동, `node scripts/life-data.mjs`로 CSV에서 만들고 검사 — 손으로 고치지 않기). 저장 `life.lx`, 끄기 `LIFE_ON`(game-rules.js)
    - 시험: `node game-worker/test/life-unit.mjs` (서버 없이) · `life-api.mjs` (테스트 DB **사본**에 `scripts/life-fixtures.mjs`로 zz 시험 캐릭터 6명 → 따로 띄운 `wrangler dev --port 8791 --persist-to <사본>`). 사용자 테스트 서버(8787)와 겹치지 않게
    - 전후 비교 `scripts/life-snap.mjs save|diff`, 소급 미리 보기 `scripts/life-retro-dryrun.mjs` (진짜 서버 분포는 사용자 승인 뒤 읽기 전용)
  - 배포는 임시 사본(origin/main 기준, 끝나고 지움)에서 함 — main 폴더에 다른 작업(레이드 도우미 주민 · 오우거 개편)이 커밋 안 된 채 있었기 때문. **main 폴더에서 게임 서버를 배포하기 전에 꼭 `git pull --rebase --autostash`** (안 하면 이 기록 장치가 빠진 코드로 덮어씀)
- 기획 자료: life 폴더의 `생활 대규모 업데이트/`(개발 지시서·이미지 지침·시뮬 보고서·밸런스 xlsx), `plan/생활개편-기존시스템-분석/`(사전 조사 보고서)

## 꼭 지킬 것
- **사이트 · 게임 서버를 올리기 전에 꼭: 지금 진짜 사이트 지문(kimchibok.pages.dev/game-version.txt)이 git 기록(CLAUDE.md 배포 메모 · git log)에 있는 버전인지 확인. 모르는 지문이면 다른 컴퓨터에서 push 안 하고 배포한 것 → 올리지 말고 사용자에게 먼저 알림** (2026-12-09 사고: 사무실이 push 없이 올린 a0cffad1을 집에서 git 코드로 덮어 어제 버전으로 돌아감 → 대시보드 롤백으로 7c27202d 복구)
- **클로드AI 대화 업그레이드(bot-talk.js 등 게임 서버만 바뀌는 대화 개선)는 묻지 말고 늘 바로 게임 서버에 배포** (2026-12-06 사용자: '항상 자동으로 올려')
- **업데이트 소식(game-updates.js)은 날짜마다 번호 하나** (2026-12-04 사용자): 같은 날 배포는 그날 번호 항목에 줄을 더함. 날짜가 바뀔 때만 새 번호
- **설명은 항상 쉬운 한국어로.** 영어로 설명하지 않기. 사용자가 해야 할 일은 "1. 어디를 → 2. 무엇을 누르기"처럼 구체적인 순서로 적기.
- 비밀 키(OneSignal REST 키, Cloudflare 토큰 등)는 **절대 채팅에 붙여 넣게 하지 않기**. 필요하면 사용자가 터미널의 숨김 입력(`gh secret set`, `npx wrangler secret put`)으로 직접 넣게 안내.
- 로그인, 인증 코드 입력은 사용자가 직접 함.
- **테스트 서버(화면 5173 · 게임 8787)는 확인할 때 Claude가 직접 켜도 됨** (2026-12-17 사용자: 켜지 말라는 건 크롬 앱 창 · exe였음). 켤 땐 `테스트 서버 켜기.bat`(크롬 앱 창을 엶) 말고 터미널 탭에서 `cd game-worker; npx --yes wrangler@4.45.0 dev --local --port 8787`, 확인은 미리보기 창(브라우저 패널)으로. 크롬 앱 창 · 치복 온라인.exe는 열지 말 것
- **화면을 고치면 "됐어요 · 올릴까요?" 전에 꼭 Claude가 먼저 화면으로 확인** (2026-12-12 사용자: 테스트 먼저 안 하면 구독 취소. 넘버 러시 PC 고침을 안 보고 올려 더 망가졌음): 정적 미리보기(.claude/launch.json kimchibok = serve.mjs 5173)로 game.html을 열고 그 상태를 만들어(#app 보이기 · body 클래스 · 내용 넣기) PC · 휴대폰 크기로 재고 찍어 볼 것. 게임 테스트 서버(8787)는 여전히 켜지 말 것
- ~~테스트 서버 화면(브라우저 미리보기)을 Claude가 열어서 확인하지 말 것~~ (위 규칙으로 바뀜) — 사용자가 직접 해 봄 (2026-11-23 사용자). 코드 검사(node 시험·문법 검사)까지만 하고 "확인해 주세요"로 넘김

## 사이트 개요
- 유튜버 **김치복**(림월드) 공식 홈페이지. 정적 사이트, GitHub Pages로 배포됨.
- 주소: **https://kimchibok.com** (2026-11-19 연결. 예전 https://kimchibok75-code.github.io 는 자동으로 새 주소로 넘어감)
  - 도메인은 후이즈(whois.co.kr)에서 삼. DNS는 후이즈 → 네임서버 고급설정 → A 레코드 4개(185.199.108~111.153) + CNAME `www` → kimchibok75-code.github.io
  - 깃허브 Pages 설정의 사용자 도메인 = kimchibok.com (`gh api repos/…/pages`의 `cname`). 배포가 Actions 방식이라 CNAME 파일은 없음
  - 주소를 바꿀 때 같이 바꿀 곳: `config/site.json`의 `siteUrl`, `worker/wrangler.toml`의 `SITE_URL`, `game-worker/src/index.js`의 `ORIGINS`, `windows-app/Launcher.cs`의 `URL`(다시 만들기), OneSignal 대시보드의 Site URL
  - `build.bat`은 한글 폴더라 cmd에서 안 돌 때가 있음 → PowerShell에서 csc.exe를 직접 실행
- 저장소: https://github.com/kimchibok75-code/kimchibok75-code.github.io
- 페이지: `index.html`(홈), `schedule.html`(방송 일정 달력), `mods.html`(모드 추천), `weekly.html`(주간 모드 순위), `community.html`(팬 카페·디스코드·카페 새 글), `game.html`(치복 온라인 — 아직 숨김)
- 새 페이지를 만들면 `.github/workflows/update.yml`의 `sed -i "s/__BUILD__/..."` 줄에 파일 이름을 꼭 추가
- 모든 페이지가 `assets/js/app.js` 하나를 씀. `body[data-page]` 값으로 페이지마다 불러올 데이터가 정해짐.
- 공통 부분(SVG 아이콘, 푸터, 알림 동의 창, 모바일 하단 탭바)은 `injectShell()`이 넣어 줌.
- 설정은 `config/site.json`에 있음: 채널, 치지직, 카페, 디스코드, 모드 시트, 창작마당, OneSignal.

## 자동 갱신
- `.github/workflows/update.yml` (GitHub Actions)이 주기적으로 `node scripts/update.mjs <작업>`을 돌림. `data/*.json`을 커밋한 뒤 Pages에 배포함.
  - 작업 종류: `live`, `youtube`, `cafe`, `workshop`, `mods`
  - 주의: GitHub의 예약 실행은 몇 시간씩 건너뛰기도 함. 그래서 생방송 감지는 아래 Worker가 맡음.
- **생방송 감지: Cloudflare Worker `kimchibok-live`** (`worker/` 폴더)
  - 주소: https://kimchibok-live.kimchibok.workers.dev/live
  - 매분 치지직 API를 확인함. 방송이 켜지는 순간 OneSignal `live` 태그 구독자에게 푸시를 보냄.
  - 상태는 KV `STATE`에 저장함.
  - 사이트는 `config.chzzk.liveApi`를 60초마다 읽음.
  - `liveApi`가 설정돼 있으면 update.mjs는 푸시를 보내지 않음(중복 방지).
  - 배포 방법: `worker` 폴더에서 `npx --yes wrangler@4 deploy`. 끝에 종료 코드 -1073740791이 떠도 배포는 성공한 것.
- 네이버 카페 새 글: 로그인 없이 쓰는 공개 API. 카페 id는 31260801.
- 유튜브 커뮤니티 글 (2026-11-18): `update.mjs youtube`의 `channelPosts`가 채널 `/posts` 페이지 안의 `ytInitialData`를 읽어 `youtube.json` 채널마다 `posts`에 넣음 (최근 12개). 날짜는 "3주 전"뿐이라 처음 본 때 대략 시각으로 바꿔 저장. 홈 영상 밑 `#posts` 섹션(`renderPosts`), 글이 있는 채널만 탭으로 보임
  - 공식 API가 아니라 유튜브가 페이지를 바꾸면 끊길 수 있음 (그럴 땐 예전 글을 그대로 둠)
- 모드 추천 데이터: **`data/mods.json` 자체가 원본** (2026-11-16 구글 시트 연동 끊음. 원본 시트는 찾지 말 것)
  - 추가·수정·삭제는 `add-mod.mjs`로 (아래). 소분류 옮기기 같은 건 mods.json의 `section`을 직접 고침
  - 자동 갱신(`update.mjs mods`)은 스팀 정보(썸네일·구독자·태그)만 새로 붙임
  - 목록 순서: 대분류 → 소분류(그 소분류에서 가장 작은 `order`) → `order`
  - **사이트에서 드래그로 순서 편집** (2026-11-16): 김치복 관리자 계정(치복 온라인과 같은 계정)만
    - 들어가는 곳: 모드 추천 맨 아래 오른쪽의 아주 희미한 "✏️ 추천 순서 편집" (누구에게나 보임, 사용자 요청). 관리자면 바로 편집, 아니면 로그인 창. `mods.html?edit`도 로그인 창
    - 화면: `assets/js/mod-edit.js` (SortableJS를 cdnjs에서 편집할 때만 불러옴, `forceFallback`). 모드 순서 + 같은 대분류 안의 다른 소분류로 옮기기 + 소분류 묶음 순서
    - 저장: 게임 서버 `POST /api/admin/mods-order {cat, groups: [[소분류, [id…]], …]}` → D1 `mod_order` 표 (대분류마다 그 값 그대로. 예전 형식 `[id…]`도 읽을 수 있음). **열쇠·깃허브 설정 필요 없음** (사용자가 어렵다고 해서 깃허브 커밋 방식은 버림)
    - 읽기: 누구나 `GET /api/mods-order` → `{cats: {대분류: [id…]}}`. 사이트(`app.js`의 `applyModOrder`)가 바로 적용 → 다른 사람에게도 바로 보임. 목록에 없는 모드(새로 추가한 것)는 그 대분류 맨 뒤
    - 매일 자동 갱신(`update.mjs mods`)이 같은 순서를 `data/mods.json`의 `order`에도 옮겨 적음
    - **삭제**: 편집 중 줄마다 ✕ → 흐려지고 "되살리기" → 저장할 때 확인 창 뒤 지움. 서버 저장 값은 `{g: [[소분류,[id…]]…], del: {id: 지운 시각}}`. 사이트는 바로 숨기고, 자동 갱신이 mods.json에서도 뺌. 지운 시각보다 나중에 add-mod로 다시 넣은 모드(`addedAt`이 더 큼)는 다시 보임
    - 드래그 중 떠다니는 칸은 `fallbackOnBody: true` (흐림 효과 상자 안에 붙이면 위치가 어긋났음)
    - add-mod로 새 모드를 넣으면 사이트에서는 그 대분류 맨 뒤에 보임 (김치복이 끌어서 옮기면 됨)
    - `GET /api/whoami` → `{nick, admin}` (게임 정산 없이 확인만)
    - 내 컴퓨터 시험: 위 "내 컴퓨터에서 서버까지 시험하기"처럼 wrangler dev → `mods.html?api=http://localhost:8787&edit`

## 읽을 거리 (블로그) — 2026-11-20
- 메뉴 '읽을 거리'(주간 모드 순위 오른쪽, 모바일 탭바에도). 목록 `read.html`(태그 칩으로 거르기, `?tag=`), 글 `post.html?id=글id`. 홈은 방송 일정과 영상 사이 `#reads`에 최신 3개 (`renderHomeReads`)
- 글쓰기 화면은 없음 → **사용자가 PDF·문서를 주면 Claude가 올림**: 불필요한 것(네이버 편집기 찌꺼기 "사진 삭제 / AI 활용 설정 / 사진 설명을 입력하세요" 등)은 지우고 **맞춤법만** 고침 (내용·말투는 그대로)
  1. 이미지: PDF에서 뽑아(`pymupdf`) webp로 `assets/img/posts/<글id>/1.webp…`
  2. 본문: `posts/<글id>.html` (조각 HTML: `p`, `h2`, 세력 꼬리표 `.fac`, 사진 3장 묶음 `.shots > figure > img + figcaption`, 인용 `q`)
  3. 목록: `data/posts.json`의 `posts`에 `{id, title, author, date, tags, cover, excerpt}` **맨 위에** 추가. 날짜 순으로 정렬되고, 날짜가 같으면 위에 있는 글이 먼저
  - 메카노이드 글처럼 항목마다 작은 아이콘이 있으면 `<h2 class="ico-h"><img …>이름 <span>(영문)</span></h2>`, 어원 `p.ety`, 인용 `blockquote`(+`cite`), 큰 사진 한 장은 `figure.one`
- **작성자는 글마다 다름** → 모르면 사용자에게 물어보기. 태그는 내용 보고 정함

## 모드 URL을 받으면 (사용자가 스팀 창작마당 링크만 줌)
묻지 말고 알아서 처리:
1. `node scripts/add-mod.mjs --info "<url>"` 실행 → 제목, 태그, 설명을 확인
2. 한국어 한 줄 설명을 직접 쓰고, 대분류와 소분류를 정함
   - 대분류: 김치복제작 / 필수 / 렉개선 / 그래픽 / 중세 / 모음집 / 맵파일 / 추천
3. `node scripts/add-mod.mjs "<url>" "<설명>" <대분류> "<소분류>"` 실행
4. 커밋 → `git pull -q --rebase --autostash` → `git push`. 배포 확인은 `gh run watch`
- 삭제: `node scripts/add-mod.mjs --remove "<url>"` → 들어 있는 **모든 대분류에서** 빠짐 (사용자 결정: 지우는 데는 이유가 있으니 모두 빼기)
  - 사용자가 콕 집어 "○○에서만 빼"라고 할 때만 뒤에 대분류를 붙임: `--remove "<url>" 필수`
- 같은 모드를 다른 대분류에도 넣으려면 대분류를 지정해서 한 번 더 추가 (대분류마다 항목 하나)
- 버전 표시는 1.6과 1.7만 남김 (`app.js`의 `VERSIONS`). 모음집·맵파일은 해당하는 버전 칸만 보임

## 새 컴퓨터(사무실 등)에서 시작할 때 — 2026-11-23 정리
사용자용 안내서: 루트의 **`사무실에서 이어서 하기.md`** (배포 때 지움). 사용자가 막히면 그 순서대로 도와주기
- **처음 옮기기 = 폴더 통째로** (사용자 결정, 아직 안 올린 작업까지 같이 감)
  1. 집에서 `가져갈 폴더 만들기.bat` (`scripts/pack-office.ps1`, robocopy) → 바탕화면 `김치복 홈페이지 (가져갈 것)` (node_modules · `.wrangler/tmp` · 로그 뺌. `.git`, `game-worker/.wrangler/state`(테스트 서버 로컬 D1), `.claude/launch.json`은 들어감)
  2. USB로 옮겨 사무실 바탕화면에 `김치복 홈페이지`로 이름 바꾸기
  3. `새 컴퓨터 세팅.bat` (`scripts/office-setup.ps1`): Git · Node.js · GitHub CLI · Python · Chrome 확인 → 없으면 winget으로 설치(사용자가 Y), 파이썬 부품 `pillow numpy pymupdf openpyxl`, git `safe.directory`(다른 컴퓨터에서 복사한 폴더라 "dubious ownership" 오류 막기) · `core.quotepath false`, `gh auth status`
  - git 이름·이메일은 저장소 `.git/config`에 있어서 따로 설정 안 해도 됨
- **로그인은 사용자가 직접** (처음 한 번)
  - GitHub: 첫 push 때 브라우저 로그인 창 / `gh auth login`
  - Cloudflare: 게임 서버 배포·`테스트 데이터 다시 복사.bat` 전에 `game-worker` 폴더에서 `npx --yes wrangler@4.45.0 login` → 브라우저에서 사용자가 허용. `worker/`도 같은 계정이라 한 번이면 됨. 비밀 키(`ONESIGNAL_REST_API_KEY` 등)는 이미 Cloudflare에 있어서 다시 안 넣음
  - 사무실 컴퓨터 사용자 이름이 다르면 Claude 메모리 폴더(`~/.claude/projects/...`)도 따로 생김 → **기억할 것은 모두 이 CLAUDE.md에** 적기
- 저장소를 새로 받아야 할 때(폴더가 없을 때): `git clone https://github.com/kimchibok75-code/kimchibok75-code.github.io.git "$HOME\Desktop\김치복 홈페이지"` → 그 뒤 `새 컴퓨터 세팅.bat`
- **집 ↔ 사무실 주고받기 (두 번째부터)**: 폴더를 다시 들고 다니지 않고 깃허브 브랜치 **`wip`** 로. update.yml은 main push에만 배포하므로 wip은 사이트·게임에 안 올라감
  - "작업 보관해 줘" → `git pull --rebase --autostash`(main 최신으로) → `git switch -C wip` → `git add -A` → 커밋 `작업 보관 (집|사무실, 날짜)` → `git push -f origin wip` (보관 뒤에는 그 컴퓨터를 wip 브랜치에 그대로 둬도 됨)
  - "보관한 작업 받아 줘" → `git fetch origin` → 내 쪽에 안 올린 변경이 있으면 먼저 사용자에게 물어보기(덮어쓰기 위험) → `git switch -C wip origin/wip`
  - 배포("올려")할 때: wip에서 main으로 합치기 → `git switch main` → `git pull --rebase` → `git merge --squash wip`(또는 `git merge wip`) → 커밋 → push. 끝나면 `git push origin --delete wip`, 로컬 wip도 지움
  - 두 컴퓨터에서 보관 없이 따로 고쳤으면 겹치는 파일을 사용자에게 알리고 같이 정하기

## 집 컴퓨터 Claude 메모리 (2026-11-23 옮김)
- 그림을 고친 뒤 `assets/img/game/` PNG 다시 뽑기는 하지 않음 (사용자가 직접 부탁할 때만)
- (다른 폴더 일) 림월드 창작마당 TOP 수집기 `카페 모드 추천/rimworld_top10.py`: 스크립트를 돌린 뒤 `<날짜>/원문설명.txt`를 읽고 `<날짜>/top20.txt`를 모드마다 **진짜 한국어 한 줄 요약**으로 다시 씀 (모드명 / 설명 / url 형식, 모드 이름은 영어 그대로, 림월드 용어는 '정착민'처럼 커뮤니티 말). 첫 문장 뽑기·기계 번역은 사용자가 "완전히 엉망"이라 함. 요약은 카페 추천 글에 들어감

## 테스트 서버 (이 컴퓨터 안에서만) — 2026-11-21
- **게임 업데이트 순서 (사용자 결정)**: 고친 것을 먼저 이 컴퓨터의 테스트 서버에서 확인 → 사용자가 직접 해 보고 "올려"라고 하면 그때 진짜 서버·사이트에 배포
- 켜기: 프로젝트 폴더의 **`테스트 서버 켜기.bat`** 더블클릭 → `scripts/test-server.ps1`이 화면 서버(5173)·게임 서버(wrangler dev --local, 8787)를 **창 없이(숨김)** 켜고(2026-11-23 사용자: 창이 거슬림), 크롬 앱 창(따로 프로필 `%LOCALAPPDATA%\ChibokTownTest`)으로 `game.html?api=http://localhost:8787`을 엶. 서버 글은 `%TEMP%\chibok-test-web.log` · `chibok-test-game.log`
  - 끄기 = **`테스트 서버 끄기.bat`** (`scripts/test-stop.ps1`: "테스트 - 화면/게임 서버" powershell + serve.mjs·wrangler node + workerd만 끔)
  - Claude가 켤 때는 터미널 탭(run_in_terminal)으로 (Claude 도구 안에서 켜면 도구가 끝날 때 같이 꺼짐). ps1은 UTF-8 BOM으로 저장 (PowerShell 5.1이 한글을 읽게)
- 2026-11-23: Node 26에서 wrangler 4.45의 `d1 execute --local --file`이 깨짐 → 복사 스크립트는 `game-worker/scripts/local-sql.mjs`(Node 내장 node:sqlite로 로컬 SQLite 파일에 직접)를 씀. 테스트 서버가 꺼져 있을 때
- 데이터: 이 컴퓨터의 로컬 D1. **`테스트 데이터 다시 복사.bat`**(`game-worker/scripts/copy-to-local.mjs`)이 진짜 서버에서 김치복·테스트 계정(계정·캐릭터·집·낚시·농사·기부) + 공동 건설·분수·모드 순서만 읽어 와서 로컬을 비우고 넣음 (진짜 서버는 읽기만). 테스트 서버가 꺼져 있어야 함
- 화면 표시: 진짜 서버가 아니면 game.html이 위 가운데 빨간 띠 '🧪 테스트 서버' + 탭 이름 앞 [테스트] (`#testBadge`)
- 생방송 알림·치지직은 테스트에서 안 됨. 로컬 D1에 새 migration도 적용할 것 (`d1 migrations apply kimchibok-game --local`)

## 작업 환경 메모 (Windows)
- **소수가 나올 수 있는 숫자는 꼭 반올림해서 보여 주기** (2026-11-27 사용자: 손질 카드에 '×4.1999999999' 나옴 — 0.1 × 42). 화면에 곱셈 결과를 그대로 넣지 말고 `fq`(소수 둘째 자리) · `nf`로. 작물 무게는 늘 `cropW(g)` (1000g부터 kg, 사용자: 14332933g은 에바)
- 얼굴 색 `FACES`는 두 곳에 있음: game-rules.js(서버가 이 목록으로 확인) + game.html 맨 위 `const FACES` (화면 고르기). 색을 더하면 **둘 다** 고칠 것 (2026-11-23 한쪽만 고쳐서 안 보였음). 헤어 색 `HAIR_COLORS`·옷 색은 game-rules.js 하나 (옷 색 `BODIES`도 game.html에 같은 복사본이 있음)
- git과 gh가 PATH에 없으면 먼저 실행:
  `$env:Path = "C:\Program Files\Git\cmd;C:\Program Files\GitHub CLI;" + $env:Path`
- 미리보기 서버: `node scripts/serve.mjs`
- `wrangler deploy`가 시작 줄(⛅️ wrangler …)만 찍고 아무것도 안 하고 끝나면: 예전에 켠 `wrangler dev`(node·workerd·esbuild)가 남아 있는 것. 그 프로세스들을 끄고 다시 배포 (`serve.mjs`는 끄지 않기)
- push하기 전에 항상 `git pull --rebase` 하기. 자동 갱신 봇이 data 파일을 자주 커밋함.
  - `data/mods.json`이 충돌하면: 이제 이 파일이 원본이라 봇 쪽으로 덮으면 내 수정이 사라짐. 봇 쪽(`--ours`, rebase 중엔 원격 쪽)을 받은 뒤 내 add-mod 명령을 다시 실행 → add → rebase 계속.
- PowerShell에서 `node -e`에 복잡한 정규식을 넣으면 깨짐. 이럴 땐 임시 .mjs 파일을 만들어 실행.

## 지금까지 한 일 (2026-11-14 기준, 모두 배포 완료)
- 생방송 "방송 중" 표시와 푸시를 Cloudflare Worker로 옮김 (매분 확인)
- 홈 화면
  - 프로필 박스는 없앰. 맨 위는 바로가기 카드 4칸×2줄(모바일 2칸)
    - 윗줄: 김치복·풀치복·음치복·치지직 / 아랫줄: 팬 카페·디스코드·모드 추천·주간 모드 순위
  - 바로가기 아래에 생방송 상황판을 둠. 방송 중이면 경과 시간, 꺼져 있으면 다음 방송까지 카운트다운이 나옴.
  - 그 아래에 오늘 포함 7일 방송 일정 타일
  - "림월드 모드" 섹션은 삭제함
- 방송 일정을 달력 형식의 별도 페이지(`schedule.html`)로 분리함
- 모드 추천(옛 이름 "모드 저장소")
  - 리스트형으로 바꿈
  - 필터: 대분류 버튼 + 소분류 칩
  - 버전 필터: 1.6 / 1.7
  - "🥬 김치복 제작" 분류가 맨 앞 (15개)
- 주간 모드 순위: 박스형 카드. PC는 한 줄에 4칸, 모바일은 2칸. 설명은 3줄까지 보임.
- 커뮤니티를 별도 페이지(`community.html`)로 분리함: 카페·디스코드 카드 + 카페 새 글 20개
- 모바일 스크롤 끊김 최적화: 휴대폰에서는 배경 흐림 효과(blur, backdrop-filter)와 움직이는 배경을 끔 (style.css 맨 아래)
- 사이트 전체 글자 크기를 키움 (작은 글씨 약 10%, 큰 제목 약 5%). 모드 추천 분류 버튼은 모바일에서 2칸
- 휴대폰(600px 이하)에서는 글자를 …으로 자르지 않고 줄바꿈해서 전부 보여 줌 (style.css 맨 아래)
- 주간 순위 한국어 요약은 문장 중간에서 끊지 않고 완성된 문장 단위로 자름 (`translate.mjs`의 `oneLine`, 번역 원문은 캐시에 `full`로 저장)
- 모바일 하단 탭바 메뉴 추가. 카페 이미지가 화면 밖으로 넘치던 문제 수정.
- 디스코드 설명: "채팅 위주 소통을 원하면 디스코드로"

## 웹 게임 「치복 온라인」 (진행 중)
- 기획서: `plan/웹게임-기획서.md` (v0.8)
  - **팬 마을 + 성장**: 레벨·경험치·골드, 능력치(힘·민첩·지력·운), 장비 5칸(무기·모자·갑옷·신발·장신구) + 등급·강화, 스킨(겉모습만), 사냥터 자동 사냥(4곳 + 보스)
  - 소통은 최소한: **마을 전체 채팅 하나**(2026-11-16 근처 채팅 없앰) + 이모트만. **귓속말·친구·선물·거래 없음** (친목 우려). 집은 언제나 모두 공개
  - 건물은 누르면 바로 이용, 이동은 좌표로 자유롭게(4단계부터), 이름표는 머리 위, PC 전체화면 버튼
  - 사용자가 거절한 방향: 나이 먹는 인생 게임(v0.1), 역할극(v0.2)
  - **결정 필요**: 기획서 4-4 "화면을 닫아도 사냥(최대 8시간, 효율 70%)"
- 목업: `plan/mockup.html` (가짜 데이터, 서버 없음). 비공개 링크: https://claude.ai/artifact/5zN1k7xe4ZoBKpHpk1rTuv
  - 고친 뒤 같은 링크로 다시 올리려면 Artifact 도구에 이 파일 경로로 publish (다른 대화에서는 `url`로 이 주소를 넘김)
- `plan/` 폴더는 배포할 때 지워서 사이트에 안 올라감 (update.yml의 `rm -rf plan`)
- 채팅 금칙어: `plan/chat-banwords.txt` (김치복님이 준 696개 → 가림 514 / 차단 153 / 문맥 29). 검사 방식은 기획서 8-1
  - "보지 마세요"처럼 평범한 말은 문맥 단어의 앞뒤 글자를 보고 통과시킴. 허용 단어 목록(ALLOW)은 `game-worker/src/filter.js`
  - 목록을 바꾸면 `game-worker/src/banwords.js`도 다시 만들어야 함

### 1단계 (계정과 저장) — 2026-11-15 배포, 테스트 통과
- 게임 화면: `game.html` (https://kimchibok75-code.github.io/game.html). **메뉴에 링크 안 걸음**, 검색 제외(noindex). 첫 공개는 3단계
  - 목업을 복사해서 만듦. 이제부터는 game.html이 진짜, 목업은 기획용
  - 1단계에서 되는 것: 가입(복구 코드) · 로그인(30일 유지) · 비밀번호 찾기 · 비밀번호/복구 코드 바꾸기 · 캐릭터 만들기 · 마을 걷기 · **위치·겉모습·소개 서버 저장** · 능력치 찍기(포인트가 있을 때)
  - (4단계에서 잠금 `LATER`는 비움. 방송국은 삭제)
  - 전광판: 방송 중이 아니면 "다음 방송까지 00:00:00" (`data/schedule.json`을 읽어 `nextLiveAt`로 계산, 홈페이지 일정과 같음)
  - 전광판은 실제 방송 상태(kimchibok-live의 `/live`)를 1분마다 읽음
- 공용 규칙: `assets/js/game-rules.js` — 숫자·계산식. 화면(game.html)과 서버가 **같은 파일**을 씀
- 서버: Cloudflare Worker **`kimchibok-game`** (`game-worker/` 폴더)
  - 주소: https://kimchibok-game.kimchibok.workers.dev (`/api/signup`, `/api/login`, `/api/recover`, `/api/me`, `/api/character`, `/api/move`, `/api/stats`, `/api/password`, `/api/recovery-code`, `/api/logout`)
  - DB: D1 **`kimchibok-game`** (id 40dd7d72-2e27-4412-91d1-1ba075296663). 표 정의는 `game-worker/migrations/`
  - 비밀번호는 PBKDF2(3만 번) 해시, 로그인 토큰도 해시로만 저장. 5번 틀리면 10분 잠금. 같은 곳에서 가입은 1시간 3개까지
  - 배포: `game-worker` 폴더에서 `npx --yes wrangler@4 deploy`
  - 표를 바꿀 때: `migrations/0002_….sql` 새로 만들고 `npx --yes wrangler@4 d1 migrations apply kimchibok-game --remote`
  - 테스트 계정은 닉네임 `zz`로 시작하게 만들고 끝나면 지움 (`d1 execute … --command "DELETE …"`)
- 관리자 임시 비밀번호 발급 화면은 아직 없음 (3단계 관리자 화면에서 만들 예정)

### 2단계 (성장) — 2026-11-15 배포, 테스트 통과
- 결정: 화면을 닫아도 **최대 8시간까지 계속 사냥, 효율 70%** (기획서 4-4)
- 열린 곳: 사냥터 4곳(자동 사냥), 카페(물약·쉬기), ~~무기점·방어구점~~(→ 아래 "뽑기 체계"에서 가챠센터로 바뀜), 대장간(강화), 스킨샵. 장비 끼기/빼기
- 매일 첫 접속 보너스(레벨 × 20 골드), 레벨 10마다 칭호. 최고 레벨은 55 (`LV_CAP`)
- 사냥 계산: `game-worker/src/hunt.js`. 흐른 시간만큼 몬스터를 한 마리씩 잡는 걸 서버가 흉내 냄. 화면 전투는 보여 주기용
  - 마지막 정산 뒤 90초까지는 100%, 그 뒤는 70%(최대 8시간). 한 마리 잡다 만 시간은 `debt`로 넘겨서 자주 불러도 안 빨라짐
  - 보스는 이길 수 있을 때만 싸움. 가방 40칸이 차면 주운 장비는 자동 판매. 쓰러지면 그 사냥에서 번 골드 10% 잃고 마을로
- 서버 저장 방식: `play()`가 캐릭터를 읽고 → 사냥 정산 → 바꾸고 → `ver` 번호가 그대로일 때만 저장 (동시 요청 막기)
  - 기능 목록은 `index.js`의 `GAME` (`/api/hunt/start|sync|leave`, `/api/pots`, `/api/rest`, `/api/pot-at`, `/api/shop/buy`, `/api/sell`, `/api/equip`, `/api/unequip`, `/api/enhance`, `/api/reset-stats`, `/api/skin`, `/api/stats`)
- 밸런스: 경험치 공식을 `50 × 레벨²`로 바꿈 (→ 2026-11-19 `100 × 레벨²`, 2배. 2026-11-20 15레벨부터 1레벨마다 +1% 더 (`expCurve`: 20 ×1.05 · 30 ×1.15 · 40 ×1.25 · 50 ×1.35 · 55부터 ×1.4), 1→55 검사 13.3→15.6h · 궁수·마법사 14.4→16.9h. 레이드 경험치는 `needExp × .15`로 양 그대로), 사냥 중 체력 회복 2%/초 추가. 55레벨까지 힘 위주 약 19시간 (시험 계산)
  - 밸런스 시험 계산을 다시 하려면: 새 캐릭터로 `startHunt` → 30초마다 `settle`을 부르는 짧은 node 스크립트를 만들어 돌림
  - 지력 위주는 체력이 낮아 자주 쓰러짐 → 3단계 이후 밸런스 볼 때 확인

### 2단계 추가 (2026-11-15)
- 능력치: 마력(지력, 지팡이는 마력으로 공격), 물리 방어(힘), 마법 방어(지력), 이동 속도(민첩). 🔮 몬스터는 마법 공격. 운 → 골드 +1%, 강화 성공 +0.05%p
- 능력치 초기화는 대장간이 아니라 캐릭터창 → 능력치 버튼
- 강화는 한 번에 1단계 + 망치질 애니메이션 (`doEnhance`)
- 낚시터(강가 선착장): 순위 3종, 물고기 23종·5등급·길이, 바로 판매, 10초에 한 번. 서버: `/api/fish/rank`, D1 표 `fishing`. (미니게임은 2026-11-16에 없앰 → 아래 "낚시 다시 만들기")
- 카페 알바: 1분 뒤 골드 (`/api/job/start|finish|quit`)
- 캐릭터 눈 위치를 조금 아래로 (`drawChar`의 `ey`)
- 밸런스(시험 계산, 55레벨까지): 힘 약 19시간, 지력 약 16시간, 민첩 약 27시간 (민첩은 자주 쓰러짐 → 나중에 확인)

### 그림·편의 기능 (2026-11-15)
- 그림 방식: **안쪽 선 없이 색 면 + 바깥 테두리만 두꺼운 검은 선**. `inkDraw(ctx, parts)`가 (1) 모든 조각을 검게 두껍게 그려 실루엣 → (2) 색 면을 선 없이 칠함. 조각은 `{ path, c, flat, after }` (`flat`이면 테두리 없음)
- 장비가 마을에서도 보임: 무기(손잡이를 손이 쥠, `weaponParts`), 모자(머리 스킨이 없을 때, `helmParts`), 갑옷·신발·반지. 색은 단계별 `METAL/ARMOR/SHOE`
- 가게·가방의 장비 아이콘도 같은 그림 (`itemImg`, `gIcon`)
- 눈 모양 스킨 `EYE_SKINS` (game-rules.js). 가진 것은 `hats`에 `eye:star`처럼 저장. 서버 `/api/skin`·`saveLook`가 확인. 이모트 눈은 `emoEyes`로 잠깐만
- 🏘️ 마을 바로가기(설정 밑, `PLACES` → 바로 이동), 🚶 자유 행동(`roamTick`, 켜 두면 알아서 돌아다니고 근처 사람에게 인사, 바닥을 누르면 15초 쉼)
- 알바 중이면 머리 위 말풍선 계속. 확대 상태는 PC·휴대폰 따로 저장 (`cbt-zoom-pc`, `cbt-zoom-m`)
- 사냥터 입구는 **포탈**(`PORTAL`). 포탈을 눌러야만 사냥터 고르기. 분수는 타원 범위로 먼저 판정
- 사냥 현황판: 한 마리 잡을 때마다 숫자 갱신(`HT.loc`, 30초 정산 때 서버 값으로 맞춤), ▾ 접기 버튼
- 화면에서 체력 0 → 바로 마을 (`/api/hunt/leave {died:true}`, 손해는 서버가 똑같이 10%)
- 휴대폰: 아래 창의 캐릭터 그림 없앰, 채팅 입력줄이 좁은 화면에서 넘치던 것 고침 (`.chat`에 `grid-template-columns: minmax(0,1fr)`)

### 전투 손맛 · 활 · 이동 (2026-11-15)
- 무기: 검(힘, 근접. 단검·망치는 뽑기 개편 때 없앰) / 지팡이(지력, 원거리 마법) / **활(민첩, 원거리, 화살 없음)**. `WTYPES`의 `st`(능력치), `far`(원거리), `k`(능력치 1당 공격력)
- 밸런스 숫자는 `game-rules.js` 맨 위(`MELEE_K` 등). 서버 `hunt.js`는 원거리면 몬스터가 다가오는 `FAR.lead`초 동안 먼저 때림
- 밸런스 시험: 빌드 5개 × 6번 돌려 55레벨까지 16~17.5시간으로 맞춤 (기획서 3-4)
- 화면 효과(game.html): 맞는 순간 멈칫(`HT.freeze`), 화면 흔들림(`HT.shake`), 넉백·납작해짐, 불꽃(`fxBurst`), 고리, 번쩍 별, 베기 자국, 마법 구슬·화살(`HT.shots`), 숫자 튀어 오르기, 맞으면 화면 가장자리 빨갛게. 캐릭터는 가는 방향을 봄(`dir`)
- 이동: PC는 화살표/WASD, 휴대폰은 화면을 끌면 그 방향으로 계속 걸음 (`STEER`, `steerTick`). 몇 칸마다 한 번만 서버에 알림
- 창을 연 터치가 창 안 버튼까지 누르던 문제: 창이 열린 뒤 0.4초는 누름 무시 (`modalAt`)
- 모든 창 오른쪽 위에 큰 ✕ 버튼(`XBTN`, `openModal`이 자동으로 넣음). 밑의 '닫기·취소' 글자 버튼(`.close`)은 숨김
- 대장간 강화 성공 시 장비 수치·내 전투 수치 전후 비교 (`enhStats`, `charStats`, `diffList`)
- 휴대폰 키보드가 뜰 때 화면 번쩍임: `resize()`가 크기가 바뀔 때만 캔버스를 다시 만들고 바로 그림 + viewport `interactive-widget=resizes-visual`
- 화면 확인 팁: 브라우저 창이 숨겨져 있으면 1초에 1번만 그려짐 → 임시로 `window.__dbg.step()` 같은 걸 넣어 직접 돌려 보고, 끝나면 꼭 지우기

### 벤치 · 헤어 (2026-11-15)
- 벤치: 누르면 앞 칸까지 걸어가서 앉음(`sitDown`, `standUp`, `benchFront`). 걷기·화살표·바로가기·사냥 가면 일어남. 기능은 앉기만
  - 실시간: `{t:'sit', b}` (b = 벤치 번호, -1 = 일어남). 서버(town.js)는 누가 앉아 있으면 거절, `go`·`hunt`가 오면 자동으로 일어난 것으로 침
  - 벤치는 1칸(막힌 칸)이지만 그림·누르는 범위는 양옆으로 10px씩 넓음
- 헤어: `HAIRS`(민머리 + 6종: 짧은·옆머리 대머리·바가지·삐죽·긴·묶은), `HAIR_COLORS` 8색 (game-rules.js). 무료, 캐릭터 만들기와 캐릭터창 → 스킨에서 고름
  - **2026-11-18 사용자 그림 8종 추가** (`h1`~`h8`, 예전 6종도 그대로 고를 수 있음 — 사용자 요청): 템플릿 `char/hair-front_guide_머리N.png`(흰색) → town-art.py 11번 → `hair-N.webp` + meta `hair` → game.html `HAIR_POS`, `hairTint`(흰 그림에 머리 색을 곱함, 색마다 캐시)
  - DB `characters.hair`, `hair_c` (`migrations/0006_hair.sql`). 그림은 `hairParts` (뒷머리는 얼굴 뒤, 앞머리는 얼굴 위)

### 3단계 (같이 놀기) — 2026-11-15 배포, 테스트 통과
- 실시간 방: Durable Object **`Town`** (`game-worker/src/town.js`). 채널 `town-1`~`town-3`, 채널마다 50명. 꽉 차면 다음 채널로
  - 주소: `wss://kimchibok-game.kimchibok.workers.dev/ws?ch=1`. 접속 뒤 첫 메시지 `{t:'auth', token}`으로 로그인 확인 (토큰을 주소에 안 넣음)
  - 위치는 **걷기 시작할 때 한 번만** `{t:'go', x, y, tx, ty}` 보냄. 길은 각 화면이 같은 `findPath`로 계산 → 메시지가 아주 적음 (무료 한도 아끼기)
  - 그 밖: `say`(채팅), `emo`(이모트), `look`(겉모습 바뀜 → 서버가 D1에서 다시 읽음), `hunt`(사냥 중이면 마을에서 안 보임)
  - 같은 계정이 또 들어오면: **같은 기기**(브라우저마다 `localStorage cbt-dev` 번호)는 바로 바꿔 줌, **다른 기기**는 `{t:'busy', kind}` + 4009로 거절 → 화면에 "PC에서 이미 접속 중이에요 … 여기서 이어서 할까요?" 창(`showAway`) → 누르면 `take:true`로 다시 접속 → 예전 기기는 4002(`dup`)로 끊기고 "다른 기기에서 이어서 하고 있어요" 잠금 화면
    - 다른 채널에 있어도 찾음: 각 채널 `/has?id=`로 물어보고(`elsewhere`), `toRooms`의 `act:'dup'`으로 끊음
    - 잠금 화면(`S.away`)일 때는 게임을 멈추고 위치 저장·사냥 정산을 안 보냄 (이어받은 기기 기록을 덮어쓰지 않게)
  - 내보내기 4003
- 채팅 규칙(기획서 8-1)은 전부 서버에서: `chat.js`(글자 수·반복 글자·링크·개인정보·금칙어) + `town.js`(1초 1번, 10초 5번 → 30초 쉼, 같은 말 3번, 새 계정 5분 채팅 불가, 경고 3/6/9번 → 10분/1시간/24시간)
  - 채팅은 같은 채널 모두에게 (근처 채팅 없음). PC는 아무것도 안 할 때 Enter → 채팅 칸, 채팅 칸에서 Enter → 보내고 계속 채팅(2026-11-20, 예전엔 끝), 빈 칸에서 Enter도 채팅 끝(2026-11-19: 바깥 Enter 처리가 다시 켜던 것 막음), Esc → 끝 (`PC_KEYS`). 채팅 기록 D1 `chat_log` 30일 보관
- 차단 `/api/block`(D1 `blocks`), 신고 `/api/report`(최근 채팅 20줄 첨부, D1 `reports`). 서로 다른 3명 넘게 신고 → 처리 전까지 채팅 불가
- **관리자 화면**: 설정 → 🛡️ 관리자 화면 (`users.is_admin = 1`인 계정만). 신고함 · 채팅 기록 검색 · 사람 찾기(임시 비밀번호 발급, 채팅 금지, 내보내기, 영구 차단) · 공지
  - 채팅 명령어: `/공지 내용`, `/조용 닉네임 10분`, `/내보내기 닉네임`
  - 현재 관리자: **김치복** 계정(id 13). 닉네임은 정확히 '김치복'만 가입 가능(`OWNER_NICK`), 비슷한 이름은 막힘
  - **🧪 치트 탭** (2026-11-16): 관리자 화면 → 치트. 내 캐릭터만 바뀜, `activity`에 `admin-cheat`로 기록. 서버 `/api/admin/cheat {k, n}` (`index.js`의 `cheat`)
    - k: `god`(켜고 끄기: `life.god` → `derive`가 공격력 10배, `biteDmg`가 0) · `gold` · `exp` · `lv`(능력치 다시 계산) · `wood` · `stone` · `fishCoin` · `farmCoin` · `pots` · `titles` · `skins` · `gear`(6칸 최고 단계·등급 + 강화 최대) · `farm` · `work` · `cool`
  - 사냥 현황판 '👑 보스까지' 오른쪽 '⚡ 바로 소환' (2026-11-22, 테스트 계정만 보임 `#hbBossNow`): 치트 k `boss` = 서버 `c.hunt.boss = c.hunt.t` → 화면 `bossAppear` + 정산
  - 레이드 창 '🚪 나가기' 왼쪽 '⚡ 바로 시작' (2026-11-22, 테스트 계정 + 모집 중에만 `#raidNow`): 서버 `/api/admin/raid-now` → raid.js `/now`가 시작 시각을 3초 뒤로 앞당김(`r.orig` = 원래 시작, 정각 레이드면 `open()`이 모집 끝으로 봄) → 알림의 `start`로 모두의 화면이 `raidStart`로 맞춤
  - raid.js `wake`: 서버가 꺼졌다 켜지거나 wrangler dev가 다시 불러오면 1초 타이머(알람)가 사라져 레이드가 0%에서 안 끝났음 → 요청·웹소켓이 올 때 알람이 없거나 3초 넘게 지났으면 다시 걺
  - 치트 '⬆️ +1업' · '⏫ +10업' (2026-11-22, k `lvup`: 지금 레벨에서 n만큼)
  - 관리자 지정: `game-worker` 폴더에서 `npx --yes wrangler@4 d1 execute kimchibok-game --remote --command "UPDATE users SET is_admin = 1 WHERE nick = '닉네임'"`
- 표 추가: `migrations/0005_social.sql` (users.mute_until, chat_log, warnings, blocks, reports)
- 시험 방법: node 스크립트로 두 번째 사람을 만들어 `new WebSocket(url, { headers: { origin } })`로 접속 (node 22 이상)

### 뽑기(가챠) 체계 — 2026-11-15 배포, 테스트 통과
- 상점(무기점·방어구점) 없앰 → **가챠센터** 건물 하나 (`BUILDINGS`의 `gacha`, 예전 두 건물 자리). 무기 뽑기 / 방어구 뽑기, 1회·10회(10% 할인), 골드만
- 장비 칸 6개: **검·활·지팡이(모두 동시에 낌)** + 모자·갑옷·신발. 장신구·추가 옵션·요구 레벨·가방 없음
- **클래스** `c.cls` (sword 검사 / bow 궁수 / staff 마법사): 캐릭터창 위 버튼(`#clsBar`, `renderCls`)으로 언제든 무료. 공격은 그 클래스의 무기로 (`derive`)
- 장비 한 개 = `{ id, slot, st(단계 1~6), g(등급) }`. 수치는 저장 안 하고 `itemStats(it, 칸강화)`로 계산 → 밸런스는 `W_ATK·A_DEF·A_HP·GRADES`만 바꾸면 됨
  - 등급 7개 `GRADES` (poor 빈약 ~ myth 신화). **한 단계 위 빈약 > 아래 단계 신화** (단계 사이 배율 1.9배 이상으로 유지할 것)
  - 이름 `ITEM_NAMES`, 그림은 game.html `swordParts/bowParts/staffParts/helmParts/armorParts` + 아이콘 `itemImg` (단계마다 모양 다름, 등급은 보석 색), 목록 아이콘 `gIcon` (테두리 = 등급 색, 숫자 = 단계)
- 뽑기 레벨: 상자별 뽑은 수 `c.gacha = {w, a}` → `gachaInfo`. 단계 확률 `GACHA_ODDS`, 가격 `GACHA_COST`, 필요 횟수 `GACHA_NEED`
- 서버 `/api/gacha/pull`: 지금 낀 것보다 좋은 장비는 칸마다 가장 좋은 것 하나만 `c.bag`(= 고를 장비 목록)에 남기고 나머지는 분해(`dismantle`) → 화면이 비교 창(`showPicks`)을 띄움 → `/api/gacha/pick {id, take}`
- 강화는 **칸**에: `c.enh = {sword: 3, …}`, `/api/enhance {slot}`, 1단계마다 +6% (`ENH_STEP`), 비용 `ENH_COST`
- 능력치 프리셋 5개: `c.presets = [{n, s:[힘,민첩,지력,운]}]`, `c.preset`. 지금 프리셋 값은 `c.str…`에 있고 바꿀 때만 저장 (`/api/preset/use`, `/api/preset/name`). 남은 포인트 = `totalPoints(lv) - spentPoints`
- 사냥에서는 장비가 안 떨어짐 (`HUNT.goldMul` 1.15로 골드 보충)
- DB: `migrations/0007_gacha.sql` (cls, enh, presets, preset, gacha). 예전 형식(`equip.weapon`이 있음) 계정은 `toChar`의 `oldGear`가 처음 읽을 때 바꿔 줌: 산 값 50% 골드 + 1단계 무기 3개, 예전 강화는 같은 칸으로
- 밸런스 시험(뽑기 70%·강화 30%로 골드를 쓰는 봇): 55레벨까지 검사 16.1h · 궁수 15.7h · 마법사 15.7h. 원거리 `FAR_LEAD .6, FAR_WALK .8`로 조정
  - 다시 돌리려면: 새 캐릭터로 `startHunt` → 30초마다 `settle` + 물약 채우기 + `rollGacha`로 뽑고 좋은 것 끼기 + 칸 강화 (스크립트는 임시 폴더에 만들어 씀)
- 화면 확인할 때: 미리보기 창이 숨겨져 있으면 스크린샷이 늦게 바뀌니 `read_page`·JS로 확인

### 4단계 (생활 놀거리) — 2026-11-16 배포, 테스트 통과
- 기획서 4-7에 정리. 방송국은 삭제
- **지도**: `assets/js/game-map.js` (80×60칸, 화면과 서버가 같은 파일). 정해진 규칙(노이즈)으로 만들어서 서버도 집 자리·나무·바위를 똑같이 확인함
  - 맨 위의 `T, MW, MH`는 game-rules.js와 꼭 같게 (두 번 불러오지 않으려고 따로 적음)
  - `BUILDINGS`(마을회관 hall, 낚시점 fishshop, 벌목소 lumber, 채석장 quarry, 텃밭 창고 farmshed 등), `NODES`(나무·바위), `PLOTS`(텃밭 9칸), `canHouse`(중심가 `inCore` 밖, 안 겹치게), `ROOM_*`(집 안 11×8칸, 문 (5,7))
- **자유 이동**: 길 찾기는 칸 A*로 한 뒤 직선으로 펴서 걸음(`walkTo(ch, px, py)` 픽셀, `walkToTile` 칸). 몸 반지름 7px로 부딪힘 확인(`freeAt`, `clear`). 화살표/끌기는 0.5초마다 예상 목적지만 보냄
- **DB**: `migrations/0008_life.sql` — `characters.life`(JSON 한 칸: 코인·목재·석재·텃밭·칭호·버프·알바·채집 쿨), `houses` 표(user_id, x, y, roof). 모든 칭호를 `new`로 초기화함
- **서버 기능**: `/api/title`, `/api/fish/shop`, `/api/farm/plant|plantall|water|harvest|can|plot|unlock`, `/api/gather`, `/api/work/hire|collect`, `/api/wish`, `/api/house/build|roof`, `GET /api/houses`. 칭호는 `checkTitles`가 확인해서 응답의 `newTitles`로 알려 줌
- **실시간**: `{t:'room', r}` (r = 집 주인 id, 0 = 마을). 같은 방 사람끼리만 보이고 대화도 같은 방끼리. `{t:'house'}` → 다들 집 목록 다시 읽음
- 숫자: game-rules.js의 `FISH_SHOP, CANS, FARM, CROPS, GATHER, WORK, HOUSE, WISH, WISH_TABLE, BUFFS, OPTS, TITLES`
- 그림: 몬스터 `MON_ART`(보스는 `MON_BASE` + 왕관), 집 `houseParts`, 건물 `BLD`. 그림은 `sprite()`로 한 번 그려 두고 `blit`
- 사냥: 근접은 `want`(확실히 닿는 거리)까지 다가간 뒤 `ok`를 벗어나야 다시 쫓음. 활·지팡이는 덤비는 몬스터가 1.6칸 안이면 2.8칸까지 물러나며 쏨, 구석이면 3초 그 자리에서 싸움 (`updateHunt`)
- **내 컴퓨터에서 서버까지 시험하기** (실제 DB를 안 건드림)
  1. `game-worker` 폴더에서 `npx --yes wrangler@4 d1 migrations apply kimchibok-game --local`
  2. 같은 폴더에서 `npx --yes wrangler@4 dev --local --port 8787` (백그라운드로)
  3. 미리보기에서 `http://localhost:5173/game.html?api=http://localhost:8787` (`?api=`는 localhost에서만 먹힘)

### 할 이유 · 아이콘 · 밸런스 · 보안 — 2026-11-16 배포, 테스트 통과
- 기획서 **4-8**에 정리. 숫자는 game-rules.js 맨 아래 (`DAILY_POOL, dailyGold, weekBox, EVENTS, LIVE_FX, liveGift, VILLAGE, giveScore, worldFx`)
- **마을 소식판** (`openNews`, 오른쪽 📋 버튼): 2026-11-19부터 **오늘 의뢰만**. 공동 건설 · 마을 소식은 🏛️ **마을회관 탭**으로 옮김 (`hallSheet` 탭 village/news, `openHall(tab)`, 기부 `villageAct`). 상단 `#evChip`을 누르면 마을회관 → 마을 소식
  - 매일 의뢰는 `life.daily`(그날 시작할 때의 `cnt` 값을 base로 저장) · `life.stamp`. 서버 `play()`가 매번 `checkDaily` → 응답 `daily`
  - 마을 사건은 시간으로 정해짐 (`eventAt`, 저장 없음). 방송 보너스·공동 건설 효과는 서버가 `c.gfx = worldFx(...)`로 넣고 `statFx`가 더함
  - 서버: `GET /api/news`(20초 기억), `/api/village/give`, `/api/live/checkin`, 관리자 `/api/admin/live {min}`. 표는 `migrations/0010_village.sql` (village, village_give, chronicle)
  - 방송 상태: wrangler.toml의 `[[services]] LIVE` → kimchibok-live Worker를 직접 부름
- **아이콘**: `assets/js/game-icons.js` — 이모지 대신 직접 그린 SVG (테두리 + 색 면). 화면 글자는 `iconize()`가 자동으로 바꾸고, 캔버스는 `fillTextIco`
  - 새 이모지를 쓰면 `ICONS`에 그림을 그리고 `EMOJI` 표에 이어 줘야 함 (안 하면 이모지 그대로 보임)
- **밸런스**(사냥 봇 시험): 55레벨까지 약 13~15시간, 시간당 골드 ≈ 1,500 × 레벨 + 8,000. 의뢰 = 사냥 4분, 도장 상자 = 1시간, 방송 출석 = 8분어치
- **보안·부하**
  - 웹소켓: 1초 6개(최대 12개)를 넘으면 4008로 끊음, 인증 안 한 연결 10초 뒤 정리, 하루 채팅 1,500줄
  - 로그인: 같은 IP에서 계속 틀리면 잠금 (`login_fails` 표, `migrations/0009_security.sql`)
  - 낚시: 서버가 바늘 위치를 시간으로 계산해서 판정 (화면이 보낸 결과를 믿지 않음). 하루 400마리 넘으면 값·코인 절반
  - `own()`(Object.hasOwn)으로 `__proto__` 같은 이름 막음, 링크 허용은 주소 앞부분이 정확히 같을 때만
  - 위치 저장 45초, 사냥 정산 60초, 방송 확인 3분, 집 목록은 서버가 바뀐 집만 알려 줌

### 시간 · 텃밭 · 스킬 — 2026-11-16 배포
- ~~시간(낮·밤)·가로등·헤드램프~~ → 2026-11-16 모두 삭제함 (`DAY_MS` 등 없음)
- **텃밭**: 귀퉁이가 둥근 밭 하나 + 두둑마다 작물 2줄×3포기 (`drawPlots`, `cropPlant`)
  - 두둑을 직접 누르면 심기·물 주기·수확 (`plotAt`, `farmTap`)
- **나무 3종 추가**: 자작나무·벚나무·단풍나무 (`birchP, cherryP, mapleP`). 지도에서는 둥근 나무 일부를 좌표로 바꿈 (난수 순서는 그대로)
- **스킨샵**: 정사각형 미리보기 칸 (`skinShop`). 가진 것은 누르면 쓰기/벗기, 없는 것은 구매 확인 창
- **스킬**: 직업마다 6종, 모두 18종 (game-rules.js `SKILLS`)
  - 사냥터에서 쿨타임이 차면 자동으로 씀. 마나는 없음
  - 저장: `life.sk = { 스킬id: 모은 장 수 }`. 장 수 → 레벨은 `SK_NEED` (최대 10)
  - 세기: `skPow` (피해 +10%/레벨 등). 스킬 정의의 횟수 칸은 `x` (`n`은 이름이라 겹치면 안 됨)
  - 뽑기: 가챠센터 → 스킬 뽑기 (직업 상자 고르기). 서버 `/api/skill/pull {cls, n}`, 값은 `SKILL_GACHA.cost(레벨)`. 최고 레벨이 또 나오면 30% 골드 반환
  - 서버 계산: `hunt.js`의 `fight`가 쿨타임(`st.cd` → `hunt.cd`에 저장)·막기·버프를 똑같이 계산
  - 화면 쪽: `castSkill`, 현황판 아이콘 `renderHbSk`, 캐릭터창 → 스킬 탭(`renderSkills`)
  - 밸런스(봇 시험, 골드 30%를 스킬에): 55레벨까지 약 11~12시간 (스킬 없이 14~16시간)
- 버튼 응답(`took`)으로 위치를 바꾸지 않음 (`applyMe(m, keep)`). 서버 저장 위치는 45초마다라서, 예전에는 수확하면 옛 자리로 순간이동했음
- **자동 낚시**:
  - 자동용 미끼 `life.fish.pack`은 골드로 묶음 구매 (`AUTO_FISH.packs`, `/api/fish/pack`)
  - `/api/fish/auto`가 한 번에 던지기와 당기기를 함. 낚을 확률은 손 낚시보다 10%p 낮음, 쿨타임 10초
  - 체크박스 "미끼 다 쓸 때까지 계속" (`F.all`, localStorage `cbt-afall`). 위쪽 `#fishChip`을 누르면 낚시터 창
- **알바·자동 낚시 중에는 그 자리에서만** (`BUSY()`, `busyPace`, `busyToast`)
  - 알바 중에는 카페 문 앞을 서성이고, 자동 낚시 중에는 강가에 있음
  - 다른 곳 누르기·화살표·바로가기 순간이동이 막힘
  - 서버도 알바 중에는 채집을 막음
- 낚시터 표지판 `FSIGN` (점선 고리는 삭제). **낚시는 어느 물가에서나**: 물을 누르면 가장 가까운 물가 칸(`shoreNear`)으로 걸어가서 낚시 창. 낚시하는 자리는 `FSPOT` (자동 낚시 중에는 그 자리에만 있음)
- 가챠 결과 카드: 휴대폰에서는 이름을 빼고, 옵션은 개수만 표시. 카드를 누르면 자세히 보임
  - "⚡ 자동으로 고르기" (`autoPick`): 더 센 것은 끼고 나머지는 분해
- 텃밭 창: 작물 정보를 꼬리표로 표시 (`cropTags`), 소제목 위 여백(`.sheet h3.sub`)
### 치지직 연동 · 바닥 · 뽑기 값 — 2026-11-16 배포
- **치지직 채팅 → 마을**: Durable Object `Chzzk` (`game-worker/src/chzzk.js`, wrangler.toml의 `CHZZK` 바인딩·마이그레이션 v2·`CHZZK_CHANNEL`, 크론 5분)
  - 방송 중이면 치지직 채팅 서버에 읽기 전용으로 접속 (`live-status`의 `chatChannelId` → access-token → `wss://kr-ss{n}.chat.naver.com/chat`)
  - 받은 채팅은 1초씩 모아 각 채널 Town의 `/chzzk`로 보냄
  - Town은 **닉네임이 게임과 완전히 같고 광장 근처(분수에서 9칸, `nearPlaza`)** 인 사람 말만 보여 줌. 사냥 중·집 안·채팅 금지면 안 보임. 금칙어 검사는 같음. 채팅창에 초록 `치지직` 꼬리표
  - 공식 문서가 없는 방식(웹 채팅과 같은 주소)이라 치지직이 바꾸면 끊길 수 있음 (게임은 그대로 돌아감)
  - 닉네임만 보므로, 치지직에서 같은 닉네임을 쓰는 다른 사람의 말도 그 게임 캐릭터의 말로 보임
- **광장 생방송 화면**: 광장 북쪽 대형 전광판 (아래 참고). 시험: localhost에서 주소에 `&live=1`
- **바닥**: 칸(1×1)은 그대로이고 그림만 둥글게. `game-map.js`의 `soft(종류, x, y)` > .5 인 곳에 그 바닥을 그림 (`paintGround`, 4px 단위로 계산해서 늘림)
  - 광장은 원 (`PLAZA_C`, `PLAZA_R`). 나무·돌 자리와 자원 번호가 안 바뀌게, 지도를 만들 때는 예전 모양으로 자원을 먼저 놓고 마지막(6번)에 둥글게 바꿈
  - 집 자리: 그림으로 보이는 길(`soft(PATH)`)이나 물가가 조금이라도 걸치면 거절 (`canHouse`)
- 나무 종류는 **모양만** 다름 (색은 같은 초록). 카메라는 지수 보간 + 화면 픽셀 맞춤(`pxR`)으로 덜 떨림
- **스킬 뽑기**: 직업 상관없이 18종에서 나옴. 뽑기 레벨은 `skGachaInfo(life.skg)`. 1회 값 1,500 → 25,000, 전설 확률 10% → 30% (`SKILL_GACHA`)
  - 장비 뽑기는 원래부터 레벨별 값 (`GACHA_COST`)
- 스킨샵·스킨 탭 미리보기는 늘 민머리 + 기본 눈 (그 스킨만 보이게)
- 텃밭 두둑 9칸을 밭 가운데로 옮김 (`PLOTS`)
- 광장 가운데 = 분수 그림 가운데 (`PLAZA_C = {40, 31.3}`)
- 바닥 그림 v2: `soft` 값을 4px 격자로 재서 **마칭 스퀘어로 경계선을 벡터(Path2D)로** 따서 칠함 → 확대해도 또렷. 바닥 캔버스는 `GK`배(PC 1.6, 휴대폰 1.45) 해상도
- 풀밭에도 돌(`DECO`에서 좌표로 정함 → 캘 수 있는 바위). 캘 수 있는 나무의 반짝 별은 없앰
- 확대 값은 PC·휴대폰, 마을·사냥터 따로 저장 (`cbt-zoom-pc`, `cbt-zoom-pc-hunt`, `cbt-zoom-m`, `cbt-zoom-m-hunt`)
- **스킨 보유 효과**: `HATS`·`EYE_SKINS`의 `fx`. 가지고만 있으면 붙음(`skinFx` → `statFx`). 스킨샵 칸 아래·캐릭터창 스킨 탭 위에 합계
  - 물고기 값(`fishP`)은 이제 `derive(c).fx`로 계산 (예전엔 마을 효과만 봤음)
- 알바 효율: 카페 알바 `JOB.pay` = 60 + 레벨×7 (예전 40 + 레벨×5), 벌목소 시간당 11·채석장 8, 쌓이는 최대 10시간
- 자동 낚시 중에는 머리 위에 "🎣 낚시 중 · 미끼 N" 말풍선
- **가챠센터는 광장 서쪽**(23,30, 카페·마을회관 사이)으로 옮김. **광장 북쪽(옛 가챠 자리)에 대형 전광판** `SPOTS`의 `screen` (35,22, 10×2칸)
  - 둘 다 game-map.js 7번에서 자원을 다 놓은 뒤에 옮김/추가 (나무·돌 번호 그대로)
  - 전광판(`drawScreen`, `screenRect`): 늘 보임. 방송 중이면 썸네일 + LIVE, 누르면 썸네일 창 → 치지직 새 탭 (2026-11-20: 치지직은 임베드 공식 기능이 없어 창 안 재생 불가). 아니면 "김치복 TV · 다음 방송까지". 작은 광장 게시판 위의 생방송 화면은 없앰

### 스킨 · 레이드 · 자동 생활 · 집 단계 — 2026-11-16 배포
- **스킨 추가**: 의상 `SUITS` 6종(가진 것 `suit:id`, 입은 것 `c.suit`) + 무기 스킨 `WSKINS` 무기마다 6종(`wsk:종류:id`, 낀 것 `c.wsk`). DB `migrations/0011_skins.sql`. 그림 `suitParts`, `wskParts`
  - 레이드 전용(`raid: 'rdragon'`)은 가게에서 못 삼. `raidSet(set)` = 한 세트 6부위(모자·눈·의상·검·활·지팡이)
- **매시 정각 레이드** (레드 드래곤 — 2026-11-22부터 30분마다 보스 셋 중 무작위, 아래 '서리 해골 군주'): Durable Object `Raid` (`game-worker/src/raid.js`, 인스턴스 하나 'main', wrangler 마이그레이션 v3)
  - 정각부터 30초 모집 → 최대 150초 전투. 보스 체력 = 참가자 공격력 합 × 100초라서 늘 잡힘. 숫자는 game-rules.js `RAID, RAID_BOSS, raidPattern, raidReward`
  - 전용 스킨 확률 `RAID.drop`·`dropDead` = 2/3 (3번에 2번, 쓰러져도 같음)
  - **스킬도 자동**: `raidSkillTick`·`raidSkill`(사냥터 `castSkill`과 같은 규칙, 회복은 체력 70% 아래일 때만), 보호막 `raidBlock`, 표시 `raidAura`, 레이드 창의 `#raidSk`(=`renderHbSk(D, el, cd)`)
  - 서버 피해 한도: `raidDps`에 스킬 평균 피해 포함 + raid.js가 안 쓴 한도를 8초어치까지 모아 둠(`P.spare`) → 메테오처럼 한 번에 크게 들어가도 안 잘림
  - 그림(2026-11-16 다듬음): `paintRaid` = 바위벽·용암 폭포·용암 호수·보물 더미·제각각 판석·빛나는 소환진·돌기둥·뼈. 움직이는 것 `raidAmbient`(용암 빛·거품·불티 `RD.emb`). 드래곤 `drawDragon` = 막 3겹 날개·뿔·이빨·발톱·꼬리 가시, 불 뿜기 전 목이 달아오름, 콧김
  - 시험: 임시로 `window.__raid = () => { enterRaid(srvNow() + 1500); RD.tries = 99; RD.ws.onmessage = null; RD.ws.close(); RD.max = RD.hp = 1e9; }` (DEBUG-REMOVE)
- 화면 `raidAsk/enterRaid/updateRaid/raidClaim`. 새로고침하면 localStorage `cbt-raid`로 다시 들어감. 보상은 `/api/raid/claim` (`life.raidGot`으로 한 번만)
- **관리자 버튼**: 오른쪽 세로 버튼 맨 위 🛡️ (`#admBtn`, 관리자만 보임) → 치트 탭 맨 위 '드래곤/오우거 레이드 지금 열기' (`/api/admin/raid {boss}`)
- ~~자동 생활 🧺: `life.auto`, `autoSettle`(시간으로 계산)~~ → 2026-11-17 새 자동 생활로 바뀜 (아래 "자동 생활 새로 만듦"). 예전 설명: 사냥·알바를 시작하면 꺼짐. 화면 `autoPace`는 보여 주기용
- **집 단계** (마을회관): `HOUSE_TIERS` 일반 집 → 2층 집 → 큰 집 → 빌라 → 4층 건물 → 빌딩. 빌라부터 임대 수입(1시간 5천/1.2만/3만, 최대 `HOUSE_INC_CAP` 12시간)
  - `life.house.{lv, at, acc}`, `houseSettle`, `/api/house/up`, `/api/house/collect`, DB `houses.lv` (`0012_house_lv.sql`). 그림 `towerParts(lv)`
- 처음 안내(`showGuide`)에 '이런 것도 있어요': 마을회관 집 · 매시 레이드 · 자동 생활
- 화면 확인용 임시 코드는 줄 끝에 `// DEBUG-REMOVE`를 달고, 배포 전에 그 줄들을 지움
  - **(2026-11-27 또 생김: craftSheet 첫 줄 가운데에 // 메모를 넣어 뒤의 `reopen = …`가 메모가 됨 → 레스토랑 · 공방 탭이 안 눌림) 줄 끝에 // 메모를 붙일 때 그 뒤 코드가 메모가 되지 않게** (2026-11-23 세 번 생김: `sk: [...]`, `, LM = new Map()`가 메모 안으로 들어가 서버·화면이 멈춤). 줄 가운데에는 `/* */`를 쓰고, 고친 뒤 `node --check`만으로는 못 찾으니 그 파일을 node로 import해서 함수를 한 번 불러 볼 것
  - DEBUG-REMOVE 줄을 지울 때는 **그 줄 + 뒤 줄바꿈**을 지울 것 (앞 줄바꿈을 지우면 다음 줄이 `// DEBUG-REMOVE` 주석 뒤로 붙어 함수 머리가 주석이 됨 — 2026-11-23 두 번 생김). 디버그 객체에는 아래쪽에서 선언되는 const(JCN 등)를 바로 넣지 말고 `() => JCN`처럼 (아니면 모듈이 시작하다 멈춤)
  - 배포 전 game.html 안 모듈 문법 확인: `<script type="module">` 내용을 .mjs로 빼서 `node --check`
  - **원래 있던 줄을 DEBUG-REMOVE 줄로 바꾸지 말 것** (새 줄로만 추가). 2026-11-16에 게임 화면 갱신 줄을 바꿨다가 지울 때 같이 사라져서 게임이 멈춘 적 있음
  - 배포 전 `git diff`에서 지워진 줄(`-`)이 의도한 것인지 확인
- 화면 오류는 `showErr`가 토스트로 "⚠️ 오류: … (파일 줄)"을 보여 주고 게임은 계속 돔. 사용자가 이 글을 알려 주면 그 줄을 보면 됨
- CLAUDE.md에 백틱 들어간 글을 넣을 때는 bash `node -e` 말고 Write/Edit 도구로 (백틱이 명령으로 실행돼 깨짐)
- **소리**: `assets/js/game-sound.js` — 효과음·배경 음악을 파일 없이 코드(Web Audio)로 만듦 (저작권 걱정 없음)
  - `sfx('이름')` 효과음 (목록은 `FX`), `bgm('town' | 'hunt' | 'raid')` 배경 음악 (`SONGS`, 8마디를 코드로 반복)
  - 처음 화면을 누른 뒤에야 소리가 남 (`sndUnlock`). 설정 → 효과음·배경 음악 크기, 소리 끄기 (localStorage `cbt-snd`)
  - 서버 버튼 성공 소리는 game.html의 `ACT_SND` (주소 → 소리), 모든 버튼 누르는 소리는 document click 한 곳
  - 확인: 페이지에서 `(await import('/assets/js/game-sound.js?v=__BUILD__')).sndState()` → `ctx: 'running'`이면 소리 남
  - 더 진짜 같은 소리(나무 베기 등)가 필요하면 Kenney.nl CC0 묶음을 받아서 바꿀 수 있음 (받기 전에 사용자에게 확인)
- 오른쪽 세로 버튼과 확대 버튼은 `.rcol` 한 줄에 같이 있음 (버튼을 더 넣어도 안 겹침)
- **레이드 스킨 레벨**: 같은 스킨을 또 얻으면 `life.rsk[키]` 개수가 늘어 레벨업. Lv = log2(개수)+1 (1·2·4·8개…), 효과 레벨마다 +50%, 최고 Lv10 (`RSK, rskLv, rskFx`). 전부 Lv10이면 골드
- **로딩 화면** `#boot`: 바닥 그림(`paintGround`)을 단계별로 나눠 그리며 막대를 채움 → 내 정보(`/api/me`) → 마을. 바닥 그림이 비면(휴대폰 메모리 부족) 해상도 1.2 → 1 → .75 → .5로 다시 그림. 휴대폰은 사냥터 바닥을 하나만 기억
  - 휴대폰 크롬에서 1/10 단계에 번쩍이며 멈추던 문제(2026-11-16): 큰 바닥 그림을 GPU로 그리다 멈춤 → 휴대폰은 `willReadFrequently: true`(보통 캔버스)로 그리고 다 그린 뒤 `createImageBitmap`. 바닥 무늬는 `clip` 대신 `inside()`(다른 판에 그려 모양대로 오려 붙임). 바닥·사냥터·레이드 그림에 `g.clip(복잡한 모양)`을 다시 쓰지 말 것
  - 튕긴 기록이 있으면 `cbt-lowmem`(0~3)이 올라가서 그림이 작아짐. 되돌리려면 그 기기에서 localStorage `cbt-lowmem` 지우기
- 휴대폰 사냥터 확대 기본값 1.15 (저장된 값이 있으면 그 값). PC 화면 크기는 예전 120%가 지금의 100%(기본, 실제 배율 1.2)
- 자유 행동(🚶)은 자동 생활(🧺)에 합침 → 자동 생활 차례 중 '산책'에서 돌아다니며 인사(`roamStep`)
  - **2026-11-23 산책 차례 뺌** (사용자: 혼선. 다른 사람 앞에서 손 흔들고 서 있어서 멈춘 줄 앎). `AU_SEQ`에 walk 없음, roamStep은 안 씀. 화면 보호기 중엔 캐릭터가 멈춰 보이는 건 원래 그럼
- 능력치 +10 버튼 (포인트가 모자라면 남은 만큼)
- 사냥 골드 `HUNT.goldMul` 1.15 → 0.6 (낚시·알바가 의미 있게). 30레벨 시간당 약 2.8만 골드

### PC 실행 파일 (윈도우) — 2026-11-18
- `windows-app/치복 온라인.exe`: 크롬(없으면 엣지)을 (2026-11-18 엣지 안내 창이 자꾸 떠서 크롬 먼저) **앱 창 모드**(`--app`, 주소창·탭 없음)로 열어 게임 주소를 띄움. 화면의 85% 크기(최대 1600×960)로 가운데에
- 프로필은 따로 `%LOCALAPPDATA%\ChibokTown` → 브라우저와 안 섞이고, 로그인은 이 창에서 한 번 하면 유지
- 소스 `Launcher.cs`, 아이콘 `icon.ico`(game-512.png로 만듦), 다시 만들기 `build.bat`(윈도우에 들어 있는 .NET csc로 컴파일, CRLF 줄끝 필요). 배포 때는 지움(update.yml)
- **실행 파일에서만 Alt+Enter = 전체화면**: 실행 파일이 `game.html?app=exe`로 엶 → game.html `IS_EXE`가 localStorage `cbt-exe`에 기억하고 주소에서 지움 → Alt+Enter가 `#fsBtn`과 같은 동작 (일반 브라우저에서는 안 켜짐). 전체화면 중에는 `navigator.keyboard.lock([Escape])`로 Esc를 게임이 받아 창만 닫음 (크롬 규칙상 Esc를 2초 꾹 누르면 그래도 전체화면이 풀림)
- 게임 주소를 바꾸면 `Launcher.cs`의 `URL`도 바꾸고 다시 만들기. 서명이 없어서 남에게 주면 Windows SmartScreen 경고가 뜰 수 있음

### 휴대폰 앱 (크롬 앱 설치) — 2026-11-16
- `game.webmanifest`(이름 치복 온라인, 시작 `game.html`, 범위 `./game.html`이라 홈페이지 앱과 따로, 전체 화면). game.html `<head>`에서 연결
- 아이콘 `assets/img/game-192.png`, `game-512.png`: 김치복 얼굴 + 마을 배경. 임시 HTML을 크롬 headless `--screenshot`으로 찍어서 만듦
- 설치: 휴대폰 크롬 → 게임 주소 → ⋮ → 앱 설치. 게임을 고치면 앱도 바로 바뀜 (다시 설치할 필요 없음)
- 2026-11-20 크롬이 들어오자마자 띄우는 설치 안내는 막음 (사용자: 낯설어 보임). game.html `<head>`의 작은 스크립트가 `beforeinstallprompt`를 `preventDefault`하고 `window.__pwa`에 둠
  - 대신 초보자 가이드(두 탭 맨 아래 카드 `appCard`)와 📖 가이드('📲 앱으로 설치하기', `APP_STEPS`)에 설치 방법을 안내함. 안드로이드 크롬 · 아이폰 사파리 · PC가 따로, 이미 설치했으면 '설치됨'. 설치 가능하면 '📲 지금 설치하기' 버튼(`appInstall`)
- 🏆 랭킹의 레벨 종목은 Lv.10 이상만 (index.js `RANK.lv.min`)
- 진짜 APK 파일(플레이스토어 등)이 필요하면 Bubblewrap(TWA)로 만들 수 있음 — JDK·Android SDK·서명 키 필요

### 낚시 다시 만들기 · 가이드 — 2026-11-16 배포
- **손 낚시**: 물을 누르면 물가로 걸어가서 바로 던짐(미니게임 없음). 서버 `/api/fish/hand` 한 번에 결과를 정하고 `wait`(ms)를 줌 → 화면은 기다림 → 입질 → 결과
  - 손·자동 같이 `index.js`의 `fishOnce(c, at, env, user, auto)`. 예전 `/api/fish/cast`·`/api/fish/reel`은 없앰
  - 낚을 확률 `fishHit(rod, fx, auto)` = 60% + 낚싯대 단계×6%p + `fx.fishZ`(%p), 최대 95%, 자동은 −10%p (game-rules.js `FISH_HIT`)
  - 대어 `isBigFish` = 그 물고기 길이 범위의 위 30% → `cnt.perfect`로 셈 (칭호 fp30 '대어 30마리')
  - 값 조정: 낚싯대 코인 [28,70,155,310,560], 미끼 [21,56,126,250,490], 자동 미끼 묶음 [[20,200],[100,940],[300,2640]]
- 화면: `c.fz`(낚시하는 모습: 찌 자리·단계·ph wait/bite/got/miss) → `drawRods`가 낚싯대·줄·찌·물결, 낚으면 줄 끝에 물고기 + 머리 위 "00cm짜리 이름(등급) 잡았다!" (`bragText`). 걷기 시작하면 `rodTick`이 넣음
  - 실시간 `{t:'fish', s}`: 1 던짐(bx,by,r) · 2 낚음(g,n,len,big — town.js가 FISH 목록으로 확인) · 3 놓침 · 0 넣음
- 낚시터 창(`openFishing`, 표지판·바로가기·`#fishChip`)은 자동 낚시 + 순위만
- 오른쪽 버튼에 글자: 🏘️ 바로가기 · 🧺 자동 · 📖 가이드(새로, `openGuideBook`, 내용은 `GUIDE()`). 처음 안내 창(`showGuide`)에 "👉 오른쪽 버튼" 칸
  - 놀거리를 새로 만들면 `GUIDE()`에도 설명을 넣을 것

### 남쪽 바다 — 2026-11-16 배포
- 지도 높이 60 → **72칸** (`MH`, game-rules.js와 game-map.js 둘 다). 예전 지도(1~7번)는 `OMH = 60`·`LIM`으로 **똑같이** 만들고, 8번에서 아래에 바다를 붙임 → 나무·돌·건물·집 자리와 자원 번호 그대로
  - 지도에 새로 넣을 것은 꼭 8번 이후에 (앞 단계를 바꾸면 자원 번호가 바뀜)
- 해안선 `coastY(x)` (만·하구 굴곡), 바다 칸 표 `SEA`, `seaAt(tx, ty)`, 바닷가 낚시 자리 `SEA_AT` (바로가기 '바닷가'). 강은 그대로 흘러 내려가 넓어지며 바다와 만남
- 물고기: `FISH_RIVER`(강·연못) / `FISH_SEA`(바다), `FISH`는 둘을 합친 것(town.js 확인용). `rollFish(luk, rod, bait, sea)`
- 낚시 요청에 찌를 던진 물 칸 `w: [tx, ty]`를 보냄 → 서버 `fishOnce`가 `seaAt`으로 바다인지 판단, 응답 `sea`
- 해안 가까이는 나무·돌이 적음: 해안선에서 3칸 안은 없음, 13칸까지 점점 늘어남 (`COAST_NONE`, `COAST_FADE`, `keepAt`). 꾸밈 나무(DECO)는 빼고, 캘 수 있는 것(NODES)은 번호가 저장돼 있어서 빼지 않고 `n.off = true` (화면·서버 `/api/gather`가 건너뜀)
- 바닥 그림: paintGround 5-2)에서 해안에서 멀수록 진한 파랑 + 해안선 따라 파도 거품. 낚시터 창에 강/바다 물고기 목록(`.fishdex`)

### 이동 속도 · 돌진 · 자동 새로 고침 — 2026-11-16 배포
- 마을 걷기 속도 1.5배: `me.speed = 165 * D.spd` (예전 110), 다른 사람 `speed: 195` (예전 130). 사냥터·레이드 속도는 그대로
- 검사 스킬 `s_bash` 강타 → **돌진 베기** 🏃 (`dash: 1`, m 2.1, stun .5). id는 그대로라서 모은 장 수 유지
  - 사냥터: 공격 거리 밖이어도 6칸 안이면 씀 → `HT.dash`로 0.16초 동안 몬스터 앞까지 미끄러짐 + 잔상 `HT.trail`. 레이드: 드래곤 앞으로 바로 이동(`raidSkill`)
- **새 버전 자동 새로 고침**: 배포할 때 update.yml이 `game.html + assets/js/game-*.js` 지문(8글자)을 `game-version.txt`에 쓰고 game.html의 `__GAMEV__`에 넣음
  - 화면은 1분마다(그리고 다시 볼 때) `game-version.txt`를 읽고 다르면 **화면 위 큰 알림 `#rlBox`로 10초 카운트다운**(남은 초·막대, 3초 전부터 빨갛게 흔들림, '지금 새로 고침' 버튼) → 위치 저장 → 새로 고침 (`checkVer`, `reloadSoon`, `RL_SEC`). 레이드 중이면 끝난 뒤 (2026-11-20 사용자 요청)
  - 데이터 자동 갱신(봇 커밋)으로는 지문이 안 바뀌어서 새로 고침 안 됨. 내 컴퓨터에서는 `__GAMEV__` 그대로라 꺼져 있음
- **그림 폴더** `assets/img/game/` (2026-11-16): 지금 코드 그림을 PNG로 뽑아 둔 참고용 사본 380장 (char·item·mon·build·nature·props·ui·bg, 설명은 그 폴더 README.md). 게임은 아직 이 파일을 안 읽음
  - **사용자 요청: 그림을 고쳐도 PNG를 다시 뽑지 말 것** (직접 부탁할 때만). 다시 뽑기: (1) 백그라운드로 `node scripts/img-export/recv.mjs` (5199 포트, 받은 PNG를 그 폴더에 씀) (2) `scripts/img-export/exporter.js` 내용을 한 줄로 합쳐 game.html의 `// 화면 이동은 실제 화면 점` 줄 앞에 `// DEBUG-REMOVE`로 넣기 (3) 로컬 서버 + 미리보기에서 로그인 후 `window.__export()` (숨긴 창이면 몇 분 걸림, `.then`으로 돌리고 기다리기) (4) DEBUG-REMOVE 지우기
  - 사용자가 직접 그린 그림을 넣으면 그 그림을 `Image`로 불러 `sprite()` 대신 쓰게 바꾸기
- **텍스쳐 템플릿** `텍스쳐 템플릿/` (2026-11-17): 사용자가 직접 그릴 틀. `이름.png`(바꿀 그림) + `이름_guide.png`(격자·기준점). 설명·다시 만드는 법은 그 폴더 README.md. 배포 때 지움(update.yml)
  - 기준점: 캐릭터 조각 = 발(4배, 원점 (192,336)) · 소매 = 어깨 · 무기 = 손잡이(8배) · 몬스터 = 발(4배, `monSprite` 틀) · 건물 = 차지하는 칸 왼쪽 위(2배, `bSprite`·`houseSprite` 틀과 같음) · 물고기 = 가운데(512px)
  - 적용할 때: 그 PNG를 `Image`로 불러 같은 기준점·배율로 그리기 (캐릭터 조각은 `drawChar`의 inkDraw 순서에 맞춰 끼워 넣기)
- 사냥터 보스: 30분 → **5분마다** (`HUNT.bossEvery: 300`). 보상은 그대로라 보스 수입이 6배
- 바로가기 창: `PLACES` = [아이콘, 이름, x, y, 하는 일, 묶음], 묶음 `PLACE_GROUPS` (이동 / 가게 / 생활·모으기)
- **마을 그림 스타일** (2026-11-16, 마을 전체 적용): 테두리 없는 면 + 위에서 내려다본 3/4 시점 (윗면 약 80%, 앞면 약 20%, 원근·소실점 없음, 반듯한 평행선)
  - 도우미(inkDraw 바로 뒤): `sh(색, k)` 밝게/어둡게, `flatInk(g, parts)` 테두리 없이 칠하기, `topB(W, H, {kind: hip|gable|flat, roof, wall, wins, door, fh, top…})` 건물 한 채(기단·앞벽·지붕·처마), `awning` 줄무늬 차양
  - 건물 `BLD`(마을회관은 직접 그림), 집 `houseTop(lv, roof)` (높은 단계일수록 앞면이 길어지고 지붕이 위로), 나무 `crown`·`spiky`, 바위 `rockP`, 분수·벤치·표지판·포탈·전광판 틀·작물·텃밭·집 안 문까지 `flatInk`
  - 테두리(inkDraw 두꺼운 선)가 남아 있는 것: 캐릭터·장비 아이콘·몬스터·사냥터·레이드 (마을 밖). 새 마을 그림은 꼭 `flatInk`로
  - 굴뚝 연기·커피 김 위치와 가챠 불빛 높이는 `drawBuilding`, 간판 높이는 `LAB`

### 건물 옮김 · 생활 경험치 · 물 — 2026-11-16 배포
- 가챠센터 (21,32), 마을회관 (30,41)로 옮김: game-map.js **9번**(맨 마지막)에서 옮기고 길 2개를 이어 줌. 나무·돌 번호 그대로
- 강이 바다와 끊겨 있던 것 고침 (8번에서 58~59줄 강물이 모래로 덮였음)
- 물 움직임 `drawWater` (render에서 바닥 그림 바로 뒤): 물결 반짝임, 강은 아래로 흐름, 바닷가 파도 줄
- 무기 스킨 칸(`skinTile`의 weapon 모드)은 캐릭터 없이 무기 그림만. 나무 기둥은 `trunkP` (아래가 퍼진 기둥)
- **생활 경험치** (game-rules.js `huntIdleExp, lifeExpHour, LIFE_EXP_DIV, lifeExp`)
  - 자동 생활 1시간 경험치 = 사냥 방치 1시간 어림값(`5500 × 레벨 + 10000`, 봇 시험으로 맞춤)의 **50%** (사용자 결정)
  - 직접 하기: 낚시 성공 1마리 = 1시간 값 ÷ 250, 채집 ÷ 60, 카페 알바 ÷ 55, 작물 1포기 ÷ 40. 서버 응답 `lexp` → 화면에 ✨ +N
- 텃밭에서 고른 씨앗은 localStorage `cbt-seed`로 기억
- 텃밭 작물: 자라는 동안에도 심은 작물 그림(선 없는 `icoImgFlat`)이 작게 → 크게, 두둑 테두리 선 없음
- 대장간 창: 설명 한 줄 + 칸마다 꼬리표 `[공격 7 → 8] [성공 95%]` (`.echip`, 확률 색 초록/노랑/빨강)

### 건물 창 UI 개편 — 2026-11-17
- 마을 건물 9곳(카페·가챠센터·대장간·스킨샵·마을회관·낚시점·벌목소·채석장·텃밭 창고)이 **같은 틀**을 씀: `bsWrap` / `bsOpen` (game.html, `openBuilding` 바로 위)
  - 순서: 머리(아이콘 + 이름 + 한 줄 소개) → 지갑(그 건물에 필요한 재화만, `WAL`) → 탭 → 내용 → ❓ 도움말(접힘) → 주 버튼(창 아래 고정 `.bs-foot`)
  - 적용한 원칙: 힉의 법칙(기능이 여러 개면 탭), 피츠의 법칙·엄지 영역(버튼 44px 이상, 주 버튼은 아래), 점진적 공개(긴 설명은 도움말), 상태 보이기(막대·꼬리표, 모자란 재료는 빨간 꼬리표에 "N 모자람"), 일관성
  - 탭: 가챠(무기/방어구/스킬), 스킨샵(머리/눈/의상/무기/레이드), 마을회관(내 집/이웃 집), 텃밭(밭/씨앗/상점). 고른 탭은 `S.btab[건물 id]`에 기억 (새로 고침 전까지)
  - 부품: `chip`, `pbar`(막대), `thinBar`, `steps`(단계 칸), `bbtn`(버튼), `costChips`(비용 꼬리표), `oddsBar`(확률 막대), 색 `BC[건물 id]` → CSS `--bc`
  - `live: true`면 1초마다 다시 그림 (카페 알바·체력, 텃밭 밭 탭). 도움말 열림 상태는 `S.bhelp`로 유지
  - 새 건물을 만들면 이 틀로: `bsOpen(b, { tag, wal, tabs, tab, body, help, foot, live, ready }, 버튼 처리 함수, keep)`
- 시작 안내 창(`showGuide`)도 같은 틀 (2026-11-17): 탭 오늘 할 일 / 놀거리(오른쪽 버튼을 눌러 바로 열기) / 조작, 아래 고정 '오늘 하루 보지 않기' + 가이드·시작하기. 색 `BC.guide`, 모양 `.gd-row`·`.gd-card`·`.gd-key`
- 예전 `sheetHead`, `skBox`, `#farmSheet` 1초 갱신은 없앰. 소원 분수·낚시터(물가) 창은 아직 예전 모양
- **장비 뽑기 결과** (`showPulls`): 같은 틀. 더 센 장비(NEW)가 앞에, 분해된 건 흐리게, 장착한 건 초록 테. 아래 버튼은 ⚡ 자동으로 고르기(맨 위) → 🔍 하나씩 비교
  - 가방(`me.bag`)에 고를 장비가 남아 있으면 **창을 닫아도** 가챠센터를 열거나 다시 접속하면 결과 화면으로 돌아옴 (다 골라야 다시 뽑기 가능). 닫기 잠금(`pickLock`)은 없앰
  - 결과는 `S.pull` + localStorage `cbt-pull`에 기억. 고른 결과는 `pullMark`. 기록이 없으면 가방으로 다시 만듦(`pullState`)
  - 스킬 뽑기 결과·비교 창(`showPicks`)도 같은 틀. 비교를 다 끝내면 결과 화면으로
- 스킨샵 칸: 그림 아래에 이름 · 효과를 따로 (`.skgrid.shop`), 값이 0인 레이드 스킨은 가격표 없음

### 마을 주민 NPC 임무 — 2026-11-17
- **6시간마다 새 주민 5명** (2026-11-20 3 → 6시간) (이름·생김새·임무가 시간으로 정해짐 → 화면·서버 같은 계산). game-rules.js `NPC_BLOCK, NPC_N, NPC_MAX(3), NPC_NAMES, NPC_TASKS, npcList, npcState, npcProg, npcGold, npcExp`
  - 임무 종류: 물고기·목재·석재·작물·물 주기·소원·카페 알바·장비 뽑기(모두 `cnt` 기록으로 셈) + **안부 전하기**(`talk`: 다른 주민을 찾아가 누르기)
  - 저장 `life.npc = { blk, q: { 주민 번호: { b: 받을 때 cnt, s: 0 하는 중 / 1 끝, t: 안부 전함 } } }`. 새 주민이 오면(blk 바뀜) 받은 임무는 사라짐
  - 보상: 골드 `400 + 레벨×80`, 경험치 사냥 방치 3분어치(`huntIdleExp ÷ 20`), 🐚/🌻 1~2
  - 서버 `/api/npc/take|talk|done|drop` (index.js), `play()`가 매번 `npcState`로 시간대를 맞춤
- 화면(game.html "마을 주민 NPC · 임무"): 주민은 마을 가운데 길·광장 칸(`npcTiles`)에 서서 근처를 서성임, 내가 가까이 가면 멈춰서 쳐다봄
  - 머리 위 말풍선(`npcTag`): ❗ 임무 있음 · 회색 ❓ 하는 중 · 노란 ❓ 다 함 · 💌 안부 받을 사람. 할 일이 없으면 가끔 혼잣말
  - 누르면 대화창(`openNpc`, `npcSheet`). 알바·자동 중에도 대화는 됨
  - **임무창** `#questBox` (왼쪽 위, `renderQuests`, 1초마다): 받은 임무·진행·새 주민까지 남은 시간. 줄을 누르면 그 주민에게 걸어감. ▲로 접기(localStorage `cbt-qmin`)

### 랭킹 · 낚시 쿨타임 — 2026-11-17 배포
- 오른쪽 버튼 📖 가이드 밑에 **🏆 랭킹** (`#rankBtn`, `openRank`, bsWrap 틀, 색 `BC.rank`). 탭: 레벨 / 번 돈 / 비싼 물고기 / 큰 물고기 / 강화 합. 상위 50명 + 내 순위 (물고기 탭은 그 물고기 이름도 보임, 응답의 `f`)
- 서버 `GET /api/rank?k=lv|earn|fishp|fishl|enh|give` (give = 기여도: `village_give.score`). json 칸은 `jx()`로 `json_valid` 먼저 확인 (빈 life 계정 하나 때문에 번 돈이 통째로 실패했었음) (index.js `RANK`, `rankList`, 1분 기억 `RANK_MEM`)
  - 레벨: lv → exp 순 · 비싼 물고기 `fishp`: `fishing.best_price` · 큰 물고기 `fishl`: `fishing.best_len` · 강화 합: `c.enh` 6칸 합
  - **번 돈** = `life.earn`: `play()`에서 (나중 골드 − 처음 골드 + 그 사이 `spend`로 쓴 돈)이 양수면 더함. 치트 골드는 `c._noEarn`으로 빼고 셈. 2026-11-17부터 센 값 (예전 수입은 없음)
- 아이콘 🏆 = game-icons.js `trophy`
- 낚시 쿨타임 10초 → **2초** (`FISHING.cooldown`, 손·자동 같이). 시간당 낚시 수입·경험치가 크게 늘고, 하루 400마리(값 절반)에 빨리 닿음

### 모자 스킨 · 카페 손님 — 2026-11-17 배포
- 모자 스킨(`c.hat`)을 쓰면 머리 장비(`helmParts`)는 안 그림. 화면 이름 '머리 장식' → '모자'
- **투명 모자** `clear` (2026-11-19): 효과 없음. 2026-11-20부터 **스킨샵에서 무료로 받음**(값 0, 칸에 🎁 무료, 가이드 단계). 예전에 자동으로 받은 사람은 그대로. 스킨 도감 대상은 아님. 쓰면 머리 장비만 가려지고 헤어는 보임
- **카페 손님**: 알바 중 가끔 마을 주민이 와서 커피를 사 가고 팁을 줌. game-rules.js `JOB_GUEST, jobGuests(jobAt, lv), jobTips`
  - 1분을 7토막으로 나눠 토막마다 75% 확률로 손님 1명(평균 5.2명), 팁 = (8 + 레벨×1.2) × 0.8~1.4, 6% VIP 손님은 팁 ×5. 30레벨 1분 = 알바비 270 + 팁 약 310. 알바 시작 시각으로 정해져서 화면·서버 같은 계산
  - 대사 `GUEST_ASK / GUEST_ME / GUEST_THX`. 다른 주민이 손님 노릇 중이면 다음 주민이 옴, 줄 서는 자리는 `g.slot`으로 나눔
  - 서버: `/api/job/finish`가 알바비 + 팁 전부(`tips`), `/api/job/quit`은 그때까지 온 손님 팁만. `/api/me`의 `job.at` = 시작 시각
  - 화면: `guestTick`(npcTick 안). 손님 시각 7초 전에 주민이 빠르게 카페 문 앞으로 → "○○ 한 잔 주세요!" → 내가 "나왔습니다~" → 고마워요 + 팁 토스트 → 제자리로. 손님 노릇 중인 주민은 `p.guest`, 이때는 ❗ 대신 말풍선이 보임

- **주민 대사**: 혼잣말 `NPC_IDLE`(약 50개, ❗/❓ 있는 주민도 말함, 말하는 동안 말풍선이 먼저). 아주 가끔(1.2%, 내가 7칸 안) **소름 대사** `NPC_EERIE`(이 세상이 만들어진 곳이란 걸 눈치챔) → 6.6초 뒤 `NPC_SNAP`으로 아무 일 없던 척

### 몬스터 기믹 — 2026-11-17 배포
- 사냥터가 너무 안전해서(회복 2%/초가 몬스터 피해를 거의 다 메움) 몬스터마다 큰 공격 기믹을 넣음. game-rules.js `GIMMICK, MON_GIM, gimOf, gimDmg`
  - 💨 돌진(dash) · 💢 달려들기(run) · 🪶 급강하(fly) · 💥 내려찍기(jump). 몬스터 종류(`mon.k`)마다 하나 (`MON_GIM`)
  - 피해 = 보통 공격 × m + 최대 체력 × hp (방어로 못 줄이는 부분이 있어서 장비가 좋아도 아픔). 보스는 hp 부분 40%만 (`bossHp`)
  - 사냥 중 회복 `HUNT.huntRegen` 2% → 1.5%/초
- 서버 `hunt.js`의 `fight`: 쿨타임 `nextGim`(첫 번째는 1.5초 + 무작위)으로 큰 공격. 막기(보호막)·회피는 보통 공격과 같음. 기절 스킬이 기믹도 늦춤
- 화면(game.html "몬스터 기믹"): `gimStart → gimStep → gimHit`. 예고 `warn`초 동안 바닥에 빨간 줄(돌진)·원(점프·급강하)·!(달려들기) (`drawGimWarn`), 날 때 높이 `m.g.z`. 화면에서는 예고 자리를 벗어나면 안 맞음. 기절 스킬이 예고 중이면 끊음
- 물약 자동 선택: 최대 체력 1150 넘고 45% 넘게 다쳤으면 특대 음료 먼저 (서버 `drink`, 화면 `usePotion` 같은 규칙)
- 시험 계산(사냥터마다 그 레벨대 캐릭터 1시간): 처치 수는 예전과 같음. 물약 있으면 안 쓰러짐, 물약 없으면 협곡·공장에서 20분에 1~6번 쓰러짐. 물약값 = 사냥 골드의 25~60%
  - 다시 돌리려면: 캐릭터를 레벨·장비 단계로 만들어 `startHunt` → 30초마다 `settle` 1시간, `GIMMICK.off = true`로 예전과 비교

### 도구 들기 · 자동 생활 새로 만듦 — 2026-11-17 배포
- 벌목·채광·낚시할 때 무기 대신 도구를 손에 듦: `c.tool` = axe · pick · rod (`drawChar`, 그림 `TOOL_P`). 도끼·곡괭이는 팔을 들었다 내려찍음(`c.toolT`, `c.toolBusy`). `gatherTick`이 매 장면 `me.tool`을 정함 (채집 중 / 자동 낚시 중). 손 낚시는 원래처럼 `c.fz`면 무기 없음
- **자동 생활** 🧺 (`AU`, `autoPace`, localStorage `cbt-auto`): 캐릭터가 진짜로 걸어가서 손으로 하는 기능을 그대로 씀 → 서버는 손으로 한 것과 똑같이 셈. **게임 화면을 켜 둔 동안만** (화면을 닫으면 안 쌓임)
  - 텃밭이 먼저 (`auFarm`): 다 자람 → 수확, 빈 칸 → 고른 씨앗(`S.seed`) 심기(골드가 씨앗값의 3배 넘을 때), 물 줄 수 있으면 물 주기. 할 일이 있으면 몰아서 다 함 (`farmTap` 그대로)
  - 그다음 `AU_SEQ` 차례: 나무(3~5그루) → 바위(3~5) → 강 낚시(5~8번) → 나무 → 바위 → 바다 낚시 → 산책·인사. 나무·바위는 `startGather`, 낚시는 `fishAtWater`/`handFish`(미끼 필요 없음), 갈 수 없는 자리는 `AU.bad`
  - 막 도착하면 1.2초 기다림(`AU.walked`) → 같은 일을 두 번 보내지 않게
  - 서버: 예전 `life.auto.on`인 계정은 다음 요청 때 마지막으로 `autoSettle` 정산 후 꺼짐. `/api/auto/start`는 아무것도 안 함
  - 사냥·알바 중에는 `BUSY()`가 그쪽을 먼저 봐서 자동은 쉼, 돌아오면 이어서 함

### 방치 반반 · 음료 · 창 크기 · 계속 낚시 — 2026-11-17 배포
- 화면을 닫은 동안 효율 70% → **50%** (`HUNT.offlineEff`). 그중 절반(`HUNT.offlineHunt`)은 사냥 정산, 나머지는 `offlineLife`(game-rules.js `OFFLINE_LIFE`: 생활 경험치·골드·목재·석재·코인). hunt.js `settle`의 응답 `life` → 화면 "자리 비운 동안 부지런히 움직였어요" 창
- 음료: 작은 20% · 큰 50% · 특대 100% (최대 체력 비율). 고르는 규칙 `potPick` 하나를 화면·서버가 같이 씀
- 생활 경험치 줄임: `LIFE_EXP_DIV` 250·60·55·40 → 1000·300·120·150
- 카페 '창가 자리에서 쉬기' 삭제 (`/api/rest`도 없앰). 첫 집 골드 3,000 → 10,000. 레이드 모집 30초 → **2분** (`RAID.recruit`)
- 건물 창 촘촘하게: `@media (pointer: fine), (max-height: 820px)` 블록 (style 맨 위 `.bs` 부분 끝). 바로가기는 이름만 13칸(광장·회관·사냥·가챠·강화·스킨·카페·낚시·강·바다·텃밭·벌목·채광)
- 자동 생활 텃밭: 빈 칸은 `farmTap(i, true)` → `/api/farm/plantall`로 한 번에
- ~~손 낚시: 한 번 누르면 계속~~ → 2026-11-18 다시 클릭형: 한 번 누르면 한 번만 던지고, 결과가 나온 뒤 2초(`FISHING.cooldown`) 쉬어야 다시 던짐 (`F.loop` 없앰)
- **화면 맞춤** (2026-11-17): PC 배율 = 설정값 × `uiFit()` (창 높이 940·너비 1700 기준으로 줄임, 최소 0.8). 1280×720이면 약 0.9
  - 넓은 화면(1000px 이상)은 건물 창 너비 720px, `.bs-list` 두 줄(음료처럼 3개면 세 줄), 스킨 그림 5:4
  - 촘촘한 크기 블록은 PC에만 (`(pointer: fine), (min-width: 761px) and (max-height: 820px)`). 휴대폰은 큰 버튼 그대로
  - 1280×720에서 모든 건물 창·탭이 스크롤 없이 들어오는 것 확인함. 새 창을 만들면 이 크기에서 `.sheet`의 scrollHeight ≤ clientHeight인지 확인
- 카페: 내 체력 칸 없앰, 알바가 맨 위
- 랭킹·낚시터 순위에서 빠지는 계정: 김치복 · 테스트 · zz로 시작 (index.js `RANK_HIDE`)
- 낚시 입질까지 3~8초(예전 1.5~4초), `fishWait`: 8%는 더 빨리, 7%는 더 오래 (평균 약 5.5초). 손·자동 같이
- **wrangler 최신(4.163)이 이 컴퓨터에서 묶기 단계에서 조용히 꺼짐** → `npx --yes wrangler@4.45.0 dev/deploy`로. deploy는 끝에 rc 127로 꺼져도 `deployments status`의 Created가 새 시각이면 성공 (`deployments list`는 100개까지만 보여서 2026-11-20부터 새 배포가 안 보임)

### 가챠 결과 · 전투력 · 레이드 인원 · 자동 중 직접 조작 — 2026-11-18 배포
- 가챠 '지금 낀 장비' → '현재 장비'. 결과 다 고른 뒤 안내는 빨간 강조 "교체되지 않은 결과는 자동으로 분해됩니다." (`.gx-warn`)
- 결과 카드를 누르면: 고를 것(NEW)은 `showPicks`, 이미 정리된 것은 `pullCompare` (현재 장비와 비교만, 돌아가기)
- 건물 창 아래 고정 버튼(`.bs-foot`) 위 여백 늘림
- 왼쪽 캐릭터 정보창에 **⚔️ 전투력 = 초당 피해** (`#mePow`, `raidDps(derive())`: 치명타·필살기·스킬 평균 포함), `syncBars`에서 갱신
- 다른 캐릭터 창 버튼: `.actions.pact` → 아이콘·글자 왼쪽, 작은 설명 오른쪽
- 레이드 인원 보너스 `raidCrowd(n)`: 한 명마다 +3%, 최대 +60% (21명). 서버 `/api/raid/claim`의 배율에 곱함, 응답 `crowd`(%)
- **자동 생활 중 직접 조작**: 누르기·화살표·바로가기·임무창을 쓰면 `auHold()` → 자동 생활이 잠깐 쉬고 그 명령대로 함 (칩에 "⏸ 직접 조작 중"). 걷기·채집·낚시·창이 끝나고 `AU_HOLD`(12초) 가만히 있으면 다시 이어서 함 (`roamTick`). 쉬는 동안 손 낚시도 계속 낚기 됨

### 새 그림 · 채팅 탭 · 계정 초기화 · 물고기 그림자 — 2026-11-18 배포
- **사용자 그림 적용**: `텍스쳐 템플릿/내 디자인/`의 그림을 `scripts/img-export/town-art.py`(파이썬 PIL·numpy)가 흰 배경을 지우고 잘라서 `assets/img/town/*.webp` + `meta.json`으로 만듦. 그림을 바꾸면 이 스크립트를 다시 돌리기
  - 게임은 `ART`(game.html, `artReady`)로 불러오고, 다 불러온 뒤에 바닥 그림·마을을 시작. 못 불러온 그림은 예전 코드 그림으로 (`SP_TREE0`, `drawDragonOld` 등)
  - 건물 9곳 `bSprite`: 칸보다 조금 넓게(비율 그대로), 간판·연기는 그림에 있어서 `plaque`·연기 안 그림. 김치볶음밥 전문점·오우거 그림은 안 씀(사용자 결정)
  - 나무 5종 `TREE_IMG` (maple→tree-1, pine→2, round·캘 수 있는 나무→3, birch→4, cherry→5). 그림에 그림자가 있어서 코드 그림자 안 그림. 바위는 아직 코드 그림
  - **집 8단계** `HOUSE_TIERS`: 빈약한 집 → 평범한 집 → 좋은 집 → 호화로운 집(수입 시작) → 빈약한 빌라 → 평범한 빌라 → 좋은 빌라 → 호화로운 빌라 (2026-11-21 이름 바꿈, 예전: 일반 집·다락방 집·2층 집·저택·빌라·3층 빌라·4층 빌라·궁전). 그림 `house-N` + 하얀 지붕만 뗀 `house-N-roof`에 지붕 색을 곱해서 얹음(`houseImg`), 너비 `HOUSE_IW`
  - 텃밭: 그림 333×157px, 가운데 (56, 48)칸 (`FARM_IMG`, 바닥 그림 10단계에 넣음). 밭 칸은 4줄(46~49)로 줄임(game-map.js 10번). `PLOTS` = 1·3·5번째 고랑에 3칸씩, 두둑 하나에 작물 4포기
  - **레이드**: 배경 그림 `raid-bg`(4:3) → 맵 `RAID.W/H` 28×21칸. 드래곤 = 조각 8개(`DRIG`, 좌표는 원본 분리 그림 픽셀, 조각 그림은 절반 크기라 2배로), 발 `DRAGON()` y 9칸, 입 높이 `DMOUTH`(불길 시작점, 사거리 17칸)
  - 레드 드래곤 스킨: 모자·의상·검·활·지팡이 그림 (`imgPart`, 모자는 얼굴 자리를 뚫어 둠). 무기 그림 조각의 `after`도 손 위치로 옮겨 그림(drawChar 무기 줄)
- 로딩 화면 아이콘 = 앱 아이콘 얼굴(`assets/img/game-192.png`, 둥글게)
- **채팅**: 탭 '마을 전체 채팅'(기본) / '기록'(시스템 알림, `#sysLog`). 시스템 글 중 채팅에 남길 것만 `chatSys`. 채팅 규칙 버튼 없앰. 관리자 꼬리표는 '시장'
- **계정 초기화**: 설정 → ⚠️ 계정 초기화, '동의합니다'를 입력해야 버튼이 켜짐. 서버 `/api/reset {ok}`: 캐릭터를 새로 만들고 집·낚시 기록·공동 건설 기여를 지움 (닉네임·비밀번호는 그대로)
- **자리 비움**: 사냥 중이 아니어도 마지막 접속(`life.seen`)에서 5분 넘게 지나면 생활 보상(`offlineLife`) → 응답 `away` → 화면 `awaySheet`. 화면이 보일 때 2분마다 `/api/seen`
- **자동 낚시 삭제** (`/api/fish/pack`·`/api/fish/auto` 없앰, 남은 자동 미끼는 1개 9골드로 돌려줌 `refund`). 손 낚시는 2초마다 계속
- **물고기 그림자**: game-map.js `FSHADOW, fishShadows(now), shadowAt` — 45초마다 새 그림자 2개가 시간으로 정해진 물가 자리에 150초 동안 헤엄침(화면·서버 같은 계산). 찌를 1.7칸 안에 던지면 미끼 +3단계로 두 번 굴려 비싼 것 + 낚을 확률 +12%p. 낚으면 `life.fsh`에 적혀 그 사람에게서 사라짐. 화면 `drawShadows`, 요청에 찌 위치 `p`
- **스킨샵 미리보기**: 칸을 누르면 `skinPreview` 창 — 지금 내 모습 → 쓰면(벗으면) 모습을 나란히, 좌우로 돌아봄. 여기서 사기·쓰기·벗기 (가진 것도 바로 바뀌지 않고 미리보기를 거침). 레이드 모자는 `hat:` 없이 오므로 skinShop이 `a = 'hat'`으로 맞춤 (예전엔 레이드 모자 쓰기가 안 됐음)
- **레이드 나가기**: 레이드 창 오른쪽 위 🚪 나가기 (`leaveRaid`). 확인 창 뒤 마을로, 그 레이드 보상은 없음. 끝난 뒤에는 원래처럼 보상 받고 자동으로 마을로
- 모바일: 임무창 위치를 위쪽 칩 아래로 맞춤(`renderQuests`), 랭킹 종목은 드롭다운, 대장간 아이콘 겹침 고침, 설정 버튼 글자 왼쪽 정렬

### 드래곤 v2 · 테두리 · 레이드 모집 · 자리 비움 사냥 — 2026-11-18 배포
- **드래곤 그림 v2**: 사용자가 1182×1024 판 하나에 위치까지 맞춰 그린 조각 5장(`드래곤_날개/뒷다리/몸통/앞발/머리.png`, 날개·뒷다리·앞발은 왼쪽만 → 오른쪽은 뒤집음). town-art.py 6번이 `d-wing/leg/body/arm/head.webp`(절반 크기) + meta `dragon`(판 좌표)
  - game.html `DPART`(판 좌표 그대로) · 원점 판 가운데 591 · 바닥 985 · 배율 `DS .28`. 따로 판 `DGC`에 다 그린 뒤 전체 둘레에 검은 테두리. 날개 축 (-165, -650)
- **레드 드래곤 스킨 v2**: 텍스쳐 템플릿 틀 그대로 그린 5장(`스킨_드래곤_모자/갑옷/검/활/지팡이.png`). town-art.py 7번이 잘라서 meta `rd`에 틀 안 위치(게임 단위)를 적음 → `imgPart` 좌표에 그대로 씀 (모자는 hy = -45, 갑옷은 몸 y = -20 기준)
- **바깥 검은 테두리**: `inkImage`·`inkSil`(그림 모양 검은 판을 16방향으로 밀어 그림). `imgPart`에 `ink`가 있어서 inkDraw가 다른 조각과 같이 실루엣을 그림 (drawChar 무기 변환도 `ink`를 감쌈). 건물·집·나무 그림 스프라이트는 `BP`(4px)만큼 넓힘. 코드 그림 나무·바위·그루터기·돌무더기·건물도 `flatInk` → `inkDraw`
- 텃밭 창고 ×1.3 · 낚시점 ×1.35 (`BSC`). 텃밭 그림 세로 ×1.08 (`FARM_SY`, `PLOTS` y도 맞춤)
- **레이드 스킨**: 무조건 1개 + 30% 확률로 1개 더 (`RAID.drop2`, 쓰러져도 같음). 응답 `raid.skins` 목록
- **레이드 모집 창** `raidSheet` (건물 창 틀, 색 `BC.raid`): 드래곤 머리 그림 아이콘, 남은 시간 고리, 참여 인원·보너스(6초마다 `/api/raid`), 보상 칸 3개. '나중에'로 닫아도 위쪽 빨간 칩 `#raidChip`(남은 시간·인원)으로 다시 열림. 🐉 아이콘(game-icons `dragon`)은 빨간 드래곤 얼굴로 새로 그림
- **자리 비움 = 사냥 + 마을 일 반반**: 마을에서 화면을 닫아도 효율 50% 중 절반은 `offlineHuntAway`(사냥 1시간 어림값: 경험치 `huntIdleExp/.7`, 골드 `(1500×레벨+8000)×.55`, 처치 = 경험치 ÷ 그 레벨 사냥터 몬스터 평균 경험치 `fieldMonExp`, 2026-11-19), 절반은 `offlineLife`. 결과 창 경험치도 사냥·마을 일로 나눠 보임. 응답 `away.hunt`

- **집·빌라·나무·포탈 새 그림** (2026-11-18): 배경이 이미 투명한 그림은 town-art.py `keep_rgba`로 그대로 씀
  - 집 4 + 빌라 4: `건물_집.png` · `건물_빌라_리뉴얼.png` + 사용자가 그린 지붕 마스킹(`건물_집_지붕색마스킹.png`, `건물_빌라_지붕색 마스킹.png`, 빨간 칸 = 지붕) → 그 칸만 `house-N-roof`로 떼어 지붕 색을 곱함
  - 나무 5종 새 그림: 밑동이 그림 맨 아래(발 `h * .985`), 그림자는 코드가 그림
  - **사냥터 포탈** `건물_사냥터 포탈.png` → `portal.webp` + 파란 소용돌이 칸만 뗀 `portal-hole.webp` (town-art.py 8번, 칸 위치 `PORTAL_HOLE`). game.html `drawPortal` → `portalSwirl`: 가운데 원판을 돌리고(가장자리는 흐리게 섞음) 나선 빛 줄기 3개 · 빨려 드는 빛 알갱이 · 맥박 빛을 얹은 뒤 소용돌이 모양대로 자름. 문 밖으로 새는 빛 + 떠오르는 알갱이. 크기 `PORTAL_W` 92px, 누르는 범위 `portalBox()`
  - 그림 바깥 라인 정리 도구: `python scripts/img-export/clean-edge.py "원본.png" "저장.png"` (떨어진 점·회색 번짐 지우기, 가장자리 다듬기. 원본은 그대로)
- 소원 분수 쿨타임 10분 → **5분** (`WISH.cd`, 2026-11-18)
- **분수 새 그림** (2026-11-18): `내 디자인/건물_분수.png` → town-art.py 10번 → `fountain.webp` + 물 칸만 뗀 `fountain-water.webp`. game.html `drawFountain0`: 검은 테두리(inkImage) + 물 안에만 물결·반짝임(`FWC`에 그린 뒤 물 칸 모양으로 오림) + 물기둥·물줄기 6개·물방울(`FDROP`). 크기 `FOUNT_W`, 옛 코드 그림은 `drawFountainOld`
- 머리 위 아이콘 말풍선 `icoBubble(x, y, 아이콘)` (2026-11-19): 분수를 빌 수 있으면 🪙 · 벌목소 🪵 / 채석장 🪨 쌓인 자원이 꽉 참 · 마을회관 🏠 임대 수입이 꽉 참 (`bFull`). 채석장도 굴뚝 연기 (`CHIMNEY.quarry`, 그림 왼쪽 굴뚝)
- 마을 Z 검 휘두르기: `swing`은 마을 update에서 줄임(예전엔 안 줄어서 칼이 머리 위에 멈춰 있었음), 마을은 0.3초(`swMax`)
- 물고기 그림자 판정 후하게: 거리 1.7 → 2.8칸(`FSHADOW.range`), 찌 자리 + 누른 자리(`q`, 찌에서 5칸 안), 지금·3초 전·6초 전 위치 모두 확인
- **소원 분수 창** (2026-11-18): 건물 창 틀(`bsOpen`, id `fountain`, 색 `BC.fountain`)로 바꿈. 결과 → 분수 상태(남은 시간 막대·지금까지 빈 횟수) → 지금 버프 → 나올 확률 막대(`WISH_TABLE`에서 계산) → 도움말 → 아래 고정 버튼. 쿨타임·버프가 있으면 1초마다 다시 그림
- **나무·바위 고르기 표시** (2026-11-18): 마우스를 올리면 살짝 커지고(`n.hv`, 최대 +9%) 옅은 하늘색 빛, 누르면(그리고 캐는 동안) 둘레에 하늘색 테두리 (`S.hover`, `S.pick`, `nodePicked`, `blitGlow`). 찾기는 `nodeAtW` 하나로 누르기·마우스 같이
  - 건물·집·포탈·분수도 같음 (`hoverAt`, `hoverWrap`, `glowSp`, `picked`): 누른 것은 1.5초 + 그 창이 열려 있는 동안 테두리. 커지는 비율 `HV_UP` (나무·바위 4.5%, 큰 것 2%)
- 가입 화면 '비밀번호는 아무도 볼 수 없어요' 안내 `#pwSafe` (가입 탭에서만). 실제로 비밀번호는 PBKDF2 해시로만 저장되고 기록·로그에도 안 남음 → 관리자도 못 봄 (임시 비밀번호 발급은 새 비밀번호를 만드는 것)

- **가입 안내 동의** (2026-11-18): 가입 탭에 '가입 전에 알아 두세요'(수익 없는 개인 팬 게임 · 패치로 언제든 바뀌거나 초기화 · 혼자 운영해서 미흡할 수 있음) + 필수 체크 `#agree`. 서버 `/api/signup`도 `agree === TERMS_VER`가 아니면 거절, `activity`에 '안내 동의 날짜'로 남김. 안내 내용을 바꾸면 game.html과 index.js의 `TERMS_VER`를 같이 올리기
  - 가입 화면 정리: 규칙은 작은 꼬리표(`.rules.chips`), 비밀번호 보기 눈 버튼(`.eye`), '한 번 더'는 같아요/달라요 표시, 비밀번호 안심 안내는 접기(`details#pwSafe`), 다 채우기 전엔 가입 버튼 흐리게(`.wait`)

### 오우거 레이드 (30분마다) — 2026-11-18
- 레이드가 **30분마다**: ~~정각 = 레드 드래곤, 30분 = 👹 오우거~~ → 2026-11-22부터 세 보스 중 무작위 (아래 '서리 해골 군주') (`RAID.every` 1800초, `raidBossOf(start)`, `RAID_BOSS[id]` = {n, obj, i, set, at}). 관리자가 연 레이드는 `{boss}`로 고른 보스
  - 서버 raid.js가 레이드마다 `boss`를 저장, `/state`는 `boss`(모집 중)·`rboss`(진행 중), `/api/raid/join`·`claim`도 `boss`를 줌. 보상 스킨은 그 보스 세트에서
- 오우거 공격 (`raidPattern(start, 'ogre')`): 💥 내려찍기 slam(큰 원 1~2개) · 🪨 바위 던지기 rock(작은 원 3~5개, 손에서 포물선으로 날아옴) · 몽둥이 휘두르기 swing(앞쪽 부채꼴 `OGRE_SWING`) · 포효. 피해 `RAID_HIT`
- 그림: `내 디자인/오우거_다리·몸통·오른팔·왼팔·머리.png` + `배경_오우거.png` → town-art.py 9번 → `og-leg/body/rarm/larm/head.webp`(절반 크기), `ogre-bg.webp`, meta `ogre`(판 좌표). game.html `drawOgre` (`OPART`, 오른팔은 어깨 `OSHOULDER` 기준으로 공격 예고 동안 치켜들고 칠 때 내려침, 예고 중 눈이 붉게). 배경 화로 불빛·불티는 `ogreAmbient`
- 오우거 스킨 (템플릿 `char/hat_guide_오우거.png`, `char/suit-front_guide_오우거.png`, `weapon/*_guide_오우거.png`) → `og-hat/suit/sword/bow/staff.webp`, meta `og` → game.html `OGS`. id는 모두 `ogre` (HATS·SUITS·WSKINS, `raid: 'ogre'`)
- 수확한 작물 자랑도 다른 사람에게 보임: 실시간 `{t:'crop', id, g, big}` (town.js가 `CROP_BY`로 확인 → `cid`). 머리 위 크기는 작물 최대 64px · 물고기 최대 300px (`drawBrag`)
- **이름표** (2026-11-20): 8px 위로 (`nameTag`의 oy +8, 큰 모자가 안 가리게). **배경색 고르기**: 닉네임 창(✏️) → 이름표 색 (`TAG_COLORS` 15색, '' = 기본, 저장 `life.tagc`, 서버 `/api/tagc`, town.js `lookRow`의 `tagc` → 다른 사람에게도 보임)
- **레이드 세트 이펙트** (2026-11-20): 모자·눈·의상 + **지금 클래스 무기** 스킨 4개 중 **3개 이상**이 그 레이드 세트면 캐릭터 뒤에 은은히 빛나는 문양 — 드래곤 붉게 · 오우거 초록 (`RAID_FX`, `raidFxOf`, `setAura`, drawChar 맨 앞). 그림 `내 디자인/이펙트_드래곤 세트.png`·`이펙트_오우거 세트.png`(검은 바탕 흰 그림, 정사각 판 그대로 · 아래 고리 = 발, 세로 86%) → town-art.py 14번 → `fx-dragon/fx-ogre.webp`
- **스킨 세트 이펙트** (2026-11-21): 낚시왕 · 농사왕 · 마법소녀 · 사냥왕 · 사이버 전사(하늘색 네온)도 같은 규칙(모자·눈·의상·지금 클래스 무기 중 3개)으로 등 뒤 문양. `RAID_FX`에 한 줄씩 (키 = 스킨 id, 색 3개 + glow, 크기 배율 `s`: 낚시왕 .86 · 농사왕·마법소녀·사냥왕·사이버 .7). 그림 `내 디자인/이펙트_낚시왕.png` 등 → town-art.py 14번 → `fx-fishking/farmking/magic/huntking.webp`. 새 세트 이펙트도 RAID_FX 한 줄 + ART_N + town-art.py 목록
- 오우거 눈 스킨 `eye:ogre` 추가 (레이드 세트 6부위)
- 스킨샵 레이드 탭은 보스별로 나눠 보임. 치트 탭: '👕 모든 스킨 받기' + '⭐ 레이드 스킨 최고 레벨'(`rskmax`: 모든 레이드 스킨 Lv10)

### 마법소녀 스킨 세트 — 2026-11-18
- 템플릿 틀(`char/hat·suit-front·eyes_guide_마법소녀.png`, `weapon/sword·bow·staff_guide_마법소녀.png`) → town-art.py `tpl_set('마법소녀', 'mg')` → `mg-*.webp`, meta `mg` → game.html `MGS`
- 스킨샵에서 팖 (id 모두 `magic`): 💗 마법소녀 왕관 25,000 · 반짝 마법 눈 15,000 · 드레스 30,000 · 하트 날개 검/꽃 날개 활/달빛 요술봉 각 20,000
- 모자를 써도 헤어 보이기 체크 (캐릭터창 → 스킨 → 모자 위, 기본 켬): `characters.hat_hair`(`0014_hat_hair.sql`), 화면 `me.hatHair`, 서버 `/api/character {hatHair}`, town.js `lookRow`
- 서 있을 때 활·지팡이를 바깥으로 기울여 듦 (drawChar `tilt`: 활 .8 · 지팡이 .75, 공격할 땐 예전 그대로)
- **스킨샵 값 평균화** (2026-11-18): 파는 스킨은 모두 10,000 이상. 10k ≈ 효과 3점 · 15k ≈ 4점 · 20k ≈ 5점 · 25k ≈ 6점 · 30k ≈ 7점 (공격·경험치·골드·체력·방어 1% = 1점, 치명타 1%p = 1.5점, 생활 효과는 절반). 새 스킨도 이 표대로
- 템플릿 세트 그림은 `TSK = {스킨 id: [그림 앞글자, 위치표]}` 하나로 모자·의상·눈·무기 모두 그림 (새 세트는 여기에 한 줄 + ART_N). 헤어는 '모자를 써도 헤어 보이기' 체크로만 정함 (`HAT_NOHAIR`는 비워 둠, 마법소녀 왕관도 체크가 켜져 있으면 헤어가 보임)
- 그림 눈은 깜빡일 때 같은 그림을 위아래로 납작하게 (기본 눈으로 바뀌지 않게)
- **낚시왕 세트** (2026-11-19): 템플릿 `*_guide_낚시왕.png` → town-art.py `tpl_set('낚시왕', 'fk')` → `fk-*.webp`, game.html `FKS` (TSK의 `fishking`). id 모두 `fishking`, 스킨에 `fk: 1` (스킨샵에서 안 팖, 서버 `/api/skin`도 거절)
  - 받는 곳: 낚시점 → 👑 낚시왕 탭 (`fishKing`, 탭 `FS_TABS`). 물고기(`life.cnt.fish`) 50마리마다 한 부위, **받기**를 눌러야 받음. 순서 `FISH_KING.keys` = 모자 → 의상 → 눈 → 검 → 활 → 지팡이 (game-rules.js)
  - 서버 `/api/fish/king`: 아직 없는 첫 부위를 찾아 (순서 번호 + 1) × 50마리면 `hats`에 넣음. 따로 저장하는 값 없음
  - 낚아서 50의 배수가 되면 토스트로 알려 줌 (`fishShow`)
- **채굴왕 세트** (2026-11-19): 같은 방식. 템플릿 `*_guide_채굴왕.png` → `tpl_set('채굴왕', 'mk')` → `mk-*.webp`, game.html `MKS`. id `mineking`
  - 채석장 창 → ⛏️ 채굴왕 탭 (`workSheet` → `kingSheet`). **손으로 캔 석재(`life.cnt.stone`) 100개마다** (바위 하나에 1~3개, 알바가 모은 건 안 셈)
  - 두 세트 공통: game-rules.js `KINGS = { fish, mine }`, `kingNext`, `kingNeed` · 서버 `kingClaim(c, kind)` (`/api/fish/king`, `/api/mine/king`) · 화면 `kingSheet(b, keep, K, 탭, 돌아갈 창, 주소, 아래 버튼)`
  - 새 '왕' 세트를 만들면: KINGS에 한 줄 + 스킨 6개(`fk: 1`) + tpl_set 한 줄 + TSK·ART_N + 그 건물 창에 탭

### 점프 · Z 공격 (PC 키) — 2026-11-18
- **C 점프**, 공중에서 C 한 번 더 = **더블 점프**. 화살표를 누른 채 C면 그쪽으로 뜀 (공중 속도 `JUMP.air` 1.3배). 숫자 `JUMP = {v1, v2, g, air}` (game.html)
  - 높이 `c.jz`, 횟수 `c.jn`, `jumpTick`(update 맨 앞, 마을·사냥터·레이드 모두). drawChar가 jz만큼 올려 그리고 그림자는 바닥에 작게, 이름표도 같이 올라감
  - **더블 점프 중(`c.jfly`)에는 건물·나무·물을 넘어감** (지도 안에서만, `inScene`). 그리기 순서도 건물보다 앞. 막힌 곳에 내리면 가장 가까운 빈 곳으로 (`jumpTick`)
  - 실시간 `{t:'jmp', n}` (town.js, 0.12초에 1번). 날고 있는 사람의 `go`는 길 찾기 없이 일직선 (`netMove`)
- **Z 공격**: 마을은 바라보는 방향(`me.fdir`, 화살표·걷는 방향. `me.face`는 얼굴색이라 쓰면 안 됨)으로 검 베기 자국 · 화살 · 마법 구슬 (`townAtk`, `TATK`, `drawTownAtk`, 보여 주기만). 실시간 `{t:'atk', a}` (0.28초에 1번)
  - 사냥터(`huntZ`): 가장 가까운 몬스터를 목표로 → 쿨타임 찬 스킬이 있으면 스킬 칸 순서대로 → 없으면 바로 기본 공격 (공격 간격의 55%가 지나야), 멀면 다가감. 꾹 누르면 계속. 레이드에서는 안 씀
  - 서버 사냥 계산은 그대로 (화면 전투는 보여 주기)
- 휴대폰(터치 화면)은 오른쪽 아래 **점프·공격 버튼** (touchstart preventDefault로 두 번 눌러 확대 막음, html·body `overscroll-behavior: none`) (`#actPad`, 2026-11-19): 아래 창 바로 위(`--padb`, `padPos`), 공격 아이콘은 클래스 무기(`padIcon`), 사냥터에서는 공격 꾹 누르면 계속, 레이드에서는 공격 버튼 숨김, 창이 열리면 숨김. PC(마우스)에는 안 보임
- **벌목·채광 손맛** (2026-11-18): 0.5초 박자(`CHOP`, 첫 타 0.35초)에 맞춰 천천히 들었다 팍 내려찍음 (`chopPose` → `me.toolW`). 타격 순간(`chopHit`): 소리 · 아주 작은 화면 흔들림(`S.tshake`, render의 `tk`) · 맞은 자리 번쩍 + 나무 부스러기·잎 / 돌가루·불꽃 (`TP`, `drawTP`) · 나무/바위가 툭 흔들림(`n.hitAt`)
- **움직임 기록 · 재생** (2026-11-18, 예측 방식은 순간이동이 생겨서 버림): 마을에서 내 실제 자리 + 점프 높이 + 건물 위 여부를 0.1초마다 적어 0.25초마다 `{t:'mv', p:[[시각ms, x, y, 높이, 1/0], …]}`로 보냄 (`netTrack`, 바닥 누르기·화살표·점프 모두). 걸어가기 시작할 때의 'go'는 더 안 보냄 (순간 이동 `netGo`만)
  - 다른 화면은 `netRecv`로 상대 시계를 맞춰 `p.buf`에 쌓고 `netPlay`가 **`NET_DELAY` 450ms 늦게** 기록 사이를 이어 그림 (예측 없음, 기록이 끊기면 그 자리에서 기다림). 점프도 기록된 높이 그대로 (`jmp` 메시지는 더 안 보냄)
  - town.js `mv`: 8개까지, 마지막 자리를 기억. 속도 제한 1초 10개(순간 20개)
  - 시험: 같은 컴퓨터에서 node로 움직이는 사람을 보내 보니 늘 0.13~0.44초어치 기록이 미리 와 있었고 끊김 없음
- **창 키보드 조작** (PC): 창(`#modal`)이 열려 있으면 화살표 = 그쪽에서 가장 가까운 버튼(테두리끼리 거리, 비슷하면 화면 순서가 앞인 것. 없으면 순서대로), Enter·스페이스바 = 누르기. 누를 수 있는 것 = 버튼·링크·입력칸 + `cursor: pointer`인 칸 (`uikList`), ✕ 닫기 버튼은 빼기(Esc로 닫음). 고른 것에 진짜 포커스를 옮김(`uikMark`, 테두리는 :focus-visible 하나만, 마우스로 누른 것에서도 이어짐). 창이 다시 그려져도 같은 것을 찾아 이어감(`uikSig`, MutationObserver). 마우스를 움직이면 표시 지움
- **스페이스바** (PC): 가까운 것(1.7칸 안)을 이용 (`spaceTarget` → 고른 대상의 `go()`를 바로 실행. 예전처럼 클릭 판정에 다시 넘기면 앞에 선 주민이 대신 걸렸음). 바라보는 쪽(`me.fdir`)은 14px 가깝게, 등 뒤는 멀게 침. 실행될 대상 위에 작은 'Space' 표시(`drawSpaceHint`, 이름표보다 위, 0.15초마다 다시 고름). 알바·자동 중에는 클릭과 같은 규칙(`tap`). 주민·건물·집·나무·바위·물·분수·포탈·벤치·텃밭·표지판·전광판, 집 안에서는 문
- 가이드(`GUIDE()` 처음 시작)와 시작 안내 '조작' 탭에 C·Z 설명

### 게임 안 확인 창 · 닉네임 바꾸기 — 2026-11-18 배포
- **브라우저 기본 확인 창(confirm) 안 씀** → `await ask('내용', { title, ok, no, danger })` (game.html `closeModal` 바로 위, `.askbox`·`.ask-card`). ← → 고르기, Enter·스페이스바 누르기, Esc·바깥 누르기 = 취소. 새로 확인이 필요하면 꼭 이걸로 (부르는 함수는 async)
- **닉네임 바꾸기**: 왼쪽 캐릭터창 이름 옆 ✏️ (`#nickBtn`, `openNick`) → 새 닉네임 입력(가입과 같은 규칙 꼬리표) → `ask`로 "정말 바꿀 거예요?" → 서버 `/api/nick`
  - **일주일에 한 번** (`users.nick_at`, `migrations/0015_nick_at.sql`, `NICK_GAP`). 기다리는 중이면 창에 다음 날짜가 보임. `/api/me`의 `nickAt`
  - 닉네임이 로그인 아이디라서 **다음 로그인부터 새 닉네임**으로 (비밀번호 그대로). '김치복'은 관리자만, 금칙어·겹침 확인은 가입과 같음. `activity`에 `nick` (예전 → 새)
  - 마을: `toRooms({act:'nick'})` → town.js가 `a.n`을 바꾸고 `{t:'nick', id, n}` → 다른 사람 화면 이름표 바로 바뀜. 랭킹 기억(`RANK_MEM`) 비움

### 자리 비움 줄임 — 2026-11-19 배포
- 화면을 닫은 동안 최대 8 → **4시간** (`HUNT.offlineMax`), **경험치만 효율 10%** (`HUNT.offlineExp`, 골드·자원은 `offlineEff` 50% 그대로). 경험치 배율 `OFF_XP()` = .1/.5 → `offlineLife`·`offlineHuntAway`, hunt.js `settle`은 닫은 몫(`offLeft`)을 먼저 계산하며 `reward(…, xm)`
- 시험(4시간 비움): Lv10 +5업 · Lv23 +2업 · Lv40 +1업 (예전 8시간·50%: 19 · 16 · 12업)
- 자리 비움 창의 효율·최대 시간 설명은 글 대신 **i 아이콘** (`itip(설명)` → 누르면 창 밖에 말풍선 `.itip-pop`, `itipShow`). 다른 곳에도 긴 설명은 이걸로
- 굴뚝 연기 (2026-11-19): 카페·대장간·벌목소·낚시점·스킨샵. `CHIMNEY[건물 id] = [그림 x 비율, y 비율, 색]` (그림을 바꾸면 굴뚝 구멍 자리를 다시 재기), `drawSmoke`(부드러운 연기 덩이 11개가 올라가며 커지고 바람에 흩어짐), 그림 자리 `bImgRect`
- ~~타운 집 자리 규칙~~ → 아래 치복동으로 바뀜
- 더블 점프 `JUMP.v2` 390 · 공중 속도 `air2` 1.65 (2026-11-19, 조금 낮고 멀리) → 2026-11-21 체공 시간 줄임: 2단 중에는 중력 `JUMP.g2` 1450 (1단 g 1000 그대로), `v2` 430
- 더블 점프 중 방향 바꾸기 약간 힘들게 (2026-11-21): 공중 속도 `me.av`가 원하는 쪽으로 조금씩 따라감 (`airStep`, `AIR_TURN` 4, 클수록 쉽게 꺾임). 키를 떼도 조금 미끄러짐. 바라보는 쪽(`me.dir`)은 방향키대로 바로 바뀜 (사용자 요청). 마을 `steerTick` · 사냥터 수동 전투 · 레이드에 적용 (빙고는 그대로)
- 마을회관 '다음 단계' 옆 i 아이콘 = 모든 집 단계 금액 (`houseTierTip`)
- 건물 9곳 + 텃밭 새 그림 (2026-11-19, 배경 투명) → town-art.py 1·2번이 `keep_rgba`로 읽음. 텃밭 그림은 예전과 같은 픽셀이라 고랑 위치 그대로

### 치복동 · 무한의 탑 · 김치볶음밥 전문점 — 2026-11-19 배포
- **새 건물 2곳 (내용은 "준비 중")**: 🗼 무한의 탑 `tower` (69,24, 사냥터 포탈 위쪽) · 🍳 김치볶음밥 전문점 `kfr` (52,29, 스킨샵과 대장간 사이). `BUILDINGS`에 `soon: 1` → `openBuilding`이 `soonSheet`(글은 `SOON`). 그림 `b-tower`, `b-kfr` (town-art.py 1번). 탑 그림 배율 `BSC.tower` .62
  - **공사중 표지판** (2026-11-20): `soon: 1` 건물 문 앞 가운데에 사용자 그림 `내 디자인/공사중.png` → town-art.py 13번 → `soon-sign.webp` (`drawSoon`, `soonAt`, `SOON_W`). 준비가 끝나 `soon`을 빼면 표지판도 사라짐
  - game-map.js **11번**(맨 마지막)에서 추가 + 길 2개. 사냥터 포탈은 (74, 37.6)으로 옮김 (`PORTAL`, `BACK`)
- **치복동 A동** (`assets/js/game-dong.js`, 46×34칸, 화면·서버 같이 씀): 집은 이제 여기에만 지음. 서쪽 숲, 북동쪽 호수 공원(`LAKE`, 벤치 `DBENCH`), 남쪽 가운데 타운으로 가는 포탈 `DGATE`. 꾸밈 나무 `DTREES`(못 캠, 집 아래 깔리면 `off`)
  - 집 자리 `canHouseD`: 붙여 짓기 OK, 나무 위 OK. 공원·길·물가·포탈 앞마당·가장자리 X
  - 타운 쪽 입구: 🏡 치복동 포탈 `DPORTAL` (41.4, 47.4, 그림 `A동 포탈.png` → town-art.py 12번 `dportal` + 소용돌이 `dportal-hole`)
  - 화면: `me.room` = 0 타운 · **-1 치복동(`DONG`)** · 양수 = 그 사람 집 안. `sceneOf`, `DONGS`(길 막힘 = `dSolid` + 집 `HB`), `renderDong`, `enterDong`, `toTown`, `useGate`/`drawGate`(`GATE_T` 타운 → 치복동, `GATE_D` 치복동 → 타운). 치복동 바닥은 처음 들어갈 때 그림 (`dongPaint`)
  - `paintGround(step, M)`: M = `MAP_T`(타운) / `MAP_D`(치복동). 무늬 개수는 넓이에 맞춰 `AK`배 (안 그러면 작은 지도가 빽빽하고 지저분함)
  - 치복동은 지도가 작아서 확대 하한을 둠 (지도 밖이 안 보이게)
  - 마을회관 → 자리 고르기 → 치복동 지도가 열리며 고름 (`startPlace`). 타운에서는 집을 안 그림
  - 자리 고르는 동안(2026-11-20): 캐릭터는 멈추고 **카메라만** 움직임. 끌기(휴대폰·마우스) · 화살표로 둘러보고 누르면 자리 선택 (`S.place.cam`, `placeCam`, pointermove·steerTick 맨 앞). 짓기·취소하면 다시 캐릭터를 따라감
  - 서버: `/api/house/build`가 `canHouseD`. 예전 타운 집(`life.house.d` 없음)은 처음 한 번 **무료**로 다시 놓음 → `d: 1`. town.js `room`은 -1 허용
  - 배포 때 원격 `houses` 표에서 김치복 집(타운에 있던 유일한 집)을 지움. 집 단계(`life.house.lv`)는 그대로라 무료로 다시 놓으면 됨
- 주의: 한 줄에 주석을 붙일 때 그 뒤 코드까지 주석이 되지 않게 (2026-11-19 `g.scale(GK, GK)`가 주석 뒤로 밀려 바닥이 작게 그려진 적 있음)

### 지붕 위에 서기 · 낚시 취소 · 알바 값 — 2026-11-19
- **지붕 위에 서기**: 더블 점프로 건물(타운)·집(치복동) 위에 내려오면 지붕에 섬 (`roofList`, `roofAt`, `inRoof`, `me.roof = {x0,x1,y0,y1 발 범위, h 지붕 높이 = 그림 높이 40%}`). 지붕 위에서 jz = h, jfly = true
  - 화살표·지붕 누르기로 지붕 위를 걸음 (tap 맨 앞: 누른 자리 + h = 발 자리). 가장자리 밖으로 나가면 떨어짐(jumpTick). 지붕 밖을 누르거나 walkTo를 부르면 그쪽 땅으로 뛰어내린 뒤 걸어감 (`roofHop`, `me.hop`, `me.afterLand`)
  - 지붕 위·공중에서는 서버 위치 저장 안 함 (`savePos`). 실시간 mv의 다섯째 값: 0 땅 · 1 공중 · 2 이상 = 지붕 위(2 + 높이) → 다른 화면 `p.rz`(그림자 자리). town.js가 그 값을 그대로 넘김
  - 주의: 타운에서 `me.room`은 0이 아니라 undefined일 수 있음 → `!me.room`으로 확인
- **손 낚시 = 던지기 + 당기기**: `/api/fish/hand`는 던진 자리·시각만 `life.fcast`에 기억하고 `wait`를 줌 → 화면이 기다린 뒤 `/api/fish/reel`이 결과를 정함 (`fishCast`, `fishReel`, `fishOnce`). 기다리는 동안 자리를 떠나면(낚싯대가 거둬지면) 화면이 `/api/fish/cancel` → 안 낚임. 30초 넘게 안 당기면 놓침
- **알바 고용 값**: 골드 `hireGold(k)` = 1,500 × 2.4^(k−1) (1,500 → 3,600 → 8,600 → 20,700 → 49,800), 목재 20×k² · 석재 15×k²

### 사냥터 수동 전투 — 2026-11-19
- 현황판 '🎮 수동 전투' 체크 (`#hbMan`, `setManual`). 사냥터에 들어갈 때는 늘 자동 전투
- 수동: PC 화살표(WASD) 이동 · Z 공격(쿨타임 찬 스킬 먼저, 멀면 허공에 휘두르기만) · C 점프 / 휴대폰 끌어서 이동 · 몬스터 누르면 다가가서 공격(`HT.mt`) · 바닥 누르면 그리로(`HT.mgo`). 움직임은 `manualHunt` (updateHunt에서 자동 AI 대신)
- **1분(`MAN_IDLE`) 동안 아무 조작이 없으면 자동 전투로** 돌아감. 15초 남으면 현황판에 'N초 뒤 자동 전투'
- 자동 전투 중에는 이동·점프·Z·누르기가 막히고 안내 토스트(`autoHint`, 4초에 한 번)
- 화면 전투는 보여 주기용이라 보상은 수동·자동 같음 (서버 hunt.js 계산)

### 낚시 대개편 — 2026-11-20
- 원본 규칙: `텍스쳐 템플릿/내 디자인/물고기/낚시게임_최종규칙.txt` + `낚시게임_최종밸런스표.xlsx` (사용자가 만든 것. 숫자를 바꿀 땐 이 두 파일 기준)
- 물고기 69종(민물 32 · 바다 37, 등급 일반·희귀·전설) 표는 **`assets/js/game-fish.js`** — `python scripts/img-export/fish-art.py`가 엑셀에서 자동으로 만듦 (손으로 고치지 말 것). 같은 스크립트가 물고기 그림 → `assets/img/fish/f번호.webp`, 랭킹판 그림 → `assets/img/town/b-fishrank.webp`
  - 그림 없는 7종(날치·초롱아귀·아귀·개복치·청새치·대왕문어·산갈치)은 아이콘으로 보임. 그림을 `물고기/물고기_00NN_이름.png`로 넣고 스크립트를 다시 돌리면 됨
- game-rules.js: `FISH_LIST, FISH_BY, RODS(10단계), BAITS(10단계), fishPool, rollFish(rod, bait, sea), fishPrice, fishHit`. 저장은 예전처럼 `life.fish.rod/bait` = 0~9 (화면 Lv = +1, 예전 단계 그대로 이어짐)
  - 순서: 낚을 확률(낚싯대, + fishZ 효과, 최대 99%) → 등급(미끼, 후보 있는 등급끼리 다시 100%) → 어종(엑셀 가중치) → 크기 균등 [최소, min(최대, 낚싯대 한도)] → 값 = 기본가 × (0.5 + 크기 비율), 전설 최소 1만, 최대 1천만. 시험 계산이 규칙 문서 10번 기대값과 맞음
  - 물고기 값 효과 = `fishP + fishC` (fishC 이름도 '물고기 값'으로)
- 물고기·작물 그림 외곽선 두껍게 (2026-11-20): 창 그림 `#fink` 반지름 2.3, 머리 위 3.2, 낚싯줄 끝 2.8, 뱃지 3.4
- 낚시 중 순간이동·방 이동이면 낚싯대를 바로 거둠 (`rodOut`이 던진 자리 `ox, oy, rm`을 기억 → `rodTick`이 2칸 넘게 떨어지면 취소, `teleport`도 거둠)
- **물고기 가방** `life.fbag = [{k, id, len, p(팔 값), at}]` 최대 50 (`FISH_BAG`). 꽉 차면 던지기 거절. `life.fsell = {normal, rare, legend}` = 낚자마자 팔기
  - 서버 `/api/fish/sell {ks, want}`(want = 확인 창의 합계, 다르면 거절), `/api/fish/autosell {g}`, `/api/fish/shop`은 **골드**
- 낚시점 탭: 💰 팔기(`fishSell`: 카드 눌러 여러 마리 고르기 · 등급 버튼 · `ask` 확인) / 🛒 낚싯대·미끼 / 📖 도감(`fishDex`, `cnt.fc_물고기id`로 낚은 수) / 👑 낚시왕. 캐릭터창 → 가방에도 물고기 가방이 보임(보기만)
- **🏆 낚시 랭킹판** 건물 `fishrank` (game-map.js 12번, 낚시점 오른쪽 (19,25)). 창 `fishRankSheet` (제일 비싼 · 제일 큰 · 제일 많이). 강가 표지판·바로가기 '강'(`openFishing`)도 이 창. 🏆 랭킹 창에 '🎣 많이 낚은'(`fishn`) 추가
- **전설 물고기 칭호** 13개: `lf_물고기id` (그룹 '전설 물고기', 이름 '○○을/를 낚은', 비쌀수록 효과 큼) + '수산 시장의 큰손인'(1,000마리 팔기). 전설을 낚으면 축하 창 `legendPop`
- **낚시 코인(🐚) 없앰**: 남은 코인은 서버 `play()`가 1개 = 100골드로 바꿔 줌(`FISH_COIN_GOLD`, 응답 `fishCoin` → 토스트). 도장·주간 상자·자리 비움의 낚시 코인은 골드로, 주민 임무·분수 코인은 텃밭 코인만
- 다른 사람 화면의 낚은 물고기: 실시간 `fish s:2`에 `id`, town.js가 `FISH_BY`로 확인 → `fid`

### 낚시 다듬기 · 도감 센터 · 오우거 새 패턴 · 김참치 — 2026-11-20
- **미끼 전설 확률은 엑셀의 절반** (2026-11-20 사용자 요청, 최대 0.5%): game-rules.js `BAITS`는 손으로 고친 값이라 엑셀 그대로 다시 만들지 말 것
- 낚시 시간: 입질까지 4~9초, 쿨타임 3초 (`FISHING`). 낚시 횟수 `cnt.cast` (`fishCasts(cnt)`, 예전 계정은 물고기 수로 대신). 서버 `fishReel`이 셈
- 낚싯대·미끼를 사려면 낚시 횟수 필요: `RODS`·`BAITS` 줄 맨 끝 칸(필요 횟수), 값도 새로 (`FISH_SHOP.*.need`). 서버 `/api/fish/shop`이 확인. 낚시점 줄의 단계 막대는 없앰, '지금 장비로 만나는 등급' 옆 i = 모든 단계 표 (`fishLvTip`)
- **낚은 물고기 들고 있기**: 낚으면 머리 위에 그 물고기를 들고 있음 (`c.brag`, `bragFish`, `drawBrag`). 움직이거나 다시 던지면 내려놓음. 가방의 물고기를 누르면 🙌 자랑하기 → 실시간 `{t:'fish', s:4}` (town.js가 `s:2`처럼 확인)
- **낚시왕 세트 조건**: 부위마다 다른 목표 (`KINGS.fish.goals`: 50마리 · 낚시 300번 · 희귀 15 · 도감 25종 · 대어 30 · 전설 1), 순서 상관없이 달성한 것부터 받기 (`kingGoal`, `kingReady`, 서버 `kingClaim(c, kind, b)`의 `b.k`). 채굴왕은 예전처럼 순서대로
- **📖 도감 센터** `dex` (15,35 가챠센터 서쪽, game-map.js 13번, 그림 `b-dex`). 가챠센터는 7×4칸으로 줄여 (24,32)로 옮김 (15번): 탭 칭호 / 뱃지 / 물고기 / 스킨 (`dexSheet`, `goDex(tab)`, 왼쪽 캐릭터창 칭호를 눌러도 열림). 칭호·뱃지 바꾸기는 여기서
  - 물고기·스킨 도감: 5개 모을 때마다 효과 (`DEX_STEP`, `DEX_FX`, `dexFx` → `statFx`). 스킨 도감 대상 `DEX_SKINS()`
  - **2026-11-21 스킨 도감 개편**: 개수로 세는 건 스킨샵 낱개 스킨만 (값 > 0, 레이드·보상(`fk`)·테마 id 빼고 = 47개, 마법소녀·사이버 전사는 일반 스킨이라 여기 들어감, `DEX_FX.skin`은 getter라 스킨 수 ÷ 5만큼 단계가 저절로 늘어남, 효과는 `SKIN_DEX_CYCLE` 되풀이. **스킨 도감·테마 효과에 경험치는 넣지 않음** (사용자 결정)). 6부위 세트는 **테마** `SKIN_THEMES` (id·이름·얻는 곳·효과, 효과는 임시): 6부위(`themeKeys` = kingKeys)를 다 모으면 `dexFx`가 그 효과를 더함. 화면은 도감 센터 → 스킨 맨 위 '테마 스킨' (`trow`, 아이콘 `THEME_I`). 새 테마 세트를 만들면 SKIN_THEMES에 한 줄 + THEME_I
  - **뱃지** (효과 없음, 이름표 왼쪽): 새내기 🍃 · 레드 드래곤/오우거 얼굴(그 레이드 스킨 6개 다 모으면) · 물고기마다 하나(한 번 낚으면). `BADGES`, `hasBadge`, 그림 `drawBadge`. 저장 `life.badge`, 서버 `/api/badge`, town.js `lookRow`의 `badge`
- 낚시터 표지판 삭제 (FSIGN은 안 그림). 벤치 새 그림 `bench.webp` (town-art.py 13번). 물고기 그림에도 검은 테두리 (`inkImage`, `.fpic` drop-shadow)
- 레이드 이동·더블 점프 속도를 마을과 같게
- **오우거 새 패턴** (`raidPattern(…, 'ogre')`): 땅울림 quake(도넛 두 겹) · 돌진 charge(세로 줄) · 회오리 spin(맵 전체, 초록 안전 원 2~3개만 안전). **보스 등장 연출** `raidIntro` (그림자 → 위에서 떨어짐 → 흔들림·포효·"○○ 등장!")
- 마을 배경 음악 = `assets/audio/town.mp3` (원본 `내 디자인/배경음/치복 온라인.mp3`). game-sound.js `FILES` (mp3 파일을 bgmBus로, 화면 숨기면 멈춤)
- **채광소 → 채석장** 이름 전체 변경 (바로가기 '채석')
- 그루터기·돌 흔적(캔 뒤)은 지나갈 수 있음 (`TOWN.bad`의 `NODE_AT`, 서버 `walkSolid`). 전광판 뒤 2줄 막음 (game-map.js 14번)
- 전광판: 왼쪽 아이콘 = 김치복 프로필(`assets/img/profile.jpg`), 글 '김치복 생방송'
- **🎣 낚시왕 김참치** `KC`: 낚시점 앞에 가만히 서 있는 주민 (말 걸기 없음, 피부 3번, 낚시왕 세트 전부). 9칸 안에 있으면 7~15초마다 낚시 이야기 (`KC_LINES`, `kcTick`, `kcTag`)

- 뱃지는 둥근 바탕 없이 그림만 (검은 테두리), 이름표 왼쪽 26px (`badgeCanvas`)
- 채팅: 보낸 뒤에도 채팅 칸 그대로 (빈 칸 Enter · Esc로 끝)
- 건물 그림 전부 90% (`B_ALL`, 집은 `HOUSE_IW`). 벤치·분수·나무·돌·포탈은 그대로
- **📮 건의 게시판 · 🔰 초보자 가이드** (광장 남쪽, game-map.js 16번, `suggest` (37,37) · `beginner` (41,37), 2×1칸). 그림은 코드로 그린 판(`boardArt`)을 `ART['b-suggest']`에 넣어 그림 건물처럼 씀
  - 건의: 서버 `GET /api/suggest`, `POST /api/suggest {body, priv}`, `POST /api/suggest/del {id}`. D1 `suggestions` (`0016_suggest.sql`). 500글자, 1분에 1개, 하루 5개, 금칙어 검사(scanBad). 비공개는 쓴 사람 + 관리자만 봄. 화면 `suggestSheet` (글쓰기 / 건의 글 탭, 네이버 카페·디스코드 안내)
  - 초보자 가이드 `beginnerSheet`: 처음 할 일 5단계(`BG_STEPS`, '가기' = 바로가기처럼 이동) / 한눈에 보기(`BG_SYS`)
  - 워커 index.js에서 `export const` 숫자를 내보내면 wrangler가 못 켜짐 (export는 함수·클래스만)

- 머리 위 이름표 두 줄 (2026-11-20): 윗줄 `Lv.00` 작게 바탕 없음 / 아랫줄 바탕 안에 뱃지 + 닉네임, 모두 가운데 (`nameTagAt`). 칭호는 그 위
- 캐릭터창 칭호 왼쪽에 뱃지(`#meBadge`, `meBadgeSync`, 누르면 도감 센터 뱃지 탭), 가방의 '최근 일' 칸 없앰
- 닉네임: 띄어쓰기 허용 (가운데 한 칸씩, 띄어쓰기 포함 2~10글자, `nickChecks`). 관리자 채팅 명령어(`/조용 닉네임`)는 띄어쓰기 닉네임을 못 집음
- 건의 게시판·초보자 가이드 그림 = 사용자 그림 (`내 디자인/건물_게시판_건의.png`, `건물_게시판_초보자 가이드.png` → town-art.py 1번 → `b-suggest`, `b-beginner`). 코드 그림 `boardArt`는 못 불러왔을 때만
- town-art.py는 프로젝트 폴더에서 `PYTHONUTF8=1 python scripts/img-export/town-art.py`로 실행 (한글 경로)

### 텃밭 대개편 · 농사왕 · 심어라 · 농사 랭킹판 — 2026-11-20
- 원본 규칙: `텍스쳐 템플릿/내 디자인/작물/텃밭게임_최종개발규칙.txt` + `텃밭게임_최종기획_밸런스.xlsx` (사용자가 만든 것. 숫자를 바꿀 땐 이 두 파일 기준). 위의 예전 텃밭 설명(물 주기·품종·물뿌리개·`cbt-seed`·`S.seed`·`plantall`)은 모두 없어짐
- 작물 40종(일반 24 · 희귀 10 · 전설 6) · 호미 10단계 · 비료 10단계 표는 **`assets/js/game-crop.js`** — `PYTHONUTF8=1 python scripts/img-export/crop-art.py`가 엑셀에서 자동으로 만듦 (손으로 고치지 말 것). 같은 스크립트가 작물 그림 → `assets/img/crop/c번호.webp`, 농사 랭킹판 그림 → `assets/img/town/b-farmrank.webp`
  - 그림 없는 작물: 거대 호박(c33) · 산삼(c34) → 아이콘으로 보임. `작물/작물_NN_이름.png`로 넣고 스크립트를 다시 돌리면 됨
- game-rules.js: `CROP_LIST, CROP_BY, HOES, FERTS, FARM, farmPlots, newFarm, cropPool, cropOdds, cropPrice, rollCrop, isBigCrop, cropW, plotStage, FARM_COIN_GOLD`
  - 씨앗은 **수수께끼 씨앗 하나**(무료·무한). 심는 순간 서버가 작물·무게(삼각분포)·값·다 자라는 시각을 정해 `life.farm.plots[i] = {at, r, id, g, p}`에 저장. 자라는 시간 180초(3분, 2026-11-20 사용자 요청) × (1 − 호미 줄임)
  - **수확 전까지 작물은 비밀**: 서버 `meOut`의 `lifeOut`이 칸을 `{at, r}`만 보냄. 화면은 새싹(0~39%) · 자라는 중 · 수확 가능 세 모습만 (`plotStage`, `cropPlant`)
  - 밭 칸: 처음 6칸, 호미 Lv4 7칸 · Lv7 8칸 · Lv9 9칸 (`farmPlots`). 잠긴 칸은 지도·창에 🔒 호미 LvN
  - 수확 → **작물 가방** `life.farm.bag = [{k, id, g, p, at}]` 최대 200 (`FARM.bag`). 따로 팔아야 골드. 자동 판매·자동 다시 심기 없음
  - 호미·비료는 골드 + **누적 수확 횟수**(`cnt.crops`) 조건, 저장은 `life.farm.hoe/fert` = 0~9 (화면 Lv = +1)
  - 예전 텃밭(`farm.v !== 2`)은 `fixLife`가 새 텃밭으로 바꿈. **텃밭 코인(🌻) 없앰**: 남은 코인은 `play()`가 1개 = 100골드(응답 `farmCoin` → 토스트). 도장(600골드)·주간 상자·자리 비움·주민 임무(골드 +150)·분수(골드 300)도 코인 대신 골드
- 서버 index.js: `/api/farm/plant {i | all}`, `/api/farm/harvest {i | all}`(응답 `got`), `/api/farm/sell {ks, want}`, `/api/farm/shop {k: hoe|fert}`, `/api/farm/king`, `GET /api/farm/rank`. 치트 `farm`(다 자람) · `farmmax`(호미·비료 최고)
- **텃밭 창고 창** (`openFarm`, 탭 `fmTabs`): 🌱 밭(전체 심기·수확 버튼은 2026-11-20 없앰) / 💰 팔기(`farmSell`, 고르기 · 등급 · `ask` 확인) / 🛒 호미·비료(`farmShop`) / 👑 농사왕(`kingSheet` + `KINGS.farm`)
  - 지도 두둑을 직접 누르면 **그 칸 하나씩** 심기 · 수확 (`farmTap`, 사용자 결정 2026-11-20). 창의 빈 칸을 누르면 빈 밭 모두. 자동 생활도 두둑을 하나씩 누름 (`auFarm`)
  - 수확하면 제일 비싼 작물을 머리 위에 들고 있음 (`me.brag.crop`, `drawBrag`), 전설이면 축하 창 `legendCropPop`
  - 그림 도우미: `cropPic`(창), `cropImgC`(캔버스)
- **도감 센터 🌾 작물 탭** (`dexHero('crop')`, 5종마다 `DEX_FX.crop`) · **작물 뱃지** `c_작물id` (한 번 수확하면, `badgeCanvas`가 작물 그림). 수확 수 `cnt.cc_작물id`, 최고 무게 `life.cbest`
- **농사왕 세트** (id `farmking`, `fk: 1`, 스킨샵에서 안 팖): 템플릿 `*_guide_농사왕.png` → town-art.py `tpl_set('농사왕', 'fa')` → `fa-*.webp`, game.html `FAS` (TSK의 `farmking`). 목표 6개(작물 100 · 씨앗 600번 · 희귀 15 · 도감 25종 · 큰 작물 30 · 전설 1)
- **🌾 농사왕 심어라** `SM`: 텃밭 창고 문 왼쪽에 서 있는 주민 (김참치처럼 말 걸기 없음, 농사왕 세트, 9칸 안이면 7~15초마다 `SM_LINES`). `smTick`, `smTag`
- 텃밭 창고 창의 빈 칸을 누르면 빈 밭 모두 심기, 지도 두둑은 하나씩 (사용자 결정)
- 템플릿 세트 의상은 `suitParts`의 case 목록에도 id를 넣어야 몸통이 그려짐 (농사왕을 빠뜨려 몸통이 안 보였던 적 있음)
- 마을 소식의 레이드: `raidGroup`이 같은 보스·같은 30분을 한 줄로 묶음 ('○○님 외 N명이 … 레이드에 성공했어요!')
- 스페이스바 낚시: 4.5칸 안에 물고기 그림자가 있으면 그쪽으로 던짐. 휴대폰은 오른쪽 아래 ✋ **이용** 버튼(`#apUse`) = 스페이스바
- 자동 생활 중이면 머리 위 '🧺 자동 생활 중…' 말풍선 (다른 사람에게도: 실시간 `{t:'au', on}`, `auSync`, town.js `a.au`)
- 대장간: 골드가 되는 칸은 모두 주 버튼(불 켜짐)
- **🏆 농사 랭킹판** `farmrank` (game-map.js **17번**, 텃밭 창고 오른쪽 아래 (67,46) 2×2): 제일 비싼 · 제일 무거운 · 제일 많이 (`farmRankSheet`). D1 `farming` 표 (`migrations/0017_farming.sql`), 수확할 때 `after`로 기록. 계정 초기화 때 같이 지움
- **작물 가방**이 캐릭터창 → 가방에도 보임 (`#cbagList`, 보기만). **수확하자마자 팔기** 등급 체크 = `life.farm.sell` (`/api/farm/autosell`, 텃밭 창고 → 팔기 탭). 바로 팔 등급은 가방이 꽉 차도 수확됨 (`cropFull`)
- 자동 생활: 물고기 가방이 꽉 차면(`bagFull`) 낚시 차례를 건너뛰고, 작물 가방이 꽉 차면(`cropFull`) 텃밭 일을 쉼
- **사냥 중 경험치 막대는 실시간**: `syncBars`가 서버 값 + 화면에서 잡은 만큼(`HT.loc.exp`)을 보여 주고, 레벨이 오를 만큼 모이면 바로 `huntSync`(8초에 한 번까지) → 서버가 진짜 레벨업
- 🏆 랭킹 창(오른쪽 버튼)에서 물고기 탭 3개 뺌 (물고기 순위는 낚시 랭킹판에서). 서버 `fishp/fishl/fishn`은 그대로
- 치트 `lgcrop`(체크: 전설 작물만, 켠 뒤 심는 씨앗부터, `life.lgCrop`)
- 치트 추가: `skmax`(모든 스킬 Lv10) · `fishmax`(낚싯대·미끼 최고) · `lgonly`(체크: 전설 물고기만 + 늘 낚임, `life.lgOnly`)

### 부하 줄이기 · 30명 시험 — 2026-11-20 배포
- 전체 검토 후 고친 것 (서버·실시간·화면)
  - 아이콘 감시(`iconize`)는 body에 하나만 (예전엔 부를 때마다 새로 생겨 1초마다 쌓였음)
  - 레이드 피해 보고: 0.7초 안에 또 오면 무시 (raid.js). `/result`는 '받음'을 안 적음 → 한 번만 받기는 `life.raidGot`이 지킴
  - 실시간 `mv`: 같은 방(`room2`)·사냥 중 아닌 사람에게만 (`room()`), 0.2초에 한 번까지, 저장(serializeAttachment)은 5초에 한 번. 화면은 0.48초마다(자동 생활 0.65초) 보냄, `NET_DELAY` 750
  - 재접속: 시간에 0.5~1.5배 흔들기, 4008은 10초 이상, 30초 넘게 붙어 있었으면 처음부터 (`netRetry`)
  - 낚시: 마지막 던진 시각 `life.fcAt`, 하루 수 `life.fday` → 낚시 기록표는 **낚았을 때만 한 번** 씀(UPSERT). 찌 자리 `p`는 던진 물 칸에서 2칸 안이어야 함
  - 랭킹: 종목에 필요한 표만 이어 붙이고 전체 순위(최대 3000)를 1분 기억, 내 순위도 거기서. 낚시·농사 랭킹판 30초 기억
  - 위치 저장(`/api/move`)이 `life.seen`도 씀 + ver 안 올림. 화면은 100초 안에 다른 저장 요청이 있었으면 `/api/seen` 안 보냄
  - 크론(5분)이 매시 정각 뒤 첫 5분에 오래된 기록 지움: activity 90일 · chronicle 60일 · 끝난 sessions · signups 3일. 색인 `0018_perf.sql`
  - 치지직 → 마을: 3초씩 모아서, 마을이 돌려준 닉네임 목록(30초 기억)에 말한 사람이 없으면 그 채널은 안 깨움. 방송 아닐 때 확인 2분마다
  - 화면: 테두리는 크기별로 한 번 만들어 둠(`outlineOf`, 예전 매 장면 16번), 보스는 휴대폰 8방향 · 판 크기 같으면 다시 안 만듦, 레이드는 화면 밖 사람 안 그림(휴대폰 가까운 25명), 세트 이펙트 빛 미리 구움, 레이드 그림(`ART_RAID`)은 레이드 창·입장 때 불러옴(`loadRaidArt`), 내 능력치 0.4초 기억(`DV`, applyMe·syncMe에서 다시), 창 내용이 같으면 다시 안 만듦(`modalHtml`), 숨겨진 화면은 버전 확인 안 함
- **30명 동시 접속 시험** (내 컴퓨터 wrangler dev, 2026-11-20): 30명 모두 마을 1채널에서 0.48초마다 이동 + 채팅·이모트·10초마다 서버 저장 90초 → 끊김 0, 오류 0, 핑 중간 0ms·최대 12ms, 저장 응답 중간 8ms·95% 13ms. 한 사람이 받는 메시지 초당 약 61개
  - 다시 하려면: 로컬 DB에 user id 1000~1029 시험 계정·세션을 SQL로 넣고(zz빌딩 캐릭터 복사), node로 WebSocket 30개 (`origin: http://localhost:5173`). 끝나면 지우기

### 몬스터 그림 · 이름표 색 자리 · 외곽선 — 2026-11-20
- **몬스터 16종 사용자 그림**: `내 디자인/몬스터_풀쥐, … .png`, `몬스터_바위 골렘, … .png` (4칸 × 2줄 한 판, 배경 투명) → `python scripts/img-export/mon-art.py`(PYTHONUTF8=1)가 이어진 덩어리를 찾아 칸별로 잘라 `assets/img/town/mon-<종류>.webp`
  - 순서: rat hen boar wolf / shroom vine eagle turtle · golem drone guard fixbot / kingboar bear lord boss
  - game.html `MON_IMG`(ART_N에 붙음), `monSprite`가 그림이 있으면 그림(긴 쪽 `MON_SZ` 50, 아래 끝 = 발), 없으면 예전 코드 그림(`MON_ART`). 맞을 때 하얗게 번쩍은 그림 위에 흰색을 덮음. 그림 몬스터는 화난 눈썹(`BROW_Y`)·보스 왕관 안 그림
- **그림 외곽선**: 실루엣(`silOf`)에서 알파 90 아래(옅은 빛·번짐)는 빼고 그림. 창 안 물고기·작물 그림(`.fpic`)은 SVG 필터 `#fink`(같은 규칙)
- 이름표 색 고르기는 **닉네임 창**(✏️, `openNick` → '닉네임 · 이름표')으로 옮김. `renderTagSw(box)`, `pickTagc`
- 이름표 기본 = 하얀 바탕 + 검은 글씨 (관리자도 같음, 🛡️ 표시 없음). 궁수 '뒤로 구르기'는 보호막 방울 대신 '회피' 표시 (HT.shRoll, RD.shRoll). 드래곤 레이드 용암 거품은 가로 전체에\n- 작물 자라는 시간 3분 고정 (`FARM.growMin/growMax` 180), 머리 위 작물 자랑 30~64px

### 사냥터 현황판 · 바깥 색 · 분위기 효과 · 도감 센터 · 신발 색 — 2026-11-20
- 현황판(`#huntBox`, 280px): 머리(이름 · ⏱ 시간 꼬리표 · 접기) → 처치/경험치/골드 3칸 타일 → 스킬 → 보스까지 → 수동 전투 → 물약 '체력 N% 아래면 마시기' + 개수 꼬리표 3칸(`.hb-pots`, 0개면 빨강). CSS는 `/* 2026-11-20 현황판 정리 */`
- 사냥터 바깥 색 = 바닥 그림 가장자리 평균색 × 0.88 (`edgeColor`, `HUNT_EDGE`). 경계는 흐리지 않고 딱 나뉨 (사용자 요청)
- 분위기 효과 `drawAmbient` 새로: 알갱이마다 주기가 있고 한 주기 동안 나타났다 사라짐(`ambCyc`, `fadeIO`), 부드러운 빛 점은 색마다 한 번 그려 둠(`softDot`). 들판 = 구름 그림자·꽃가루·나비, 숲 = 옅은 햇살 3겹·반딧불이·떨어지는 잎, 협곡 = 모래바람 줄기·모래 알갱이·아지랑이, 공장 = 바닥 김·가끔 튀는 불꽃·먼지
- 도감 센터: 칭호 줄 `.dxrow`(이름 · 조건 작은 글씨 · 효과 꼬리표 줄바꿈 · 오른쪽 버튼), 거르기는 알약 버튼 `.dxpills`, 가진 칭호 효과는 한 칸 글(`.dxfx`). 꼬리표가 줄바꿈 안 돼서 창이 옆으로 넘치던 문제 고침
- 의상 스킨을 입으면 신발 색이 의상에 맞춤 (`suitShoe`): 코드 의상은 `SUIT_SHOE` 표, 그림 의상(`SUIT_IMG`)은 그림 아래 40%의 평균색 × 0.62. 신발 장비가 있을 때만 신발이 보임

### 사냥터 바닥 그림 — 2026-11-20
- 사용자 그림 `내 디자인/배경 들판·깊은 숲·황야·공장.png`(1536×1024) → 바람 들판·깊은 숲·바위 협곡·고장 난 공장 바닥. town-art.py 13번 → `assets/img/town/hbg-<사냥터 id>.webp`
- game.html `paintHunt`: 그림이 있으면 비율대로 가운데를 잘라 꽉 채우고 가장자리만 살짝 어둡게 (예전 코드 바닥·길·장식은 안 그림). 그림은 사냥터에 들어갈 때 불러옴(`loadHuntBg`), 못 불러왔으면 예전 코드 그림 → 다 불러오면 바꿔 그림. 분위기 효과(`drawAmbient`: 나비·낙엽 등)는 그대로

### 가이드 퀘스트 · 배경 음악 — 2026-11-20
- **📘 가이드 퀘스트**: 마을의 놀거리를 차례대로 한 번씩 (**25단계, 2026-11-20 사용자가 순서를 정함 = v2**). 표는 game-rules.js `GUIDE_Q` = [id, 아이콘, 이름, 설명, cnt 키(또는 '@badge'), 목표, 가는 곳(PLACES 이름, ''면 레이드 시간 안내), 도착하면 창 열기, 보상 {gold, wood, stone}]
  - 순서: 걷기 → 건물 누르기 → 주민 임무 받기 → 분수 → 바로가기 → 사냥터 들어가기 → 몬스터 10마리 → 능력치 올리기 → 장비 뽑기 → 강화 → 목재 → 석재 → 낚시 → 물고기 팔기 → 심기 → 수확 → 작물 팔기 → 카페 알바 → 마을회관 둘러보기 → 기부 → 치복동 들어가기 → 스킨샵 → 뱃지·칭호(도감 센터) → 집 짓기 → 레이드
  - 화면에서만 알 수 있는 행동(`GUIDE_MARKS`: gMove 3칸 걷기 · gBld 건물 창 · gWarp 바로가기 · gHall · gDong · gSkin · gDex)은 화면 `guideMark(k)` → 서버 `/api/guide/mark` (지금 단계일 때만 셈). 서버가 세는 것: `npcTake`(임무 받기) · `huntGo`(사냥 시작) · `statUp`(능력치)
  - 분수 단계가 되면 서버 `play()`가 소원 쿨타임을 한 번 없앰 (`gq.wr`)
  - **예전에 이미 해 본 것은 바로 성공** (2026-11-20 사용자 요청): 진행 = 지금까지 전체 기록 (`guideHave`). 새로 만든 기록은 예전 흔적도 봄: 임무 받기 = `cnt.npc`·`life.npc.q`, 사냥 = `cnt.kills`, 능력치 = 찍은 포인트, 레이드 = `life.raidGot`, 집·치복동 = `life.house.d`
  - 예전(v1) 순서로 하던 사람은 `guideInit`이 같은 id 단계로 옮김 (`GUIDE_V1`), 다 끝낸 사람은 그대로 끝
  - 장소 없는 단계('가기')는 설명을 토스트로, '치복동'은 치복동 포탈 앞으로
  - 보상은 다음 단계에 필요한 것을 넉넉히 (목재 단계 → 목재 20, 석재 → 석재 15(고용용), 기부 → 골드 1만·목재 60·석재 40(집용)). 경험치는 단계마다 `npcExp(lv)`
  - 저장 `life.gq = {i 단계, b 그 단계 시작 때 cnt}`. 진행 = 지금 cnt − b (`guideProg`). 서버 `play()`가 `guideInit`, `/api/guide/claim`(보상 + `guideNext`). **건너뛰기는 없앰** (2026-11-20 사용자 요청, `/api/guide/skip`도 삭제) 다 끝내면 `cnt.guideDone` → 칭호 `guide` 「마을을 한 바퀴 돈」 (경험치·골드 +2%)
  - 레이드 보상 받을 때 `cnt.raid` 셈 (가이드용)
  - 화면: 임무창(`#questBox`) 맨 위 파란 줄 `.qb-guide` → `openGuideQ` (가기 · 보상 받기 · 건너뛰기). 다 하면 노랗게 깜빡 + 토스트 한 번 (`GQ.toastI`)
  - 새 놀거리를 만들면 `GUIDE_Q`에 단계를 넣을 것 (넣으면 이미 끝낸 사람은 안 보임: i가 끝을 넘음 → 필요하면 끝에 추가)
- **카페 알바 레벨** (캐릭터 레벨 기준 삭제): `life.cafe = {lv, xp}`, game-rules.js `CAFE`(최고 30, 다음까지 30+레벨×20, 한 번에 15 + 손님×3), `cafeLv`, `cafeGain`. 알바비 `JOB.pay(알바 레벨)` = 80 + 14×레벨, 팁 `8 + 2.2×레벨`. 그만두면 그때까지 온 손님 경험치만. 카페 창에 알바 레벨 막대 (`cafeSheet`의 `lvCard`)
- **배경 음악 6곡 추가**: 사냥터 4곳 `hunt-plain/forest/canyon/factory.mp3`, 레이드 `raid-rdragon.mp3`(드래곤 레이드) · `raid-ogre.mp3`(오우거 부족장). 원본 `내 디자인/배경음/`. game-sound.js `FILES`, `bgm('hunt-' + 사냥터 id)` · `bgm('raid-' + 보스)` (파일 없으면 코드 노래 'hunt'/'raid')

### 폐광 · 늪지 · 새 기믹 · 초보자 가이드 — 2026-11-20
- **사냥터 2곳 추가** (최고 레벨 55 뒤의 단계, `FIELDS` tier 4·5): ⛏️ 버려진 폐광(55~70 — 2026-11-20 바꿈, 박쥐·거미·광석 골렘 / 보스 거대 두더지) · 🐊 독안개 늪지(70~85, 독 뱀·늪지 악어·독성 슬라임 / 보스 거대 코브라). 몬스터 레벨이 최고 레벨보다 높음 → 센 장비용 끝 콘텐츠. 최고 레벨(`LV_CAP`)은 그대로
- 그림: `내 디자인/몬스터 폐광 ….png`·`몬스터 독 뱀 ….png`(한 줄 4마리) → mon-art.py (`ROWS` = 몬스터 수 ÷ 4) → `mon-bat/spider/ogolem/mole/snake/croc/slime/cobra.webp`. 배경 `배경 폐광.png`·`배경 늪지.png` → `hbg-mine/swamp.webp` (town-art.py 목록에도 있음)
- **새 기믹 8개** (game-rules.js `GIMMICK`, `MON_GIM`): 🔊 초음파 sonic(박쥐, 몸에서 퍼지는 3칸 고리) · 🕸️ 거미줄 web(거미, 맞으면 1.5초 못 움직임) · 💎 수정 가시 shard(광석 골렘, 내 둘레 바닥 3곳) · 🕳️ 땅굴 올려치기 burrow(두더지: 땅속으로 → 내 밑으로 → 0.45초 표시 뒤 솟아오름) · 🐍 독니 venom(독 뱀, 빠르게 물고 독) · 🌀 꼬리 휘두르기 sweep(악어, 둘레 2.2칸) · 🟢 끈적 점액 goo(슬라임, 맞으면 3초 느려짐 + 웅덩이 3초) · 💚 독침 뱉기 spit(코브라, 9칸 부채꼴 3발, 독)
  - 화면: `GIM2`, `gimStart2`, `gimStep2`, `drawGim2`. 내 상태 `HT.rootT`(묶임) · `HT.slowT`(이동 50%·공격 70%) · `HT.psn`(독: 피해 절반이 4초 동안) → `meStatus`, `mvMul()`
  - **두더지 보스는 걸어서 안 움직임** (넉백도 없음). 땅굴로만 다가옴, 거리 상관없이 씀
  - 서버(hunt.js): 피해는 예전처럼 `gimDmg`. `slow`(web .6초 · goo .8초)가 있으면 맞을 때 내 다음 공격이 그만큼 늦어짐
- **몬스터 보통 공격** (2026-11-20 고침): 공격 시간(`m.atkT`)이 쫓아가는 중에도 흐르고, 몸이 닿으면(공격 거리 + 14px) 바로 때림. 쫓는 속도 85 (보스 75). 예전엔 멈춰 서야만 시간이 흘러서 움직이거나 점프하면 거의 안 맞았음
- **몬스터 발견 규칙**: 캐릭터가 `SIGHT`(3.5칸) 안에 오면 레벨 상관없이 알아채고(머리 위 '!') 다가옴. 때린 몬스터는 원래대로
- 배경 음악: `hunt-mine.mp3`·`hunt-swamp.mp3` (원본 `내 디자인/배경음/폐광.mp3`·`늪지.mp3`, game-sound.js `FILES`)
- 분위기 효과: 폐광 = 등불 빛·흙먼지·광석 반짝임·물방울, 늪지 = 독안개·거품·초록 포자 (`drawAmbient`)
- **초보자 가이드 새로**: 가이드 퀘스트 순서를 4장(마을 익히기 · 사냥으로 크기 · 마을 일 · 마을의 주민 되기, `BG_CH`)으로 묶어 접기 칸으로. 한 것 ✓, 지금 할 일 강조, 맨 위 '지금 할 일' 카드 + '지금 할 일 하러 가기'(가이드 퀘스트 창). 가이드 퀘스트에 단계를 넣으면 `BG_CH`에도 id를 넣을 것
- UI 정리: 레이드 모집 창 안내 3줄 → 1줄 + i 아이콘, '나중에' 버튼 설명 없앰, 임무창 안내 한 줄로 짧게, 휴대폰 확대 버튼이 공격 버튼 밑에 깔리던 것 → 오른쪽 세로 버튼 밑으로, 휴대폰 시작 안내 줄 촘촘하게

### 뽑기 리뉴얼 — 2026-11-20
- 위의 예전 뽑기 설명(칸마다 가장 좋은 것 하나만 가방에 남김 · `showPicks` · `autoPick` · `pullCompare` · 결과 창을 닫아도 돌아옴 중 앞의 셋)은 바뀜
- **뽑은 장비는 모두 가방(`c.bag`)에 남음** → 결과 화면(`showPulls`)에 쫙 나옴. 칸마다 지금 장비보다 센 것 중 가장 센 것에 **✅ 착용** 딱지가 미리 붙어 있음 (`pullDefault`)
  - 장비를 누르면 `pullDetail`: 현재 장비와 비교 + 착용 선택 / 선택 취소 (칸마다 하나, 같은 칸의 다른 선택은 바뀜). 선택은 `S.pull.sel = {칸: 장비 id}` (localStorage `cbt-pull`)
  - **선택 완료** → 서버 `/api/gacha/done {take: [id…]}`: 고른 것은 끼고(쓰던 것은 분해), 나머지는 모두 분해 → 가챠센터 창으로
  - 서버 `/api/gacha/pull`은 가방에 고르지 않은 장비가 있으면 거절. `/api/gacha/pick`은 예전 화면용으로 남겨 둠
- 뽑기 창: 제목·부위 꼬리표·확률 막대 없앰. 아이콘 + 레벨 막대 + `Lv.N` 옆 **i 버튼**(`.oddi`) → 누르면 확률이 펼쳐지고 ◀ ▶로 레벨마다 넘겨 봄 (`gachaOdds`, `S.godds`). 스킬 탭도 같음
- 도움말은 탭마다 따로: 무기·방어구 = 새 결과 방식 설명, 스킬 = 스킬 뽑기 이야기만

### 건물 안내판 · 랭킹 · 새내기 뱃지 · 검 모션 · 사냥터 — 2026-11-20
- **건물 앞 안내판** (사용자 그림 `내 디자인/안내판.png` → town-art.py `sign.webp`): 벌목소·낚시점·카페·도감 센터·가챠센터·마을회관·대장간·스킨샵·채석장·사냥터 포탈·텃밭 창고 (`SIGN_IDS`). 자리는 문 왼쪽 앞 (`signList`, 건물마다 `SIGN_OFF` 칸 단위), 포탈은 왼쪽
  - 누르기·스페이스바 → `openSign(id)`: 📋 안내(간단한 건물·시스템 설명 `SIGN_INFO[id].list`) + 🎲 확률 탭(가챠·대장간·낚시점·텃밭 창고·카페만, `odds`) + 아래 '들어가기' 버튼
  - **건물 창에는 도움말(❓)이 없음** — 설명은 안내판으로 (역할 나눔, 사용자 결정). 새 건물·기능 설명은 `SIGN_INFO`에. 낚시·농사 랭킹판·건의 게시판의 도움말은 그대로
  - 농사왕 심어라는 텃밭 창고 문 **오른쪽**으로 옮김 (안내판이 왼쪽). 김참치는 원래 오른쪽
- 랭킹: 김치복도 들어감 (`RANK_HIDE`에서 뺌, 테스트·zz만 빠짐). 계정 초기화하면 랭킹 기억(`RANK_MEM_CLEAR`)도 비움 → 레벨·번 돈·강화·낚시·농사·기여도 기록 모두 바로 사라짐
- 새내기 뱃지: `newLife`의 `badge: 'leaf'` → 처음 만든 캐릭터(와 뱃지를 고른 적 없는 사람)는 달고 시작. 그림은 떡잎 (`badgeCanvas`의 leaf)
- 마을·사냥터 검 공격 모션: 머리 뒤에서 앞 아래로 **내려베기** (`drawChar`의 arm, 휘두를 때 칼날 tilt 2.85 = 팔 방향). 예전엔 칼날이 팔 반대쪽이라 올려치기처럼 보였음
- 사냥터 바닥 그림 6장을 처음 불러올 때 같이 받음 (`ART_N`에 `hbg-*`) → 들어갈 때 임시 그림이 보였다 바뀌지 않음. 혹시 아직이면 사냥터 고를 때 받고 들어감
- 광장 전광판(방송 꺼짐): 큰 글씨 "환영합니다!" + 뉴비 안내(가이드 퀘스트·초보자 가이드), 생방송 안내는 아래 줄에 작게 (`drawScreen`)
- **사냥터 최소 레벨**: `FIELDS[i].min`보다 낮으면 못 들어감 (화면 🔒 Lv.N부터 · 서버 `/api/hunt/start`도 거절)

### 어뷰징 대비 · 관리자 화면 · 점검 모드 · 되돌리기 — 2026-11-20
- **가입 제한** (index.js `signup`): 같은 IP 하루 3개(`SIGNUP_IP_DAY`) · 같은 기기(브라우저 `cbt-dev`, 헤더 `X-Dev`) 일주일 1개(`SIGNUP_DEV_WEEK`). 막히면 "○월 ○일 00:00부터 다시 가입할 수 있어요" (`kTime`). `signups.dev_hash`, 가입 기록 8일 보관
- **접속 기록** `access` 표 (user_id, kind ip|dev, h 해시만): 로그인·가입·/api/me 때 (`guard.js`의 `track`). 화면 `api()`가 모든 요청에 `X-Dev` 헤더를 붙임 (`devId()`)
- **레이드 인원 보너스는 10레벨 이상만** 셈 (raid.js `/result`의 `n10`, `/state`의 `joined10`)
- **어뷰징 감시** `game-worker/src/guard.js`의 `scan()`: 크론이 한 시간마다 (정각 뒤 첫 5분). 결과는 `flags` 표 (user_id, k, why, score, ok_until). 자동으로 막지 않음
  - ① 같은 IP 3개 이상 / 같은 기기 2개 이상 (`multi-ip`, `multi-dev`) ② 성장: `growth` 표(한 시간 전 값)와 비교, 경험치 보통(`huntIdleExp/.7`)의 4배 · 번 돈 보통(`1500×레벨+8000`)의 10배 이상이고 50만 넘음 ③ 하루 20시간 넘게 활동 · 6시간 동안 같은 activity 1,500번 ④ 서버가 거절한 요청(400) 2시간 60번 (`rejects` 표, route의 GAME 처리에서 셈) ⑤ 같은 묶음끼리 같은 사람 신고 · 같은 레이드 일주일 5번 ⑥ 만든 지 7일 안 된 계정이 레벨·번 돈 10위 안
  - 관리자·테스트·zz 계정은 빼고 셈. 하루 넘게 다시 안 잡히면 지워짐. 주의: SQL에서 별칭을 표의 열 이름(`n`)과 같게 쓰면 HAVING이 열을 봐서 틀림
- **매일 캐릭터 사본** `char_snap` (매일 새벽 4시 KST, 8일 안에 움직인 캐릭터, 7일 보관). 열 목록은 `pragma_table_info`로 읽어서 열이 늘어도 그대로. 관리자 → 사람 → '되돌리기' (`restore`: 되돌리기 전 모습도 '되돌리기 전 …' 사본으로 남김 → 그 사람을 마을에서 내보냄)
- **점검 모드 = 관리자만 접속 가능** (`src/maint.js`, `settings` 표 `maint = {on, msg}`, 15초 기억): 켜면 관리자가 아닌 사람은 모든 요청·로그인·가입이 503, 마을 방은 `{t:'maint'}` + 4003으로 내보냄 → 화면 `showMaint`: "점검 중입니다" 창(`#maintBox`, 로딩 화면보다 위), 30초마다 `/api/health`의 `maint`를 보고 끝나면 새로 고침
- **관리자 화면 새로** (`openAdmin(tab, keep)`, `ADM_VIEW`, bsWrap 틀 `ADM_B`): 🚨 의심 / 📮 신고 / 👤 사람(같은 IP·기기 계정, 의심, 사본 되돌리기) / 💬 채팅 / 🛠️ 운영(점검 체크박스·공지·방송 보너스·지금 사본) / 🧪 치트. 위에 전체·오늘 가입·하루 접속 요약. 🛡️ 버튼에 의심+신고 수 빨간 숫자 (`/api/me`의 `adm` → `admBadge`)
  - 서버: `/api/admin/overview`, `/flags`, `/flag-ok {id, days}`, `/scan`, `/snap-now`, `/restore {id, day}`, `/maint {on, msg}`, `/user?id=` 또는 `?nick=`
- **D1 전체 되돌리기 (최후 수단)**: Cloudflare D1 Time Travel (무료 7일). 배포 전에 `game-worker`에서 `npx --yes wrangler@4.45.0 d1 time-travel info kimchibok-game`로 북마크를 적어 둠 → 되돌릴 땐 점검 모드를 켜고 `npx --yes wrangler@4.45.0 d1 time-travel restore kimchibok-game --bookmark=북마크` (그 뒤의 모든 기록이 사라짐, 한 사람만이면 관리자 화면 '되돌리기'로)
- **김치복 ↔ 테스트 계정 전환** (관리자 화면 맨 위 `.adm-sw`, `admSwitch`): 김치복은 이제 플레이어 캐릭터라 랭킹에 나옴 → 치트·시험은 테스트 계정(닉네임 '테스트', `TEST_NICK`, 랭킹·어뷰징 검사에서 빠짐)에서. 서버 `/api/admin/switch`가 테스트 계정(없으면 만듦)을 관리자로 하고 새 로그인 토큰을 줌. 화면은 김치복 토큰을 localStorage `cbt-token-main`에 기억 → '김치복으로 돌아가기'
- **100회 뽑기** (2026-11-21): 무기·방어구·스킬 뽑기 1·10·100회 (`PULL_NS`). 100회 값 = 한 번씩 그때 뽑기 레벨 값을 더한 뒤 10% 할인 (`gachaCostN`, `skCostN`), 10회는 예전처럼 시작 레벨 값 × 10 × 0.9. 카페 음료는 1·10·100개 (`/api/pots`). 버튼 아래 오른쪽 빨간 안내 `.gx-note`. 결과가 10장 넘으면 카드가 빠르게 (`.gres.fast`). 모든 스킬이 최고 레벨이면 스킬 뽑기 막음 (`skAllMax`, 서버도 거절)
- 대장간 최대 강화 **+20** (`ENH_MAX`), 성공 확률은 +10부터 27→5%, 최소 5% (`enhRate`), 값 `ENH_COST` 20칸
- 🐉 · 👹 아이콘 = 뱃지와 같은 드래곤·오우거 얼굴 그림 (`setIconOverride`, game.html `artReady` 뒤. `d-head`·`og-head`는 처음부터 불러옴)

- **치트는 테스트 계정에서만** (2026-11-20): 서버 `/api/admin/cheat`가 닉네임 '테스트'가 아니면 403, 김치복 관리자 화면에는 🧪 치트 탭 없음. 레이드 지금 열기 버튼은 🛠️ 운영 탭으로. 테스트 계정(id 24)도 `is_admin = 1`

### 휴대폰 화면 정리 — 2026-11-20 (760px 이하만, PC는 그대로)
- CSS는 `/* ───── 2026-11-20 휴대폰 화면 정리` 블록 하나
- 위치 표시(`#placeChip`) · 확대 +/- (`.zoom`, 두 손가락 확대만) 숨김. 왼쪽 위는 돈 → 📘 가이드 → 📜 임무 단추 (`renderQuests`의 `MQ`: 가이드는 누르면 가이드 창, 임무는 누르면 목록이 펼쳐짐 `S.qOpen`)
- 오른쪽: ☰ 메뉴(`#menuBtn`, `#menuPop`, `MENU`) · 바로가기 · 자동. 메뉴 안 = 관리자 · 의뢰 · 가이드 · 랭킹 · 홈페이지 · 설정 (원래 버튼을 대신 눌러 줌, 알림 점 `menuDotSync`)
- 행동 버튼: 점프 · 공격만 (`#apUse`는 숨김만, 코드는 그대로). 캐릭터창을 펼치면 숨김 (`body.panel-open`)
- 캐릭터창: 접으면 'Lv 이름 | 체력·경험치 막대' 한 줄(46px), 펼치면 'Lv 이름' 오른쪽에 뱃지·칭호 + 막대
- 직업 선택 버튼: 아이콘을 이름 왼쪽에 (`.cn`, PC도)
- (2026-11-20 의견 반영) 휴대폰: 건물은 가운데 부분(가로 60%·세로 55%)만 눌림 (`BLD_IN`, `bldAtW`) · 내 캐릭터를 눌러도 정보창 안 뜸 (`onMe`에 `!PHONE`) · 아래 창에 가려진 만큼 카메라가 더 내려감 (`PAD_COVER`, `follow`) → 치복동 아래쪽도 보임 · PC에서 접어 둔 임무창 기록(`cbt-qmin`)이 휴대폰 임무 목록을 숨기던 것 고침
- 머리 위 순서: 이름표 → 칭호 → Lv (칭호가 이름 바로 위). 낚시점·텃밭 창고의 장비 탭 이름은 '🛒 상점'
- 레이드: 모집 창 맨 위 줄과 들어갈 때 토스트로 '공격·스킬은 자동, 바닥을 눌러 피하기' 안내
- 가이드 퀘스트 26단계: 카페 알바 다음에 '자동 생활 켜 보기' (`auto`, 표시 `gAuto` → `autoSet(true)`가 `guideMark`)
- 가이드 퀘스트 27단계: 건물 누르기 다음에 '내 모습 꾸미기' (`look`, 표시 `gLook` → `saveLook`이 `guideMark`, 캐릭터창 → 스킨 탭 헤어·색)
- 레이드 안내 문구는 휴대폰 '바닥을 눌러' / PC '화살표(WASD)나 바닥 클릭' (`RAID_MOVE`), PC 조작 탭에도 레이드 줄

### 밸런스 검토 반영 — 2026-11-20 (검토 내용 `plan/밸런스-검토-2026-11-20.md`)
- **엑셀 기획 파일은 지움** → `game-fish.js`·`game-crop.js`가 이제 원본 (손으로 고침, fish-art.py·crop-art.py로 다시 만들면 표가 덮이니 그림만 필요할 때 표 부분은 되돌릴 것). 위쪽 '엑셀 기준' 설명은 옛날 이야기
- 전설 물고기·작물 기본가 절반, 값 상한 1,000만 → 500만 (`FISH_PRICE_MAX`, `FISH_LEGEND_MIN` 5천, `FARM.priceMax`)
- 운으로 오르는 골드 최대 +100% (`LUK_GOLD_MAX`, derive `goldB`). 능력치 프리셋은 10분에 한 번 (`PRESET_CD`, `life.pAt`, 서버 `/api/preset/use` + 화면이 먼저 막음)
- 스킨(모자·눈·의상·무기) 공격력 효과: 3% 이상은 −1%, 1%는 0.5% (레이드 김치복님 결정: 레이드 골드는 그대로)
- **검사 다수 타격** `CLEAVE = {hit .35, sk .6, r 1.6}`: 기본 공격은 맞은 몬스터 주변(1.6칸) 몬스터에 35% (2차 시험 뒤 25 → 35), 공격 스킬(돌진 베기·회오리 베기·대지 가르기)은 60%. 보스는 빼고. 서버 hunt.js는 그 피해를 다음 몬스터에 미리 넣음(`st.pre`), 화면은 `cleaveAround`
  - 시험(1→55): 검사 13.3h · 궁수 14.5h · 마법사 15.6h. 55레벨 공장 경험치: 검사 83만 · 궁수 83만 · 마법사 79만 (예전 검사 69만)
- 전설 스킬 세게: 대지 가르기 3.2→4.6 · 관통 화살 3.6→5 · 화살비 .9→1.25 · 메테오 6→8.5
- **마법사 보완**: `STAFF_K` 1.6→1.7, 몬스터 사이 걷는 시간 ×0.8 (`STAFF_WALK`, derive `walkM`, hunt.js) — 마법사는 초당 피해가 가장 높은데 이동이 느려서 뒤처졌음. 번개 사슬 연쇄 (`CHAIN = {r 3, k .7}`, 스킬 `chain: 1`): 주변 몬스터로 튀며 최대 4마리, 혼자면 같은 몬스터 4번. 서버는 튄 피해 × .7을 다음 몬스터에 미리(`st.pre`), 화면 `fxBolt`
  - 시험(1→55): 검사 13.3h · 궁수 14.4h · 마법사 14.3h. 55레벨 공장 경험치 82만 / 83만 / 81.5만
- **100·200레벨 시험 계산** (지금 사냥터 그대로, 2026-11-20): 55→85 약 13시간, 55→100 약 26시간, 90레벨부터 늪지 몬스터가 약해 경험치가 깎여(`expPenalty`) 100레벨 1.8h/레벨 → 110레벨 3.8h/레벨. 200까지 약 550시간. 최고 레벨을 올리려면 85레벨 위 사냥터가 꼭 필요. `MAX_LV`도 100이라 200은 그것도 올려야 함
- **폐광 55~70 · 늪지 70~85** (몬스터 레벨·체력·공격·보상도 올림). 늪지는 너무 쉬워서 몬스터·보스 공격 ×2.2, 체력 ×1.6 (2026-11-20): 55레벨 장비면 물약 필수(물약값 = 골드의 21~29%), 최고 장비면 편함. 2026-11-20 `LV_CAP` 999로 올림 (도달하라는 게 아니라 열어 두기만, `MAX_LV`는 안 쓰는 값)

### 100레벨 시험 반영 — 2026-11-20 (결과 `plan/밸런스-시험-100레벨-2026-11-20.md`)
- 마법사: 필살기 확률 최대 30% · 배율 최대 6.5배 (`SP_MAX`, `SPMUL_MAX`, derive). 예전엔 지력이 확률·배율을 둘 다 올려 100레벨 초당 피해가 두 배였음
- 궁수: 민첩 1당 체력 +2 (모든 직업, maxHp) · 활 공격 속도 최대 2 → 2.3배 (`BOW_ASPD_MAX`) · **관통 화살** `PIERCE = {k .3, r 3}`: 기본 공격·화살 스킬이 맞은 몬스터 뒤 하나에 30% (보스 빼고). 서버 hunt.js는 `D.pierce`만큼 다음 몬스터에 미리(`st.pre`), 화면 `pierceShot`
- 늪지 몬스터·보스 경험치·골드 ×1.3
- 시험 도구: `plan/sim-full.mjs <cls> <run> <목표 레벨> <hunt|mix>` (번 골드로 뽑기·강화·스킬·물약을 사며 사냥, mix = 1시간에 사냥 36분 + 생활 15분 + 레이드 2번 + 주민 임무 + 의뢰)

### 키 설정 (PC) — 2026-11-20
- 설정 → ⌨️ 키 설정 (`keySheet`, PC(`PC_KEYS`)만): 공격·점프 키를 바꿈. 이 기기에만 저장 (localStorage `cbt-keys`, `KB = {atk, jump}`, **기본 왼쪽 Ctrl 공격 · 왼쪽 Alt 점프** — 사용자 결정, 예전 Z · C). 안내 글은 `KN('atk')`처럼 지금 키 이름으로
- 못 쓰는 키 `keyBan`: 걷기(화살표·WASD) · Space · Enter · Esc · Tab · **Shift**(5번 누르면 윈도우 고정 키 창) · **오른쪽 Alt·Ctrl**(한/영·한자 키) · 윈도우 키 · F1~F12. 다른 동작이 쓰던 키를 고르면 서로 바뀜
- **Ctrl·Alt(왼쪽)를 쓰면** (`kbMod`): 그 키를 누른 채 걷기·다른 키 됨. 막아 둔 것: Alt를 뗄 때 브라우저 메뉴로 가기(`kbHold` keyup) · Alt+← 뒤로 가기 · Ctrl+D · Ctrl+휠 확대
  - **Ctrl+W(탭 닫기)는 브라우저 규칙이라 못 막음** → Ctrl을 누른 지 2초 안에 떠나려 하면 beforeunload로 '나가시겠습니까?' 창. 창 안에서 Ctrl 쓸 땐 화살표로 걷기를 추천한다고 안내
  - Alt+Tab · Alt+F4는 윈도우 키라 그대로. 키를 새로 처리할 때 `e.code === 'KeyZ'`처럼 박지 말고 `KB.atk`를 쓸 것

- **가이드 v3** (2026-11-20, 29단계): 내 모습 꾸미기 뒤에 '투명 모자 받기'(`@clear` = hats에 clear) · '스킨 착용하기'(`gWear`, saveLook에서 스킨을 하나라도 쓰고 있으면), 사냥터 들어가기 앞에 '직업 골라 보기'(`gCls`, 직업 버튼 누르기 · 검사가 아니면 이미 성공). '스킨샵 둘러보기'는 뺌. v2로 하던 사람은 `GUIDE_V2`로 같은 단계(빠진 단계면 다음)로 옮김. 초보자 가이드 `BG_CH`도 같이

### 화면 보호기 — 2026-11-20 (요청 줄이기)
- **2026-11-27 사용자: 화면 보호기 낚시 · 수확도 자동 판매 설정대로** (`saverLife`): 낚시점 '낚자마자 팔기'(`life.fsell`) · 텃밭 창고 '수확하자마자 팔기'(`farm.sell`)를 체크 안 한 등급은 팔지 않고 가방에 넣음, 가방이 꽉 차면 그때 낚시 · 수확을 멈춤. 결과 창에 '가방에 넣음' · '가방 꽉 참' 줄 (`got.fishKeep · cropKeep · fishFull · cropFull`). 예전엔 등급 상관없이 다 팔아서 전설이 팔렸음 (두르미295 제보)
- 5분(`SAVER.idle`) 동안 키보드·마우스·터치가 없으면 화면이 어두워지며 '⚔️ 자동 사냥 중… / 🧺 자동 생활 중… / 💤 쉬는 중…' (`#saver`, `svStart`, `svDraw`). 아무 키·누르기 → `svWake` (그 키는 게임에 안 넘어감)
- 보호기 중에는 그리기(`frame`)·위치·접속 확인(`sendSeen`)·사냥 정산(`huntSync`)·방송 확인(`checkLive`)·레이드 인원 확인을 멈추고 **1분마다 `/api/saver {k, on:1}` 신호만** (`SAVER.beat`, 2026-11-21 4분 → 1분, 사용자 요청. 화면에 '1분마다 갱신' `.sv-note`)
- 효율 100% (사용자 결정): 신호가 오는 동안(`svLive`, 마지막 신호에서 `SAVER.gap` 330초 안) 사냥은 `settle(c, at, SAVER.gap)`로 100% 구간이 길어지고, 자동 생활은 서버 `saverLife`가 시간으로 계산 (`SAVER.life` = 1시간에 나무 80·바위 80번 캐기, 낚시 130번 던지기, 텃밭 칸마다 12번 수확 · 물고기·작물은 지금 장비 평균 값으로 바로 골드). 신호가 끊기면(화면 닫음) 원래 자리 비움 규칙
  - 저장 `life.sv = {k, at, last, got}`, 돌아오면 `on:0` → 응답 `saver {k, sec, got}` → 1분 넘었으면 결과 창. 보호기 중 낚은 수·캔 수는 기록(cnt)에 안 셈 (가이드·왕 세트 진행 안 됨)
  - 레이드 중·자리 고르기 중·다른 기기 잠금 중에는 안 켜짐. 레이드 모집 중이면 보호기 글씨 아래에 알림
  - 시험: localhost에서 `SAVER.idle`·`SAVER.beat`를 줄여서 (게임 화면 모듈 안이라 임시 DEBUG-REMOVE 줄로 꺼내기. `AU`처럼 아래에서 선언된 것은 `() => AU`로)

### 무료 서버 한도 초과 안내 — 2026-11-20
- Cloudflare 무료 한도(하루 요청 10만 번 등)를 넘으면 오전 9시(한국 시간)까지 서버가 오류 화면(1027)을 줌 → 게임은 "😢 오늘 서버를 다 썼어요" 한 화면 (`#limitBox`, `showLimit`, 오전 9시까지 남은 시간, 5분마다 다시 확인 → 열리면 새로 고침)
- 알아채기 `limitCheck`/`limitProbe`: 요청이 연결 오류로 실패하면 `/api/health`를 다시 물어봄. 보통 요청은 실패하는데 `mode: 'no-cors'`로는 서버에 닿으면(= CORS 머리글 없는 Cloudflare 오류 화면) 한도 초과로 봄. 인터넷이 끊긴 거면 no-cors도 실패해서 안 띄움. 8초 뒤 한 번 더 확인해서 둘 다 그러면 띄움. 429나 'exceed·limit·quota' 오류 글도 같음. 로그인 전에도 처음에 한 번 확인
- 시험: localhost에서 `game.html?limit=1` (화면만), `?api=http://127.0.0.1:5173` (CORS 없는 서버 흉내 → 실제로 알아채는지)

### 자동 생활 선택 · 분수 잭팟 · 몬스터 뱃지 · 업데이트 노트 — 2026-11-21
- **업데이트 노트**: 마을회관 → 📝 업데이트 탭 (`assets/js/game-updates.js`의 `UPDATES`). **배포할 때마다 맨 위에 하나 추가** `{ n: 번호, d: 날짜, t: 한 줄 제목, l: [아주 짧게…] }`. 번호는 1씩 (#7 = 2026-11-21)
- **자동 생활은 텃밭이 절대 먼저** (#8, 낚시만·카페 알바만 모드 빼고): 나무·바위·물가로 걷거나 캐는 중에도 0.5초마다 `auFarm`을 보고 할 일이 있으면 그 일을 끊고 텃밭으로 (`autoPace` 맨 앞). 같은 칸이 30초 넘게 안 바뀌면(서버 거절 등) 그때만 1분 쉼(`AU.farmOff`). 작물 가방이 꽉 차도 빈 밭은 심음 (수확만 쉼)
- **자동 생활 세부 선택** (🧺 버튼 → `autoPick` 창): 전체 · 낚시만(낚을 때마다 5초 더 쉼 `AU_FISH_EXTRA`) · 벌목 우선 · 채굴 우선 · 농사 우선(25초 안에 다 자라는 칸이 있으면 밭 옆에서 기다림) · 카페 알바만(`auCafe`). `AU.kind`, 순서 `AU_SEQS`, 이 기기에 기억 localStorage `cbt-automode` (켜짐 `cbt-auto`와 같이 새로 고침·업데이트 뒤에도 그대로)
- **소원 분수 개편**: 100골드 · 꽝 50% (`WISH_TABLE`, #9에서 30 → 50, 나머지는 같은 비율로 줄임. 분수 창의 확률은 높은 순서로 정렬). 골드·경험치는 내 레벨 사냥 5분어치(`wishGold`, `wishExp`), 버프 60분(골드·경험치 +30%, 공격 +20%, 🎣 물고기의 노래), 특대 음료 5개, 🌈 무지개(골드 30분어치 + 축복 90분), **💰 잭팟 = 분수에 모인 돈 × `WISH.jpMul`** (2026-11-27 사용자: × 2, 예전 × 3 · × 1.5)
  - D1 `fountain`(pool) · `fountain_win`(최근 5명, 2026-11-23 10 → 5) — `migrations/0020_fountain.sql`. 잭팟까지 걸린 시간(#10, `0021_fountain_wait.sql`): `fountain.since` = 돈이 모이기 시작한 때, 잭팟 때 `prev = since, since = 지금`으로 한 번에 바꿈 → `fountain_win.wait`(ms) · `n`(몇 번째 소원). 화면 `jpWait`
  - **보안 (#10)**: 요청 몸통에서 `_`로 시작하는 값은 route가 지움 (예전엔 `_o: {k:'jackpot'}`을 보내면 잭팟을 고를 수 있었음). 서버 안에서만 쓰는 값은 꼭 `_` 이름으로 서버 `jackpot()`이 `UPDATE … SET last = pool, pool = 0 RETURNING last`로 한 번에 비움, 던진 100골드는 저장 뒤(`after`) pool에 더함. `GET /api/fountain` (15초 기억). play()가 다시 시도해도 같은 결과가 나오게 `b._o`, `b._jp`에 기억
- **보스**: 미리 싸워 보기를 늘 풀 컨디션(체력 가득·스킬 쿨타임 0)으로 (hunt.js). 현황판 '💀 강한 보스도 싸우기' 체크 = `life.bossF` (`/api/hunt/bossf`, 기본 꺼짐) → 켜면 질 것 같아도 싸우고 지면 쓰러짐(`out.bossDied`)
- **몬스터 뱃지**: 일반 몬스터 100마리 · 보스 10번 (`MON_BADGE`, 그룹 몬스터·보스). hunt.js `reward`가 `cnt.mk_종류`를 셈 (2026-11-21부터 센 수). 그림은 `mon-종류`
- 궁수 자동 사냥: 2마리 넘게 2칸 안이거나 2.5초 넘게 물러나기만 하면 3초 동안 그 자리에서 쏨, 물러나는 중에도 목표가 멀면 덤비는 몬스터를 쏨
- 레이드: 활 공격이 진짜 화살 모양 (`RD.fx` arrow), 다른 사람 채팅·이모트 말풍선 (`RD.ps`에도 `say`/`emote`)
- **채팅 끊김 대책**: 화면은 20초마다 ping, 50초 넘게 아무것도 안 오면 끊긴 것으로 보고 다시 붙음(`netDead`), 화면을 다시 볼 때도 5초 안에 확인. Town이 최근 채팅 30줄(10분, `this.recent`)을 `hi`의 `chat`으로 줌 → 다시 붙거나 처음 들어오면 놓친 채팅이 보임 (`NET.chatAt`보다 나중 것만)
- **치지직 연동은 모든 맵** (사냥·레이드·집 안·치복동도, 채팅 금지만 빼고). chzzk.js는 다시 1초씩 모아 보냄. 연동 확인 창도 '게임에 연결돼 있으면 OK'
- 강 낚시: 이미 물가(물 2칸 안)에 있고 누른 물이 7칸 안이면 그 자리에서 던짐, 걸어갈 물가는 `shoreFor`(누른 곳 + 내 쪽 가까운 곳), 찌는 4칸까지
- 화면 보호기를 깨운 누르기가 click으로 떨어져 레이드 모집 창을 닫던 것 막음(0.7초), 깨어날 때 레이드 모집 중이면 모집 창부터

### 실제 사냥 속도 · 분수 확률 — 2026-11-21 (#19, 테스트 서버 확인 중)
- 서버 hunt.js `settle`이 화면을 켜 둔 몫(offLeft가 다 쓰인 뒤)의 골드·경험치·시간을 모아 `life.hgr = [1분당 골드, 1분당 경험치, 모은 초]` (최근 30분 무게 평균, `HUNT_RATE`). 쿠폰·초보자 버프도 들어간 값
- `huntGoldN(c, 분)`, `huntExpN(c, 분)` (game-rules.js): 기록이 1분(`HUNT_RATE.min`) 넘으면 그 값 × 분, 아니면 예전 `wishGold`·`wishExp`. 골드 주머니 · 분수 골드/경험치/무지개가 씀 (자리 비움 `offlineHuntAway`는 그대로)
- 분수 `WISH_TABLE`: 골드 3 · 경험치 2.3 · 음료 17.3 · 빙고 코인 1개 `{k:'bgc'}` 3 (나머지 그대로)

- **사냥터 보스 화면 등장** (2026-11-21): 예전엔 보스가 화면에 없고 서버 정산(1분마다)이 계산만 했음 → 타이머가 0초에서 최대 1분 멈췄다가 줄어든 채로 다시 돌았음
  - 화면: 타이머 0초 → `bossAppear()`(보스를 내 앞에, 체력 = 내 초당 피해 10초어치, 30초에 한 번) + 1.2초 뒤 `huntSync(true)`. 결과 `bossResult`: 피함 → 연기로 사라짐, 이김 → `m.won` → 화면 보스를 쓰러뜨릴 때 알림. 화면 보스가 살아 있으면 화면에서 쓰러지지 않음(체력 1). 보스 처치는 화면 숫자(HT.loc)에 안 더함
  - 서버 hunt.js `settle`: `h.t >= h.boss`면 남은 시간이 없어도 보스전 (쓴 시간은 debt)
- 빙고 UI 크게: `/* 2026-11-21 빙고 UI 크게` 블록 (`.bgpanel`이 가운데 세로 정렬, 위에 덮는 규칙)
- 작물 가방 자랑: `#cbagList` 클릭 → 실시간 `{t:'crop'}` (수확 자랑과 같음)
- 보스 잡으면 타이머 (#21): 서버 `h.boss = h.t + bossEvery` (보스전이 끝난/피한 때부터 5분). 화면은 화면 보스가 살아 있는 동안 타이머 멈춤(`fightB`)
- 사냥터 입구(`openHuntSelect`): 몬스터 Lv, '📉 경험치 감소: Lv.(가장 낮은 몬스터 Lv+10)부터 · Lv.(가장 높은 몬스터 Lv+10)부터 모든 몬스터', 꼬리표 '경험치 −N%' (`expPen` 평균)
- 휴대폰 감정 표현: 8개가 두 줄이라 아래 정보창(#peek 46px)에 가렸음 → 한 줄 grid + margin-bottom 48px
- 레이드·빙고 참가(`/api/raid/join`, `/api/bingo/join`)가 카페 알바 중이면 `GAME['/api/job/quit']`를 불러 그만둠 → 응답 `jobQuit` → 화면 `jobQuitMsg` (예전엔 레이드를 뛰면서 알바도 했음)
- **숙련 알바** (#21): `WORK.max` 10, `WORK_PRO = {from 6, mul 4, gold 1.5}`, `workOne(kind, k)`, `workRate(kind, n)` (workSettle이 씀). 창 `workSheet`의 `.wk-p` 5칸×2줄, 숙련은 🦺 금색
- 확대 최대 2.6 → 4배 (`ZOOM_MAX`, game.html `setZoom` 위)
- 작물 그림 둘레 옅은 번짐 지우기: `scripts/img-export/crop-clean.py c31=작물_0030_인삼.png …` (알파 110 아래는 지움). c28~c34 정리함

### 캐릭터창 전투 수치 · 세부 표 — 2026-11-21 (#21)
- 전투 수치(`#derived`)는 한 줄에 하나: 값 + 초록 +N(= 지금 값 − 능력치·레벨만의 값). 줄 목록 `DV_ROWS`, 값 모양 `DV_F`, 차이 `dvDiff` (공격 간격만 줄어야 초록)
- game-rules.js `derive(c, opt)`: `true` = 능력치·레벨만(장비 수치·효과·초보자 모두 뺌), `{gear:false, fx, nb:false}`로 골라 뺄 수 있음. 효과는 `gearFx`(장비 옵션) · `skinFx` · `dexFx` · `titleFx` · `buffFx`(버프·쿠폰·마을)로 나뉨 (`statFx` = 모두 합)
- 📊 세부 버튼(`#dvMore` → `openStatDetail`): `deriveSteps(c)`가 능력치·레벨 → 장비 → 스킨 → 도감 → 칭호 → 버프·마을 → 초보자 순서로 하나씩 더한 값 → 칸마다 오른 만큼 (다 더하면 지금 값). 오른 게 없는 열은 숨김. 새 효과 출처를 만들면 deriveSteps에도 한 단계

### 3빙고 · 틀린 칸 벌칙 · 코인 최소 보장 — 2026-11-21 (#21)
- 관리자 화면 → 🛠️ 운영 → '🎱 3빙고 열기' (`/api/admin/bingo {need: 3}`). quiz.js가 `R.need` 저장, `bingoLines(P.m) < bingoNeed(R.need)`면 벌칙. `/state`·`hi`·`/result`에 `need`. 화면 `RD.need`, `BGQ.need`, 이름 `BGN()` = '빙고' / '3빙고' (버튼·제목·모집 창·순위)
- 안 나온 숫자를 누르면 `BINGO.markPen`(1초) 동안 칸을 못 누름: 화면 `bgMiss`(판 위 큰 ✕ `.bg-x`, 크기는 판에 맞춰 `--xs`) + 서버도 `{t:'mk'}`가 안 나온 숫자면 `P.mpen` → `{t:'mx', pen}`, 그동안 mk 무시
- 빙고 코인 최소 보장 `BINGO_MIN` = 1위 30 · 2위 20 · 3위 10 (`bingoCoins`가 참가자 수 기준과 큰 쪽)
- 탭 이름 앞 모집 알림은 `ttlMark(접두어, 켜기)` 하나로 (레이드·빙고가 같이 열리면 서로 쌓이던 문제)

### 낮은 사냥터 경험치 감소 삭제 — 2026-11-21 (#22)
- `expPenalty`(game-rules.js) · 화면 `expPen`은 늘 1 (예전: 몬스터보다 10레벨 이상 높으면 1레벨마다 −10%, 최소 20%). 사냥터 입구의 감소 안내 줄·꼬리표도 뺌 (꼬리표는 잠김 / 추천만). 위쪽 100레벨 시험 설명의 '경험치가 깎여'는 옛날 이야기

### 공략 게시판 · 던전 입구 · 무한의 탑 이사 · PC 공지 · 음료·알바 값 · 스킬 — 2026-11-22 (#24, 테스트 서버 확인 중)
- **던전 입구** `dungeon` (65,29 4×3, `soon: 1` → 준비 중 창 + 공사중 표지판): game-map.js **20번**. 그림 `내 디자인/건물_던전 입구.png` → town-art.py 1번 → `b-dungeon`. 색 `BC.dungeon`, 간판 `LAB.dungeon`, 글 `SOON.dungeon`
- **무한의 탑**을 같은 20번에서 (73,24)로 옮김 (동쪽 숲 가장자리, 예전 자리·길은 풀밭으로). 둘 다 자리의 꾸밈 나무는 빼고 캘 수 있는 나무·돌은 `off` (번호 그대로)
- **PC 공지**: 관리자 공지(`{t:'notice'}`)가 PC에서는 화면 가운데 위 큰 상자 `#noticeBox` (`showNotice`, 글 길이에 따라 7~15초). 휴대폰은 예전처럼 토스트
- 체력 음료 값 2배: 작은 40 · 큰 140 · 특대 400 (`POTS`). 10·100개 사기가 999를 넘으면 남은 칸만큼만 삼 (서버 `/api/pots`, 버튼 글자도 실제 개수·값, 꽉 차면 "가득 (999)")
- **스킬 뽑기**: 최고 레벨 스킬은 안 나옴 (`rollSkill(lv, sk)`: 최고 레벨을 빼고, 후보가 남은 등급끼리 확률을 다시 100%로, 다 최고면 null). 서버 `/api/skill/pull`은 뽑는 중에 모두 최고가 되면 멈추고 남은 횟수 값(`cost ÷ n × 남은 수`)을 돌려줌. 예전 "최고 레벨이면 30% 골드"(`SKILL_GACHA.back`)는 이제 안 씀
- **검사 스킬 쿨타임 약 10% 줄임** (사용자 요청): 돌진 베기 2.5→2.3 · 회오리 10→9 · 철벽 15→13.5 · 함성 20→18 · 대지 가르기 18→16 · 검기 14→12.5. 시험(`sim-skill.mjs`, 같은 장비 1시간): 100레벨 경험치 검사 217만(예전 204만) · 궁수 160만 · 마법사 163만, 200레벨 377만(356만) · 281만 · 281만. 레이드 초당 피해 100레벨 검사 7,790 · 마법사 8,172, 200레벨 16,990 · 16,757
- **카페 알바비·팁 2배** (사용자 요청): `JOB.pay` = 200 + 32×알바 레벨, 팁 `JOB_GUEST.tip` = 20 + 5.2×알바 레벨 (알바 레벨 30 1분 약 2,100골드)
- **📖 공략 게시판** `tips` (game-map.js **21번**): 광장 남쪽 게시판 3개를 한 칸씩 띄워 나란히 — 건의 (36,37) · 공략 (39,37, 남쪽 길 가운데) · 초보자 가이드 (42,37), 모두 2×1. 그림 크기 90% (`BSC` 1.12 → 1). 그림 `내 디자인/건물_게시판_공략.png` → `b-tips.webp` (town-art.py 1번 목록에도 넣음)
  - 서버: D1 `tips` (`migrations/0024_tips.sql`, cls sword|bow|staff, 지운 글은 `del = 1`로 남겨서 지우고 다시 쓰기로 하루 제한을 못 피함). `GET /api/tips?cls=`(목록 100개, 본문 없이) · `GET /api/tips/read?id=` · `POST /api/tips`(하루 1건 = 한국 날짜 `kDay`) · `/api/tips/edit`(내 글만, 직업 옮기기 가능, 하루 제한 안 셈) · `/api/tips/del`(내 글 + 관리자). 제목 2~40자, 본문 10~2,000자, 금칙어 `scanBad`. 숫자 `TIP`
  - 화면 `tipsSheet` (상태 `TIPB` — `TP`는 이미 다른 데서 씀). **2026-11-23 통합 게시판** (사용자): 탭 📖 공략 글 · ✍️ 글쓰기, 직업 고르기 없음. 서버는 새 글·고친 글을 cls 'all'로 저장하고 `GET /api/tips`가 직업 상관없이 한 목록. 예전 직업별 글(cls sword|bow|staff)은 작은 꼬리표 `tpTag`. 목록 줄을 누르면 글 보기 → 고치기·지우기
  - 진짜 서버에 올릴 때 `d1 migrations apply kimchibok-game --remote` 먼저

- **🎀 알바왕 세트** (id `maid`, `fk: 1`, 효과에 경험치 없음 — 사용자 결정, 부위마다 1~2%만) + **카페 알바비·팁 +10%** (`cafeP`, 6부위 = +60%, 가지고만 있으면 붙음. `cafeMul(fx)` → 서버 `/api/job/finish|quit`·`/api/me`의 job.pay, 화면 카페 창·손님 팁): 카페 창 탭 ☕ 카페 / 🎀 알바왕 (`CF_TABS`, `KINGS.cafe`, 서버 `/api/cafe/king`). 목표: 알바 30번 · 알바 레벨 10 · 손님 200 · VIP 15 · 알바 300번 · 알바 레벨 20(지팡이, 2026-11-22 30 → 20). 알바를 끝내거나 그만둘 때 `cnt.guest` · `cnt.vip` · `cnt.cafeLv`(알바 레벨 최고값)을 셈 (2026-11-22부터 센 수)
  - 그림: 사용자가 한 판에 그린 `내 디자인/스킨_메이드복.png` → `python scripts/img-export/bingo-skin.py "내 디자인/스킨_메이드복.png" 메이드복`(이제 판·이름을 인자로 받음) → 템플릿 `*_guide_메이드복.png` → town-art.py `tpl_set('메이드복', 'md')` → `md-*.webp`, game.html `MDS` · `TSK.maid` · `SUIT_IMG.maid` · suitParts case · `THEME_I.maid`
  - 머리띠·옷 위치 (2026-11-22 사용자 요청: 머리띠가 크고 낮았음, 옷 작았음) → `MDS.hat` [-18.5, -57.7, 37, 26.7] · `suit` [-11.75, -25, 23.5, 22.6]
- **능력치 버튼 +1 · +10 · +100** (`#statRows`, 서버 `/api/stats`는 한 번에 능력치마다 400까지)
- **휴대폰 사냥 현황판 물약 줄** (2026-11-22): 예전엔 휴대폰에서 `.hb-row.pot`을 숨겼음 → 이제 한 줄(체력 % 고르기 + 물약 개수 3칸, 작은 글씨)로 보임 (760px 이하 미디어 블록)
- **알바 중 건물 이용** (2026-11-22 사용자 요청): 알바 중에도 아무 건물·안내판을 눌러 창을 열고 사고팔 수 있음 (tap의 BUSY 처리, 자동 생활과 같음). 걷기·순간이동·채집·낚시·사냥·치복동은 그대로 막힘. 텃밭 심기·수확은 화면 `JOB_FARM`(farmPlant/farmHarvest) + 서버 `/api/farm/plant|harvest`의 `notWorking`이 막음
  - 세트 이펙트 (2026-11-22): `내 디자인/이펙트_메이드복.png` → town-art.py 14번 → `fx-maid.webp`, `RAID_FX.maid` (맑은 분홍, 크기 .62, 진하기 `a` .66 — setAura가 R.a를 씀)
- **레이드 정보창 접기**: `#raidMin` ▲/▼ → `.raidbox.min`(메시지·스킬·막대 숨김). 기억 localStorage `cbt-rbmin`, 기록이 없으면 휴대폰은 접힌 채로 시작
- **사냥왕 세트 테두리**: 원본 템플릿 가장자리가 흐릿해서 지저분했음 → town-art.py `tpl_set('사냥왕', 'hk', cut=110)`(알파 110 아래 지움)로 다시 만들고 `HKS` 위치표도 새 meta로
- **⚔️ 사냥왕 야채만** `BS`: 사냥꾼 쉼터 문 오른쪽에 서 있는 주민 (김참치·심어라와 같은 방식, 말 걸기 없음). 사냥왕 세트 전부(호랑이 모자가 헤어를 거의 가림) · 뾰족 머리 `h4` · 붉은 머리 `HAIR_COLORS[3]`. 9칸 안이면 7~15초마다 `BS_LINES`(사냥터·레이드 꿀팁, 향로 다음 단계, 허풍). `bsTick`, `bsTag`

### 화산 · 설원 사냥터 · 던전 포탈 · 7~9단계 장비 · 뽑기 Lv.15 — 2026-11-22 (#26, 테스트 서버 확인 중)
- **사냥터 2곳** (`FIELDS` tier 6·7): 🌋 불타는 화산 지대 `volcano` (85~105, 불꽃 도마뱀 · 용암 슬라임 · 화산 전갈 / 보스 용암 거인 `lgiant`) · ❄️ 얼어붙은 설원 지대 `snow` (105~125, 설원 늑대 · 서리 거미 · 얼음 정령 / 보스 설원 트롤 `troll`). 그림 `hbg-volcano/snow.webp`, `mon-flizard/lslime/vscorp/swolf/fspider/ispirit/lgiant/troll.webp` (mon-art.py)
  - 기믹 8개 (`GIMMICK`의 `burn`·`chill`): flame · magma · tail · erupt (화상: 피해 절반이 3초에 걸쳐) / frostbite · icetrap · shards · avalanche (빙결 쌓기, 3번이면 1.2초 얼어붙음). 서버 hunt.js는 예전처럼 cd·m·hp·slow만
  - 화면 game.html `GIM3` 블록 (mvMul 바로 뒤): `FIELD_AGGRO`(알아채는 거리 6~6.5칸 · 쫓는 속도 ×1.4 · 공격 간격 ×.8 · 동료 같이 덤비기 `pack`), `STAT3`(화상·빙결·돌풍 숫자), `ENV`(화산 분출 14~22초마다 3~4곳 · 설원 돌풍 18~28초마다 5초), `gimStart3/gimStep3/drawGim3/drawGround3/drawTop3/drawMe3/drawScreen3`
  - 화산 예고·용암은 `heatWarn`(그을린 땅 + 밑에서 차오르는 붉은빛 + 달아오른 가장자리, 울퉁불퉁 `blobPath`) · `lavaPool`(식은 딱지 테두리 + 흐르는 용암, 끝날 때 검게 굳음) · `lavaBall`(빛 무리, 검은 테두리 없음). 사용자: 납작한 주황 원·점선은 촌스러움 → 다시 쓰지 말 것. 화산 몬스터 크기 1.3~1.4 · 용암 거인 2.8 · 설원 몬스터 1.35~1.4 · 설원 트롤 3
  - 이펙트 game-vfx.js `vfxEnv(kind, o)` (화염·용암·불기둥·화상 / 서리·얼음·깨짐·눈보라) + 어두운 연기 `DK` 목록. 분위기 `drawAmbient`의 volcano · snow
  - 시험(`plan/sim-skill.mjs`, 환경 변수 `FI` 사냥터 번호 · `SETG/SETE/SETS` 장비 등급·강화·스킬 레벨): 화산 L95 시간당 경험치 검사 270만 · 궁수 193만 · 마법사 211만 / 설원 L115 374만 · 258만 · 292만, 쓰러짐 없음
- **던전 입구 포탈**: `scripts/img-export/dungeon-hole.py` → `dungeon-hole.webp` + meta `dungeon.hole`. game.html `drawDungeonSwirl` (사냥터 포탈과 같은 `portalSwirl`, 색 `PSW_PURPLE`)
- **보스 그림 선명하게**: mon-art.py가 보스(`BOSS` 목록)는 768px(원본보다 키우지 않음), 다른 몬스터는 256px. game.html `monRk(d)` = 몬스터 크기 배율에 맞춘 스프라이트 해상도 (`sprite(…, rk)`, PC 최대 10 · 휴대폰 6)
- 사냥 현황판은 `grid-template-columns: minmax(0, 1fr)` (안 내용이 280px보다 넓어져 오른쪽 글자가 잘렸음)
- 공략 게시판 하루 **3개** (`TIP.day`, 한국 날짜 0시부터 쓴 글 수, 지운 글도 셈)
- **무기·방어구 9단계** (`STAGES` 9, `maxSt`). 수치 `W_ATK`·`A_DEF`·`A_HP`·`DISMANTLE` 9칸, 이름 `ITEM_NAMES` 7~9 = 고대 룬 · 천상의 날개 · 핏빛 마왕(무기는 마검·마궁·마장)
  - 외곽선 다듬기 `scripts/img-export/edge_clean.py`의 `clean()` (두 스크립트가 같이 씀): 부스러기·작은 구멍 없애기 → 경계 부드럽게 → 가장자리 색을 안쪽 색으로(원본의 흐린 빛 번짐 제거) → 알파 살짝 흐림. 투구 크기 `HELM7_SC` (고대 .94 · 천상 .8)
  - 그림: `내 디자인/7,8,9 단계 검·활·스태프.png` → `weapon-art.py` → `w-<sword|bow|staff>-<7|8|9>.webp` (game.html `W7`, `w7Parts`: 칼은 위아래 · 활은 좌우를 뒤집어 그림) / `7,8,9 단계 장비.png` → `armor-art.py` → `a-<hat|armor|shoeL|shoeR>-<7|8|9>.webp` + meta `a7`(모자 얼굴 구멍 위치) → `A7`, `helm7`(구멍이 얼굴 너비에 맞게), `armor7`, `boot7`(한 짝씩). 6단계 이하는 예전 코드 그림, 아이콘 `itemImg`도 그림
- **뽑기 레벨 15** (`GACHA_ODDS` 15줄 × 9칸, 줄마다 합 100%, `GACHA_NEED`·`GACHA_COST` 15칸). Lv.1~10은 원래 표 그대로 (사용자 결정), 새 단계는 계단식으로 아주 낮게 시작: 7단계 Lv.8(0.1%) · 8단계 Lv.9(0.03%) · 9단계 Lv.10(0.01%)부터, 레벨마다 늘어 Lv.15에서 18% · 4% · 1% 안내판 확률표는 무기·방어구 9칸 표 두 개 (`gachaOddsOf`는 이제 그 줄 그대로)

### 서리 해골 군주 레이드 · 몬스터 모션 — 2026-11-22 (#27, 테스트 서버 확인 중)
- 세 번째 레이드 보스 **서리 해골 군주** (코드 id `lich`, 화면 이름은 모두 '서리 해골 군주', 그림 파일 이름만 '리치왕'). 정각·30분마다 `RAID_BOSSES = ['rdragon', 'ogre', 'lich']` 중 시각으로 정해진 무작위, 바로 앞 레이드와 같은 보스는 안 나옴 (`raidBossOf` → `raidBossN`, 화면·서버 같은 계산). 관리자 운영 탭 레이드 열기 버튼 3개
  - 관리자가 레이드를 열 때 정각·30분 모집 중이면 raid.js `/force`가 거절 (예전엔 정해진 보스로 덮였음)
- 패턴 (`raidPattern(start, 'lich')`): 얼음 가시 frost(조준) · 서리 폭발 nova · 얼음 광선 beam(조준) · 해골 소환 summon. 피해 `RAID_HIT`
- **해골 병사** (game-rules.js `LICH`, `lichSkHp`, `lichSkN`, `lichSkPick`): 병사 · 궁수 · 거인. 소환 수 = 참여 인원 + 2 (3~7, 5마리 이상이면 거인 하나). 체력 = 평균 초당 피해 × 5초 × 종류 배율
  - raid.js가 해골 위치·체력·목표를 정하고(모두 같은 해골을 봄) 1초마다 `sk: [[id, 종류, x*10, y*10, 체력‰, 목표 id]…]`. 화면은 해골 피해를 `{t:'p', s: {해골 id: 피해}}`로 보고 (`lichDeal`, `RD.skAcc`). 살아 있는 사람이 없으면 해골 지움
  - 해골이 살아 있는 동안 보스가 1초에 `LICH.heal`(0.8%) 회복 → 체력 바 '💚 회복 중'. 자동 공격·스킬·요정은 해골 먼저 (`lichTgt`, `RD.skTgt`), 스킬은 둘레 해골에 40%
  - 해골 공격은 화면이 계산 (`lichUpdate`: 근접 · 궁수 서리 화살 `RD.arr`, 맞으면 `raidHurt`)
- 그림: `scripts/img-export/lich-art.py` (PYTHONUTF8=1) → 보스 조각 `lk-cape/larm/body/rarm/head` (팔은 맨 위에 그림), 배경 `lich-bg`, 해골 `lk-sk1~3`, 스킨 `lc-*`(스킨 판 `스킨_리치왕.png` → 템플릿 `*_guide_리치왕.png`), 세트 이펙트 `이펙트_서리 해골 군주.png` → `fx-lich`
  - game.html `drawLich`(조각 합성 + 테두리, 숨쉬기·팔 휘두르기, `RD.ldx/ldy`로 좌우·상하 조금 돌아다님), `lichWarn/lichStrike/lichGround/lichTop`(얼음빛 이펙트), `lichAmbient`, `lichSkDraw`
- **세트 효과 = 빙결** (`fx.frz`, 테마 `SKIN_THEMES`의 lich, 스킨마다 경험치 없음): 사냥터는 기본 공격이 맞으면 확률로 몬스터가 `FREEZE.sec`(0.9초) 얼음 (보스는 절반), 레이드는 그 공격 +30% (`FREEZE.raid`, `raidDps`에도). 3부위 이상이면 등 뒤 문양 `RAID_FX.lich`
- 뱃지 = 서리 해골 군주 스킨 6개, 아이콘 ☠️ = game-icons `lich`
- **모션 그림 (첫 적용)**: 공격 · 쓰러짐 두 장면만 (평소·걷기는 기본 그림)
  - 해골 병사: `내 디자인/해골 병사, 해골 궁수, 해골 거인 모션.png` → lich-art.py 3-2 → `lk-sk<번호>-atk/dead.webp`. game.html `LKM`(발 x 비율 · 바라보는 쪽), 공격하면 `o.pose` 0.4초, 쓰러지면 `LK_DIE` 1.5초 동안 쓰러진 그림
  - 사냥터 몬스터: `내 디자인/<이름들> 모션.png`(위 줄 공격 · 아래 줄 쓰러짐) → `scripts/img-export/mon-motion.py` → `mon-<종류>-atk/dead.webp`. 모션 판은 기본 판보다 크게 그려져 있어서 `SETS`의 R(얼굴 크기 비교)로 나눠 기본 그림과 같은 배율로 저장. 출력되는 발 비율을 game.html `MON_MO`에 적기
  - 모션 그림이 있는 몬스터는 맞거나 죽을 때 하얀 덮개를 옅게 (`monSprite`의 `wa` .42, 다른 몬스터 .92 — 2026-11-23 사용자)
  - `drawMon`: 공격(`m.pose` 0.4초, 기믹 예고·실행 중)이면 atk, 죽으면 dead를 0.9초 보여 준 뒤 0.4초에 사라짐. 지금은 화산 지대 4종 + 설원 지대 4종 (새 판을 받으면 SETS에 한 줄 + MON_MO)
  - 설원 모션 판은 기본 판보다 작게(약 0.7배) 그려져 있었음 → R 값은 노란 눈 사이 거리로 잼. 발 자리는 눈 가운데가 기본 그림과 같은 곳이 되게 (공격 이펙트 때문에 아래쪽으로 재면 어긋남). `python mon-motion.py swolf`처럼 인자로 판 하나만 다시 만들 수 있음

### 황금 던전 — 2026-11-22 (#27, 테스트 서버 확인 중)
- 시험 (Lv.62 검사, 초당 피해 약 9만, 화면 전투): 30초에 13~14단계, 약 32만 골드
- 던전 입구 `dungeon`(game-map.js 20번, `soon` 없음) → **던전 고르기** `dgSelect` (목록 `DUNGEONS`, 새 던전은 한 줄 추가 · `soon`이면 '준비 중') → 고른 던전 안내 `gdgSheet` ('← 던전 목록', 티켓 · 한 마리 골드 · 내 기록 · ⚡ 즉시 소탕 / ⚔️ 입장). 사냥 가이드(`GUIDE()`)에도 한 줄
- **v2 (사용자 요청)**: 화면에서 진짜로 싸움. 몬스터는 걸을 수 있는 바닥(`GOLD_DG.walk`) 가장자리 아무 데서나(`gdEdge`) 0.075초마다 하나씩 나와 나에게 걸어옴(사냥터와 같은 속도 `spd` 85). 20마리가 다 나오면 잡든 못 잡든 바로 다음 스테이지 → 못 잡으면 쌓임. 붙으면(`touch`) 1초마다 몸통박치기
  - 사용자: "진행이 빠르다고 했지 게임 자체를 빠르게 하면 안 돼" → 걷기·공격 속도는 그대로, 나오는 것만 빠르게
  - 캐릭터는 직접 움직임 (화살표·끌기·바닥 누르기 = `RD.goal`), 가만히 있으면 맵 가운데로 돌아가서 그 자리에서 싸움 (2026-11-22)
  - **전투는 사냥터와 똑같음** (2026-11-22 사용자 요청): `enterGd`가 전역 `HT`에 던전용 상태 `{gd: true, f: {id: 'gdg'}, mons: RD.mons, …}`를 넣어서 사냥터 함수(`hitMon`·`shoot`·`applyHit`·`castSkill`·`skHit`·`fairyTick`·`pierceShot`·`cleaveAround`·`hitMe`·`usePotion`·`drawFx`)를 그대로 씀 → 치명타·필살기·광역·관통·연쇄·요정·돌진·검기·흡혈·빙결·버프·보호막·회피·물약·회복 모두. `killMon`은 `HT.gd`면 `gdKill`(골드만). 체력은 `me.hp`(들어갈 때 가득, 나오면 예전 값 `RD.hpSave`). 마신 물약은 `/api/gdg/end`의 `pots`로 서버에서 뺌
  - 남는 피해 넘기기 `gdCarry` (applyHit 안, `HT.gd`만): 쓰러뜨리고 남은 피해를 `GOLD_DG.carry` 2.5칸 안 다음 몬스터에게 차례로 (몬스터가 1초에 13마리씩 나와서 한 번에 한 마리면 못 따라감). 총 피해는 같아서 서버 상한 그대로
  - `took()`의 '서버에 사냥이 없으면 exitHuntView'도 `HT.gd`면 건너뜀 (예전엔 던전 중 아무 응답이나 오면 HT가 사라져 매 장면 오류 → 멈추고 아무것도 안 잡혔음)
  - 갈라지는 곳: `update` 디스패치는 RD가 먼저라 그대로, `syncBars`·`huntSync`·카메라 쏠림·끌기 막힘은 `HT.gd`면 건너뜀. 새로 `if (HT)` 코드를 쓸 때 던전도 HT가 있다는 것 주의
  - 맵 30×20칸 (예전 24×16, 사용자: 캐릭터·몬스터 더 작게), 몬스터 크기 .85 + 단계×.03 (최대 1.3)
  - 체력 `gdgHpF` = 0.22 × **2.25** (2026-11-22 두 단계 더 잡게 1.1 → .22 · 14단계부터 단계마다 ×`hardMul` 2 더 (`hard` 14, 한 단계 ×4.5. 랭킹 1위 Lv.108 마법사도 11~12단계라 아직 아무도 안 닿음) · 직업 균형 (enterGd가 D 복사본에): 검사 광역 `cleaveK` .15 · 공격력 `clsAtk` 검사 .85 · 마법사 1.2 · 체력 `clsHp` 마법사 1.3 · 몬스터 방어 무시 `pen` .6(biteDmg의 mon.pen). 시험은 직업마다 그 능력치 166으로 (테스트 계정은 힘 위주라 그대로 비교하면 검사만 유리): 검사 12~13 · 궁수 12 · 마법사 9~12 · 목표는 매 순간 가장 가까운 몬스터 · 날아가던 공격은 목표가 죽으면 3칸 안 다른 몬스터로)^(스테이지−1) (골드 ×2보다 빨리 세짐, 사용자: 보상이 너무 기하급수로 늘어남). 시험: 초당 피해 373 → 5단계(12초에 쓰러짐) · 2천 → 7 · 8천 → 9 · 3만 → 10 · 12만 → 11
- 서버: `/api/gdg/run`(티켓 1장 + `life.gdg.cur = {at, dps}`) → 끝나면 화면이 `/api/gdg/end {kills: [스테이지별 처치 수], died}` → `gdgCap`이 정리 (잡은 체력 합 ≤ 초당 피해 × `capK` 6 × 싸운 시간, 그 단계가 나올 시간이 지났을 때만. 앞 단계를 다 못 잡아도 뒤 단계 처치 인정 · `best`(소탕)는 처음부터 이어서 다 잡은 단계까지) → 골드. 10분 지난 입장은 무효. `/api/gdg/sweep`(best가 있어야). **티켓**: 가진 수 `life.gdg.n` (최대 `GOLD_DG.tixMax` 10), 한국 날짜가 바뀔 때마다 `tickets` 3장씩 충전 (못 들어온 날도 쌓임, 10장 넘게 가진 건 안 줄임). 계산은 game-rules.js `gdgTix` 하나 (화면·서버 같이), 서버 `gdgTicket`이 저장. 예전 `used`는 처음 읽을 때 남은 수로 바꿈. 나중에 티켓을 팔 때는 n에 더하기만 하면 됨. 사냥 중·알바 중엔 거절. D1 migration 없음 (life 안). 예전 `gdgSim`(서버가 결과를 정하던 방식)은 없앰
- 화면 game.html "🪙 던전" 블록: 빙고처럼 `RD = {gd: true, …}` 자리 (RW/RH · updateRaid · renderRaid · raidHud · leaveRaid · raidMsg에서 갈라짐). `enterGd` → `gdUpdate` → 끝나면 `gdSend`(한 번만) → `gdFinish`(결과 창). 나가기 = 지금까지 잡은 만큼 받고 끝
- 그림: 배경 `내 디자인/황금 던전 배경.png` → `scripts/img-export/gold-art.py` → `gdg-bg.webp`(들어갈 때 loadArt) / 몬스터 `황금 고블린, 황금 거미, 황금 골렘, 미믹.png` → mon-art.py (`ggoblin gspider ggolem mimic`) → drawMon 그대로 씀 (`gdgKind`)
- 티켓 그림 `내 디자인/황금 던전 티켓.png` → gold-art.py (edge_clean으로 다듬고 검은 테두리 6px를 그림에 넣음) → `gdg-ticket.webp` → 안내 창 `.gd-tk` · 결과 창 `.gd-tk.sm`

### 개발자 버튼 · 업데이트 알림 · 복사 — 2026-11-22
- **개발자 버튼은 테스트 계정, 또는 테스트 서버(이 컴퓨터)에서는 관리자 누구나** (김치복도): 화면 `DEVB()` = 닉네임 '테스트' 또는 `TEST_SRV`(API가 진짜 서버가 아님), 서버 admin()의 `isDev` = 닉네임 '테스트' 또는 요청 주소가 localhost/127.0.0.1 (wrangler dev). 사냥터 ⚡ 바로 소환 · 레이드 ⚡ 바로 시작 · 🛑 강제 종료 · 🧪 치트 탭 · 황금 던전 🧪 티켓 초기화(치트 k `gdg` = 10장)
  - 주의: `DEV`라는 이름은 이미 기기 번호(cbt-dev)로 쓰고 있음
- **업데이트 알림 창** `showUpdPop` (2026-11-23 사용자: 이모지 없이, 너무 짧지도 않게 → 못 본 업데이트 최신 3개의 큰 소식 h(없으면 분류)를 '굵은 제목 + 한 줄 설명(70글자)'으로 8줄 + '외 N개', 이모지는 `noEmo`로 지움): 로그인 뒤 `UPDATES[0].n` > localStorage `cbt-upd`이면 요약(업데이트에 `h: [[큰 소식, 한 줄 설명]…]`이 있으면 그것, 없으면 분류마다 첫 줄 + 외 N개. 큰 업데이트는 h를 직접 적기) · '다시 보지 않기' 체크(체크하면 그 번호 저장, 안 하면 다음 접속 때 또) · 전체 내용 보기(마을회관 업데이트 탭) · 확인(그다음 시작 안내)
- 마을회관 → 업데이트 탭의 업데이트마다 **📋 복사** (`updCopy`): `[치복 온라인 업데이트 #N] 제목 (날짜)` + `■ 분류` + `- 줄` 글로 클립보드에 (공지용)
- **채팅 레벨**: 채팅 이름 왼쪽에 `[Lv.N]` (`.chlv`). town.js say 메시지에 `lv: a.look?.lv` (최근 채팅 다시 보내기에도 같이 들어감), 화면 `addChat`의 `m.lv`
- **테스트 서버 자동 재시작**: `test-server.ps1`의 게임 서버 창이 wrangler가 꺼지면 남은 workerd를 끄고 3초 뒤 다시 켬 (코드를 고칠 때 wrangler dev가 다시 불러오다 가끔 죽음)
- **프리셋 바로 바꾸기**: 10분 쿨타임 중에 프리셋을 누르면 `ask` 확인 창 → 레벨 × 1,000 골드(`presetSkipCost`, 100레벨 = 10만)를 내고 바로. 서버 `/api/preset/use {i, pay: 1}`가 `spend`
- **바로가기 추가**: 이벤트·쉼터·던전·무한탑·볶음밥·낚시/농사/사냥순위·건의·공략·가이드 (`PLACES` 끝, `placeOpen`의 bid 표에도)
- **랭킹 1위로 플레이** (테스트 서버만): 관리자 화면 → 🛠️ 운영 맨 위 큰 버튼 (`TEST_SRV`, `.top1-go`). 서버 `/api/admin/play-top`(localhost만)이 settings `top_char`(진짜 서버 레벨 1위 캐릭터 한 줄)를 내 캐릭터에 덮어씀 (닉네임 그대로, 처음 한 번 내 캐릭터를 `my_char_<id>`에 기억) · `/api/admin/play-back` = 원래대로
- **그림 테두리 해상도** (2026-11-22): `outlineOf(im, w, h, O, RR)`는 그리는 판의 배율(`inkSil`이 `g.getTransform()`으로 잼, 0.5 단위·최대 12)로 테두리를 만듦. 예전엔 늘 2~2.6배라 크게 그리는 보스(설원 트롤 ×3 등)는 그림만 또렷하고 테두리가 흐리고 지저분했음
  - 1위 데이터는 **한 번만** 받아 둠 (2026-11-22 SnowDrab Lv.108, `game-worker/scripts/copy-top.mjs`). 사용자가 다시 받으라고 할 때만 실행. `copy-to-local.mjs`는 settings를 비울 때 top_char는 남김
- **서리 해골 군주 더 공격적으로**: 공격 사이 2.6~4.2초(예전 3.4~5.4), 얼음 가시 4~6개, 예고 frost 1.15 · beam 1.3 · nova 1.5 · summon 1.9초

### 마을 금고 · 가방 티켓 — 2026-11-23 (#35)
- **🏦 마을 금고**: 골드를 쓰는 **모든 곳**(#36, 사용자 요청)의 × `HALL_FUND.rate`(1%, game-rules.js): `spend()`가 자동으로 `fundAdd`, `spend` 없이 `c.gold -=` 하는 곳(알바 고용·집 짓기·집 단계)도 `fundAdd`. 빼는 것: 공동 건설 기부(이미 마을로 감) · 쓰러져 잃은 골드 · 치트. 스킬 뽑기 반환은 `fundAdd(c, -back)`. 새로 골드를 쓰는 기능은 `spend`를 쓰면 저절로 들어감 → `c._fund` → play()가 저장 뒤 `UPDATE village SET fund = fund + ?` (테스트 · zz 계정은 안 셈). 플레이어 비용은 그대로 (사라지는 골드의 일부를 따로 세는 것). D1 `village.fund` REAL (`migrations/0025_hall_fund.sql`). `world()`의 `fund` → `/api/news`의 village → 화면 `villageView` 맨 위 `.vfund` (마을회관 → 공동 건설 탭). **쓸 곳은 아직 없음** (사용자가 나중에 정함). 다른 비용도 모으려면 그 기능에서 `fundAdd`만 부르면 됨
- **분수 값 = 레벨 × 100** (큰 소원 × 1,000): `wishCost(lv, big)` (game-rules.js, `WISH.cost`·`WISH.big`은 이제 레벨당 값). 서버 `/api/wish`·화면 분수 창·전광판 글이 같이 씀. 잭팟 최소 금액(index.js `jackpot`)은 예전처럼 `WISH.cost × jpMul`
- **🥇 랭킹 1위 딱지**: 서버 `tops(env)`가 2분에 한 번 4종 1위 id를 구함 (테스트·zz 빼고): `lv` 레벨(Lv.10부터) · `fish` 낚시 많이(`fishing.count`) · `farm` 농사 많이(`farming.count`) · `hunt` 사냥(`life.cnt.kills`) → play() 응답마다 `tops` → 화면 `api()`가 `TOPS`. 딱지 표 `TOP_TAGS` (1위 빨강 · 낚시왕 파랑 · 농사왕 초록 · 사냥왕 주황), `topTagsOf(id)`. 이름표 `nameTagAt`의 칭호 오른쪽(칭호와 한 덩어리로 가운데, 칭호 없으면 왕관만 그 줄 가운데 — 2026-11-23 사용자), 채팅 `addChat`의 `uid` → 맨 앞 `.toptag` (치지직 꼬리표보다 앞). 여러 개면 지금은 나란히 다 붙음 (사용자가 나중에 정하기로). 딱지가 하나라도 있으면 채팅의 치지직 꼬리표는 안 보임 (#36)
- 캐릭터창 → 가방 지갑(`renderWallet`)에 황금 던전 티켓 칸 (`gdLeft()`, 그림 `.wtk`)

### 레드 드래곤 레이드 개편 — 2026-11-23 (#37)
- 패턴(game-rules.js `raidPattern`의 레드 드래곤 부분): 공격 사이 2.2~3.6초(예전 3.2~5.2), 예고 1.1~1.4초, 연속기 `sweep2`(불길 좌우) · `tail2`(꼬리 두 번) · `roarRain`(포효 → 운석). 실제 패턴 종류는 breath · meteor · tail · roar · dive 그대로라 서버(raid.js 조준)는 안 바꿈
- 🌋 **급강하 `dive`** (`RDIVE = {warn 3.6, back 2.8, y 12.5, hit .5}`): 약 22~28초에 처음, 그 뒤 38~48초마다. 앞뒤로는 다른 공격 없음(`busy`). 충격파 = 최대 체력 50%, 피할 수 없음(보호막·회피·광폭화 무시), 체력 1은 남김
  - 화면 `rdPos(e)` = 드래곤 자리 {x, y 땅, z 높이, sq 웅크림, fl 날갯짓}: 웅크림 → 날아오름 → 하늘(그림자만 가운데로) → 떨어짐 → 충격파(`shock` fx) → 다시 날아 제자리. 하늘에 있으면 자동 공격·스킬 안 함, 땅에 내려오면 그 자리를 때림(`DA`). 예고 그림 `diveWarn`
- 동작 `rdMotion` → `drawDragon(…, m)`: 날갯짓 세기·속도(fl), 웅크림(sq), 몸 기울기(rot), 머리 앞뒤(hy). 불 뿜기 전 고개 젖힘 → 뿜을 때 내밂, 꼬리 휩쓸기 때 비틀기(`RD.tailAt`), 운석·포효 때 고개 들고 퍼덕임, 평소 숨쉬기·흔들림

### 벌목왕 · 벌목/채굴 랭킹판 · 왕 딱지 하나 · 전직의 숲 — 2026-11-23 (#37)
- **벌목왕 세트** (id `lumberking`, `fk: 1`, 경험치 효과 없음): 사용자 그림 한 판 `내 디자인/스킨_벌목왕.png` → `scripts/img-export/lumber-skin.py`(부위별로 잘라 사이버 전사 틀 자리에 맞춤, 도끼는 27° 세우고 좌우 뒤집음, 모자·눈은 ×1.3) → `*_guide_벌목왕.png` → town-art.py `tpl_set('벌목왕', 'wk')` → `wk-*.webp`, game.html `WKS` · `TSK.lumberking`. 세트 이펙트 `이펙트_벌목왕.png` → `fx-lumberking`, `RAID_FX.lumberking`
  - `KINGS.wood` (손으로 벤 목재 `cnt.wood` 100개마다, 순서대로), 서버 `/api/wood/king`, 벌목소 창 탭 🪓 벌목왕 (`LS_TABS`), 받을 게 있으면 벌목소 위 ❗. `SKIN_THEMES`·`AURA_SETS`에도
  - **주의**: town-art.py를 통째로 돌리면 meta.json을 새로 써서 다른 스크립트(lich-art·armor-art 등)가 넣은 값이 사라짐 → 돌린 뒤 `git show HEAD:assets/img/town/meta.json`과 합칠 것. 세트 하나만 다시 만들 땐 tpl_set만 따로 실행
- **벌목 랭킹판** `woodrank` (28,13) · **채굴 랭킹판** `minerank` (67,13): game-map.js **22번**. 그림 `내 디자인/벌목 랭킹, 채굴 랭킹.png`(한 장에 둘) → town-art.py가 가운데로 나눠 `b-woodrank`·`b-minerank`. 서버 `/api/rank?k=wood|stone` (`cnt.wood`·`cnt.stone` = `/api/gather`만 셈). 화면 `gatherRankSheet`, 벌목소·채석장 창 아래 '🏆 랭킹판' 버튼
- **왕 딱지** (#35의 랭킹 1위 딱지): 기부왕 `give`(village_give.score) · 강화왕 `enh`(ENH_SUM) · 수입왕 `earn`(life.earn) 추가 (`TOP_KEYS`, `TOP_TAGS`). **하나만 보임**: 고른 것 `life.toptag` (`/api/toptag {k}`), 서버 `tops()`가 딱지 가진 사람들의 고른 값을 `pick`으로 같이 줌 → 화면 `topTagOf(id)` (고른 것이 없거나 이제 아니면 첫 번째). 화면 이름은 **👑 왕관** (2026-11-23 사용자: '딱지'라는 말은 안 씀). 캐릭터창 칭호 오른쪽 `#meTop`(2026-11-23 사용자: 칭호와 같이 가운데, 다른 왕관 수 +N은 안 보임)을 누르면 왕관 창 `crownSheet` (7개 모두: 가진 것은 '쓰기', 쓰는 중 ✅, 못 가진 것은 🔒 + 얻는 법 `CROWN_HOW`)
- **전직의 숲** (`assets/js/game-jobc.js`, 28×22칸): 타운 벌목소 위쪽 길 끝 (29.9, 0) 근처로 올라가면 들어감 (`JOBC_TOP`, update에서 확인 → `enterJobc`). `me.room` = **-2** (`JOBCR`, town.js도 -2 허용). 둘레 2칸은 모두 막고 나무로 빽빽이, 남쪽 가운데 입구(`CGATE_X`)만 열림 → `CEXIT_Y`보다 내려가면 타운 길 끝으로
  - 가운데 **전직 센터** `JOBC` (10×4, `soon: 1` → 준비 중 창 + 공사중 표지판). 그림 `내 디자인/건물_전직 센터.png` → `b-jobc`. 화면 `renderJobc`, `jcPaint`(바닥은 처음 들어갈 때 `MAP_C`로), `jcBldAtW`
  - 위치 저장은 room이 있으면 안 함 → 새로 고침하면 타운(마지막 저장 자리)
  - 들어갈 때 숲 전체가 들어오는 배율(`min(W/숲 너비, H/숲 높이)`, 최소 .7)로 축소 (`S.jcZoom`에 마을 확대를 기억 → 나오면 `setZoom`으로 되돌림). 숲 안에서도 마을처럼 확대·축소 자유 (예전엔 화면을 꽉 채우는 배율 아래로 못 내렸음). 전직 센터 12×4칸 (6,8)~, 그림 배율 `BSC.jobc` 1.3
- **🎖️ 전직관 NPC 3명** (2026-11-23, 테스트 서버 확인 중): 전직 센터 앞 돌 마당에 ⚔️ 전사 전직관 헤럴드 · 🏹 궁수 전직관 델빈 · 🔮 마법사 전직관 멀린 (game.html `JCN`, 서 있기만 함. 2026-11-23 사용자: 모자 1.2배 · 헤럴드 어두운 피부·검은 숏컷 · 델빈 금발 가르마 · 멀린 하얀 피부·은빛 긴 단발, 모자를 써도 헤어 보임). 8칸 안이면 한 번에 한 명씩 돌아가며 전직 권유 (`JCQ`, `jcTick`, 대사 `JC_LINES` + 내 직업이 같으면 `JC_MINE` / 다르면 `JC_OTHER`), 이름표 `jcTag`
  - 누르기·스페이스바 → 전직 창 `jcSheet` (bsOpen 틀, id `jc_<직업>`, 색 `BC.jc_*`): 위 카드 = NPC 그림(`.jc-pic`, drawChar) + 말풍선, 탭 📜 안내 · 🎯 조건 · ✨ 전직, 아래 '✨ 전직하기'(꺼짐). **사용자가 내용 구상 중이라 탭 내용은 빈 칸(준비 중)** — 정해지면 jcSheet의 탭별 body만 채우기
  - 전용 스킨(NPC만, 플레이어는 못 얻음 — HATS·SUITS·WSKINS에 없음): `jcw` 전사 영웅 · `jca` 궁수 영웅 · `jcm` 마법사 영웅. 원본 `내 디자인/스킨_<전사|궁수|마법사> 영웅.png` (모자·옷·눈·무기 1개) → `PYTHONUTF8=1 python scripts/img-export/hero-skin.py` (판 자르기 + town-art.py의 tpl_set만 꺼내 돌려 meta.json의 jw·ja·jm만 고침) → `jw-/ja-/jm-*.webp`, game.html `JWS/JAS/JMS` · `TSK` · `SUIT_IMG` · suitParts case
- **벌목소 이사** (game-map.js **23번**): (22,11) → (17,11), 예전 자리는 숲 땅. 북쪽 숲길을 지우고 `road(..., 34)` 하나로 맵 위 끝 (30, -1)까지 다시 그림 + 벌목소 문 길 `road(..., 35)`. 전직의 숲 입구 `JOBC_TOP` x 29.7. 벌목 랭킹판도 벌목소 바로 오른쪽 (22,13)으로 같이 옮김
- **드래곤 떨림**: `drawDragon`의 날갯짓 박자를 `sin(t × 속도)` 대신 장면마다 쌓음 (`drawDragon.ph`). 속도(`m.fl`)가 바뀔 때 박자가 튀어서 급강하 뒤 내려앉을 때 떨렸음. 박자 계산에 속도를 곱하지 말 것
- **오른쪽 📖 가이드 버튼 없앰** (2026-11-23 #39, 사용자): `#guideBtn`·휴대폰 메뉴 줄 모두. 가이드 책(`openGuideBook`)은 시작 안내 창 '📖 가이드' · 초보자 가이드 게시판에서
- **휴대폰 사냥 중 위쪽 칩 한 줄** (2026-11-23, 사용자): `body.hunting .hud`는 오른쪽 여백 0 · 줄바꿈 없음, 칩은 넘치면 …으로 줄어듦(돈 칩은 안 줄어듦). 초보자 칩은 휴대폰 사냥 중 `🌱 ×2 ~Lv50`으로 짧게 (syncBars)
- **휴대폰 사냥터 ⚙️ 설정 버튼** (2026-11-23, 사용자): 사냥 중(레이드·빙고·던전 포함 `body.hunting`)엔 ☰ 메뉴가 숨어서 `#setBtn`을 오른쪽 위에 보임, 칩 줄은 오른쪽 46px 비움 (760px 이하 미디어 블록)
- **휴대폰 사냥 현황판 자리** (2026-11-23 #39): 760px 이하면 0.5초마다 `.hud` 칩 줄의 아래 끝을 재서 `#huntBox`의 top을 그 밑(최소 56px)으로 (`setHbMin` 바로 아래 블록). 버프·쿠폰 칩이 안 가려짐
- **소원 결과 팝업** (2026-11-23 #39): `doWish` → `wishPop(아이콘, 글, 큰것)` 화면 가운데 3초(`#wishPop`, 누르면 바로 닫힘, 잭팟·황금기는 금색 테두리). 휴대폰은 화면 너비 가득(양옆 16px)·위쪽 70px·글씨 작게, 등장 애니메이션 `wpInM` (left 50% + translate만 쓰면 너비가 절반으로 줄어 글자가 끊겼음 → `width: max-content`)
- **마을 오른쪽 ⛲ 분수 버튼** (2026-11-23 #39): `.side`의 자동 버튼 다음 `#wishBtn`(`.wishbtn`, 휴대폰에도 보임, 사냥 중엔 .side가 숨음). 1초 setInterval이 `#wishBtn`·`#hbWish`의 `on`을 같이 정함
- **사냥터 현황판 ⛲ 버튼** (2026-11-23 #38): `#hbWish` → `openWish()` (사냥 중에도 열림, 레이드·빙고·던전은 안 열림). 서버 `/api/wish`의 townOnly 뺌. 쿨타임 중엔 연하게(흐림·회색), 빌 수 있으면 선명한 금색 + 점(`.hbwish.on`, 현황판 시간 갱신 때). 사냥 중엔 분수 위 townFloat 안 띄움
- 분수 '나올 수 있는 것': 처음엔 이름만, 제목을 누르면 펼침 (`S.wodOpen`, data-x `wod`) → 한 줄에 하나 (`.wodds`: 이름·설명 | 막대 | 확률). 분수 창의 '지금 받고 있는 버프' 칸은 없앰 (사용자 요청). 위쪽 📘 축복 칩도 설명 창 (`buffPopShow(sec, bless)`)

### 소원 분수 개편 — 2026-11-23 (#37, 사용자 결정)
- 꽝 없음. 빌 때마다 📘 **분수의 축복** = 경험치 +20% 3분 (`WISH_BLESS`, 저장 `life.wbl` = 끝나는 시각, 버프 칸과 따로 → `buffFx`가 더함, 화면 위 칩 `#blessChip`) + 결과 하나
- 표 game-rules.js `WISH_K` = [id, 아이콘, 이름, Lv.1 확률, Lv.100 확률]: 음료 50→30 · 공격력 버프 10→18 · 골드 버프 10→18 · 경험치 버프 10→18 · 빙고 코인 5 · 황금 던전 티켓 3→5 · 황금기 2→5.7 · 잭팟 10→0.3 (2026-11-23 #40 사용자: Lv.100 잭팟 1 → 0.3, 줄어든 만큼 황금기). 그 사이 레벨은 고르게 (`wishOdds(lv, pick)`, 100레벨부터 100 값). 개수 `WISH_N` (음료 10~100 · 빙고 코인 10~30 · 티켓 1~3)
- 2026-11-26 사용자 (#70 뒤 바꿈): **잭팟은 Lv.1 10% → 랭킹 1위 레벨에서 0.5%(최저)** (`WISH_JP = {min, top}`, `setWishTop`: 서버 `tops()`가 1위 레벨 `lvN`도 구하고 `/api/wish`가 굴리기 전에 넣음 · 화면은 응답의 `tops.lvN`으로). 늘고 주는 몫은 황금기에서. **Lv.50까지는 잭팟 0%** (`WISH_JP.noLv`, 그 몫은 음료로) · **Lv.51 10%에서 시작해 1위 레벨 0.5%까지 고르게**. 아래 줄은 옛날 이야기 → ~~잭팟만 Lv.150에서 0.3%~~ (`WISH_JP_LV`, wishOdds가 잭팟을 Lv.1~150으로 따로 계산하고 차이는 황금기에서 빼고 더함 → Lv.100 잭팟 3.56% · 황금기 2.44%, Lv.150 잭팟 0.3% · 황금기 5.7%). 다른 결과는 그대로 Lv.100 기준
- 버프 30분 (`WISH_BUFF_MIN`), 세기 `wishBuff(k, lv)`: 공격력 +20% · 골드/경험치 +50%(Lv.1) → +30%(Lv.100) · 황금기 = 공격력 +20→30% · 골드·경험치 +50% · 필살기 확률 +5%p. **골드 버프 = goldP + fishP + farmP** (사냥 골드 · 물고기 값 · 작물 값). 황금 던전 골드는 원래 goldB를 안 써서 자동으로 빠짐. 버프는 받을 때의 `fx`·`d`를 `life.buff`에 같이 저장 (예전 버프는 `BUFFS[k].fx`)
- 💎 큰 소원(값 10배): 노릴 효과(`WISH_PICK`, 음료·잭팟 빼고 6개) 하나를 골라 그 확률 2배, 늘어난 만큼 음료에서 뺌. 화면은 분수 창 '큰 소원으로 노릴 것' 버튼 (이 기기 localStorage `cbt-wpick`, 기본 황금기), 서버 `/api/wish {big: 1, pick}`
- 음료는 무작위 종류(꽉 찼으면 자리 있는 종류) 999까지, 티켓은 `HUNT_TIX.max`(99)까지. 결과 `rollWish(lv, pick)` = {k, n, t}를 `b._o`에 기억 (다시 시도해도 같게). 예전 `WISH_TABLE`·`wishTable`은 안 씀
- 잭팟 당첨자 기록·표시는 최근 5명 (`fountain_win`)

### 가챠 확률 공개 · 분수 버프 설명 — 2026-11-23 (#37)
- 가챠센터 안내판 확률 탭(`SIGN_INFO.gacha.odds`): 등급 표(확률·수치 배율 `GRADES.m`·옵션 개수 `OPT_N`·옵션 세기 `OPT_G`) + 무기/방어구 옵션 표 (`optRange(key, st, g)` = rollOpts와 같은 계산, game-rules.js). 옵션·등급 숫자를 바꾸면 표도 저절로 바뀜
- 뽑기 결과(`showPulls`) 정렬: 교체할 만한 것(착용 선택 또는 `pullBetter`) 먼저, 그 안팎으로 공격력(무기)·방어력(방어구) 높은 순 → `itemPower` 순. 카드의 `data-x="card:i"`는 가방 원래 번호 그대로
- 안내판도 마우스 올림 표시: `hoverAt`에 `signAtW` (나무보다 앞), `drawSign`이 `hvTick`·`glowSp` (나무와 같은 크기 `HV_UP.node`), 누르면 `S.pick`로 테두리
- 분수 버프 칩 `#buffChip` 설명 `.bufpop` (`buffPopShow(sec)`, `buffPopHide`, `BFP`): PC(hover·pointer fine)는 마우스를 올리면, 휴대폰은 누르면 5초, 빈 곳을 누르면 닫힘. 남은 시간은 1초마다 갱신

### 분수 쿨타임 마을 사건 반영 — 2026-11-23
- 마을 사건 '별이 빛나는 분수'(쿨타임 절반)를 서버만 알고 화면은 늘 5분으로 계산해서, 화면이 버튼·말풍선을 막아 적용 안 되는 것처럼 보였음 → game-rules.js `wishCd(t)` 하나를 서버 `/api/wish`와 화면(분수 창·⛲ 버튼·머리 위 🪙·현황판)이 같이 씀. 분수 창 시간 꼬리표에 '(⛲ 별이 빛나는 분수)'

### 와일드헌터 이펙트 초록 발광 — 2026-11-23
- game-vfx.js: 초록 모드(`gm`, `GRM`)면 흰 심 대신 밝은 연두 (`glowG`, 흰 줄 `GRW` #c8ff9a), `PAL_T.green`을 더 진한 초록으로. game-jobfx.js 와일드헌터 바람색 `WG` #9be86a, 흰 줄은 `WGL`

### 📊 세부 기록 (나중에 '○○왕'·랭킹용) — 2026-11-23 만듦, **본 서버 기록 시작일: 2026-11-23 밤 (#42 배포)**
- 사용자 요청: 지금부터 세어 두고 나중에 실제 기능(가챠왕 등)을 만들 때 씀. **기록 시작 전 값은 0** → 기능을 만들 때 '○월 ○일부터 센 기록'이라고 안내하거나 예전 몫은 추정
  - 사람마다 처음 센 시각 = `life.st0` (배포 뒤 그 사람이 처음 접속한 때)
- 모두 `life.cnt` 안 숫자 (저장 요청은 늘지 않음). index.js 맨 위 `spend` 근처 주석에 목록
  - 쓴 골드 (`spend(c, n, 키)`의 셋째 값): `gachaG` 장비 뽑기 · `skgG` 스킬 뽑기(돌려받은 것 뺌) · `enhG` 강화 · `wishG` 분수 · `potG` 음료 · `skinG` 스킨샵
  - 강화: `enhTry`·`enhOk`·`enhMax`(예전부터) + `enhFail` · `enhFsMax`(가장 긴 연속 실패, 지금 연속 `life.enhFs`) · 마을 첫 +20 = settings `first_enh20` {id, nick, slot, at}
  - 레이드: `raidDmg`(넣은 피해 합) · `raidMvp`(2명 이상 판에서 피해 1위) / 사냥: `huntSec`(화면 켠 사냥 초) · `huntG`(사냥 골드)
  - 수입: `fishG` · `cropG`(화면 보호기 판 것 포함) · `cafeG`(알바비+팁) / 생활: `days`(들어온 날 수, `life.sday`) · `wish`·`jackpot`(예전부터)
  - 화면이 모아 보냄 (`STC`, `stAdd`): `walk`(걸은 칸, 마을·순간이동 뺌) · `jump` · `chat` · `emote` · `dance`. 게임 POST 요청에 `st`로 같이 → 서버 `statIn`이 한 번에 `ST_CAP`까지만. `ST_NO`(위치 저장·관리자 등 게임 아닌 요청)에는 안 붙임
- 예전부터 있던 것: 장비 뽑기 횟수 `c.gacha {w,a}` · `cnt.gacha`, 스킬 뽑기 `life.skg` · `cnt.skillPull` → 가챠왕을 만들 때 예전 골드는 이 횟수 × `GACHA_COST`/`SKILL_GACHA.cost`로 추정 가능

### 🐺 와일드헌터 동행 늑대 · 🐠 대형 수조 — 2026-11-23 (#42 배포)
- **동행 늑대** (나중의 '펫'과는 다른 것): 캐릭터창 → 스킬 탭 와일드헌터 스킬 위 '🐾 동행 늑대' 줄 → `wolfSheet` 5마리 중 고르기. 저장 `life.wolf` 1~5 (기본 1 검은 늑대), 서버 `/api/wolf {k}` (와일드헌터만). 규칙 game-rules.js `WOLF_PET`, `wolfPick`, `wolfPetOf`(JOB_OPEN + 와일드헌터 + 활일 때만, 아니면 0)
  - 마을·치복동·전직의 숲에서만 따라다님 (`petPush`를 renderTown·renderDong·renderJobc가 부름, 사냥 중이면 없음). `petStep`: 0.42초 전 내 자리(뒤쪽 옆)를 따라감, 6.5칸보다 멀어지면 연기(`wolfPoof`, `drawPetFx`)와 함께 옆으로 순간이동. 크기 `PET.h` 36 (2026-11-23 사용자: 27에서 더 크게), 그림 game-jobfx `jfxPet`
  - 다른 사람: town.js `lookRow`의 `wolf`(`wolfOfRow`) → 화면 사람의 `wolf`. lookSig에 wolfPetOf(me)가 있어서 바꾸면 알림
- **대형 수조** `aquarium` (13,20 8×4, game-map.js **24번**, 낚시점 뒤): 원본 `내 디자인/건물 대형 수조.png` → `PYTHONUTF8=1 python scripts/img-export/aquarium-art.py` → `b-aquarium`(뒤, 그려진 물고기 지움) · `aq-front`(돌·수초·모래 = 물고기 앞) · `aq-water`(헤엄칠 물 모양) · `aq-surf`(물 표면 모양). 끝에 찍히는 비율을 game.html `AQ.swim`·`AQ.surf`에
  - 물고기는 바닥 돌·모래보다 위 (aq-front 안 씀, aq-water = 유리 안쪽 전체), 방향은 바로 바꿈, 아래에 작게 두 줄: `🥇 잡은 사람`(노랑) · `물고기 이름 Ncm`
- 던전 입구 위 이름표 '🪙 던전 입구' (drawBuilding0, 사냥터 포탈의 plaque와 같음)
- 길 잇기 (game-map.js **25번**): 사냥터 포탈 길 → 사냥 랭킹판 왼쪽 → 사냥 랭킹판·쉼터 앞 / 대장간 앞 길 → 텃밭 모서리 → 텃밭 창고·농사 랭킹판 앞
- 동행 늑대: 주인이 1.2초 가만히 있으면 둘레 1~2.5칸을 어슬렁 (`petStep`의 `P.wt`·`P.pz`)
  - `drawAquarium`: 빛줄기 → 제일 큰 물고기 1~3위(`/api/fish/rank`의 len, 1분마다 `aqLoad`)가 무작위 목표로 천천히 헤엄·가끔 멈춤 → 물방울 → 물빛 → 물 모양으로 오림 → 앞층 → 유리 반사 + 표면 물결·반짝임. 누르면 낚시 랭킹판 '제일 큰' 탭

### 스킬 쿨타임 이어짐 · 전직 효과음 · 와헌 스킨 테두리 — 2026-11-23 (#42 배포)
- 사냥터를 나갔다 다시 들어와도 스킬 쿨타임이 이어짐: 화면은 나갈 때 `skcdSave`(localStorage `cbt-skcd` = 다 차는 시각) → 들어갈 때 `skcdLoad(h)`(서버 h.cd와 큰 쪽). 서버는 나갈 때(`/api/hunt/leave`·쓰러짐) hunt.js `keepCd` → `life.hcd = {at, cd}` → `startHunt`가 흐른 시간만큼 빼서 `hunt.cd`
- 전직 성공 효과음 `sfx('jobUp')` (game-sound.js): 3.2초 동안 차오르는 상승음·빨라지는 북소리·반짝임 → 쾅 + 승리 화음 (연출 BOOM과 맞춤)
- 와일드헌터 스킨(`whs-*`) 가장자리 반투명 털이 검은 테두리 밖으로 삐져나와 지저분했음 → 알파 95 아래는 지우고 95~190을 0~255로 늘림 (테두리 `silOf`는 알파 90 아래를 안 덮음). job-skin-hd.py를 다시 돌리면 이 처리가 사라지니 다시 할 것
- 사냥터 입구 맨 위 '🕘 최근에 간 사냥터' (`huntLast`, localStorage `cbt-lastf`)

### 👗 스킨 프리셋 · 스킨 효과 자세히 — 2026-11-23 (#42 배포)
- 캐릭터창 → 스킨 탭 얼굴 색 위 `#skpBar` 3칸 (능력치 프리셋처럼). 처음엔 모두 잠김, 차례로 골드로 열기 `SKIN_PRESET.cost` 100만 · 1,000만 · 5,000만 (game-rules.js, `spend`라 금고 1%도 들어감)
- 저장 `life.skp = {n 연 칸 수, s: [{n 이름, l 모습}]}`, 모습 키 `SKIN_PRESET.keys` (얼굴·옷·눈·모자·헤어·헤어 색·모자 위 헤어·의상·무기 스킨·세트 이펙트). 서버 `/api/skinpreset/buy|save {i, l}|name {i, n}` (저장만 함)
- 화면 `renderSkp`, `skpUse`(가진 스킨만 바꾸고 `saveLook` + 다르면 `/api/aura` → 서버 확인은 원래대로), 빈 칸 누르기 = 지금 모습 저장, 💾 덮어쓰기, ✏️ 이름(8글자)
- 스킨 보유 효과는 한 줄 '✨ N가지 + 자세히 보기'(`#skinFxMore` → 창에 효과 목록)

### 🪙 황금 던전 기간제 버프 미적용 — 2026-11-23 (#40, 사용자)
- 던전 힘 = game-rules.js `gdgDerive(c)` = `derive(c, { fx: pureFx(c), nb: false })` + 버프 스킬(k buff·awake) 뺌. `pureFx` = 칭호 + 스킨 + 도감 + 장비 옵션만
- 빠지는 것: 분수 버프·황금기·축복 · 쿠폰 · 마을 전체 효과(c.gfx: 사건·방송·공동 건설) · 초보자 · 전투 함성·매의 눈 같은 버프 스킬. 화면 `enterGd`와 서버 `/api/gdg/run`(피해 상한 dps)이 같은 값
- 던전 안내 창: '⚠️ 기간제 버프는 적용되지 않아요' + i 설명, '던전 전투력 (지금 전투력)'

### 🎖️ 전직 시스템 — 2026-11-23 (**#42에서 진짜 서버에 공개, `JOB_OPEN = true`**, 원본 지시문 `Downloads/치복RPG_전직시스템_Claude_개발지시문.txt`)
- 숨김 동안: 전직 스킬 꺼짐(jobSkills 빈 목록), 서버 `/api/job/*` 거절, 전직관 창은 '준비 중', 치트 버튼 숨김. 무기별 처치 수(`kw_`)는 계속 셈
- **예전 처치 수 나누기** (2026-11-23 사용자, 아직 배포 안 함): 무기별로 세기 전 처치(`cnt.kills` 전체)를 세 무기에 같은 값으로 주지 않음 → 전직이 열려 있으면 **처음 접속할 때 한 번** 창 `kwAsk`: '○○에 몰기'(고른 무기 = 전체, 나머지 0) 또는 '고르게 나누기'(1/3씩, 나머지는 앞 무기부터 1). 창에 왜 묻는지 설명 · `ask`로 한 번 더 확인 · 바꿀 수 없음. 서버 `/api/job/kw {how: sword|bow|staff|even}` → `kwSplit`, `life.kwb = KW_VER`(3) → 다시 안 물어봄. 처치 0이면 `jobFix`가 바로 끝냄. 고르기 전엔 `/api/job/pick` 거절. #40 때 배포된 방식(kwb 1: 그때 들고 있던 무기로 몰아줌)으로 옮겨진 사람도 다시 물어봄 (전체 처치 수로 새로 나눔 — #40 뒤 몇 시간 동안 무기별로 센 것은 이 때 덮어씀). 창을 ✕로 닫으면 다음 접속 때 또 물어봄
- 열 때: `JOB_OPEN = true` + 업데이트 노트는 `plan/전직시스템-업데이트노트(나중에).txt`를 새 번호로 UPDATES 맨 위에
- 규칙(game-rules.js `JOB_REQ, jobCost, JOBS, JOB_SK, JOB_AW, jobOf, jobKills, jobReady, jobSkN, jobSkills, jobFix`): 직업 6개 = 전사(sword) 버서커·팔라딘 / 궁수(bow) 레인저·와일드헌터 / 마법사(staff) 서머너·워록. 조건 Lv.100 + `life.cnt.kw_<cls>` 20,000. 비용: **직업마다 처음 한 번은 무료**, 이미 가져 본 직업으로 돌아가면 `레벨 × 200,000` (2026-11-23 사용자, `jobPickCost` · 가져 본 직업 `jobHad` = `life.jc.had` + 지금 직업 + 스킬 해금한 직업)
  - 저장 `life.jc = { job, sk: { 직업id: 해금 수 0~3 }, n, at }` (D1 migration 없음). 기본 클래스는 예전처럼 무료로 바꿈 → 전직은 그 계열 클래스일 때만 켜짐
  - 무기별 처치 `cnt.kw_<cls>`: hunt.js `reward`가 셈 (서버 정산, 한 마리 한 번). 예전 기록은 `jobFix`가 처음 한 번 `cnt.kills` 전체를 **세 무기 모두에** 넣음(`life.kwb = 2`, 2026-11-23 사용자: 기준이 애매하니 모두 최대값) — play() 맨 앞. #40 때 배포된 첫 방식(kwb 1: 지금 클래스에만)으로 옮겨진 사람도 다시 계산됨
- 스킬은 `derive().skills`에 `jobSkills`를 붙여 기존 자동 시전·쿨타임·현황판 아이콘을 그대로 씀 (`s.job`, `p.any` = 거리 상관없이). id `j_aggro/j_storm/j_awake`는 직업 공통 → 직업을 바꿔도 쿨타임이 안 풀림
  - 서버 hunt.js `fight`: aggro = 걷는 시간 × 0.5(`walk`) · storm = 총피해(치명타 기대값)를 지금 몬스터 + 사냥터 다른 몬스터(`st.mapN` = 8 + 향로 − 1)에 · awake = `st.aw` 공격력·공속·치명타
  - 화면 game.html `jobCast`·`stormHit` (누적 반올림으로 타수가 달라도 합 같음), `HT.aw`·`HT.ag`, `rollHit`·`skHit`·공격 간격에 각성 반영. 레이드는 각성만(버프 칸), 황금 던전은 어그로 빼고 씀. `raidDps`에 각성 평균
- 서버 `/api/job/pick {job}` (townOnly · gdgLock · 조건 다시 확인 · spend → 금고 1%도 들어감 · 계열 클래스로 바꿈), `/api/job/unlock` (레벨 되는 것 순서대로 모두). 치트 `jobk`(무기별 처치 20,000) · `jobreset`
- 전직 창 `jcSheet` 탭 ✨ 전직(조건 막대 → 직업 카드 2개 → 버튼, 2026-11-23 사용자: 직업·전직·조건 탭 합침, 비용 칸·안내 문구 없음 — 비용은 버튼·확인 창에) · 🔓 스킬 (`S.jcSel` 고른 직업, `S.jcBusy` 두 번 누름 막기, 해금 연출 `.jc-unl` 1초), 성공 연출 `jobSuccess` 약 6.4초 (2026-11-23 사용자: 화려하게 — 전체 화면 캔버스에 내 캐릭터 크게 → 빛이 소용돌이치며 빨려 듦 → 3.2초 BOOM 번쩍·충격파·파편·흔들림 → "○○ 전직!" `.boom` 글자 쾅. 누르면 1초 뒤 건너뜀)
  - 스킬 설명: 직업마다 `JOB_SKD`(스킬다운 설명) + 수치 줄 `jobSkEff(i, job)`. "효과는 모든 직업이 같아요" 같은 말은 화면에 쓰지 않음 (사용자)
  - **Lv.100 스킬은 전직하면 바로 해금** (2026-11-23 사용자, 서버 `/api/job/pick`이 비트 1을 켜고 예전에 전직한 사람은 `jobFix`가 켜 줌)
  - **스킬 해금 (2026-11-23 사용자 변경)**: 스킬마다 따로 버튼 · 조건 (`jobSkReq`, `jobSkOk`). ~~Lv.100 = 그 계열 스킬 6개 모두 MAX~~(없앰) · Lv.110 = 전직 뒤 그 직업으로 잡은 몬스터 20,000 · Lv.120 = 50,000 (레벨 조건도 같이). 전직 뒤 처치 = `cnt.kj_<직업>` (hunt.js reward, 그 직업이 켜져 있을 때만). 저장 `jc.sk[직업]` = 비트(1·2·4, `jobSkHas`). 서버 `/api/job/unlock {i}`. 치트 `jobk`는 kj도 80,000 (팔라딘 스킨 4부위까지)
  - 시간 (사용자): 어그로 30초 + 대기 30초(cd 60) · 광역 5초 + 대기 10초(cd 15) · 각성 15초/60초 그대로. 표시는 `wait`('끝나고 N초 뒤 다시')
  - 바로가기 맨 끝 '🎖️ 전직' (`goJobc`): 전직의 숲으로 들어가 전직관 앞(입구 x, 센터 아래 3.4칸)에 섬. 다른 지도라 PLACES에는 안 넣고 바로가기 목록에만
  - 캐릭터창 → 스킬 탭 맨 위에 그 계열 전직 스킬 (`jobSkRows`, `.jsk`): 배운 스킬은 꼬리표 없음(2026-11-23 사용자) / 해금 가능 / 조건 부족. 칸 색 `.jsk-<직업>`: 와일드헌터 녹색 · 팔라딘 노란색(진한 글씨) · 그 밖은 직업 색 섞인 어두운 바탕
  - 캐릭터창 클래스 버튼 아래 **현재 직업 칸** `#jobNow` (renderCls): 전직했고 그 계열이면 문양 + 직업 이름 + '검사 전직', 아니면 클래스 이름 + '전직 전' / '○○은 ○○일 때만'
- 연출 `assets/js/game-jobfx.js` — **2026-11-23 다시 만듦 (사용자: 도형은 유치함, 크고 화려하게)**: 직업 문양 그림 `emb-<직업>.webp`(원본 `내 디자인/직업 문양 버서커 팔라딘 레인저 와일드헌터 서머너 워록.png` → `scripts/img-export/job-emblem.py`)을 직업 색으로 칠해 중심에 쓰고(`drawEmb`, game.html이 `jfxArt(k => ART[k])`로 그림을 넘김), 빛(lighter)·불꽃·빛 고리로
  - `jfxAggro`(머리 위 큰 문양 + 충격파) · `jfxPull`(어그로 중 매 장면: 파동 · 빛줄 · 몬스터 위 작은 문양) · `jfxStormCast`(하늘에 거대한 문양) · `jfxStormHit`(문양이 몬스터에 꽂힘 + 빛·불꽃) · `jfxAwake`/`jfxAura`(등 뒤 문양). 스킬 이름 글씨 28px, 화면 흔들림·소리
  - 광역 어그로 동작 고침: 예전엔 쓰는 순간 있던 몬스터만 끌려옴 → 켜져 있는 30초 동안 새로 생긴 몬스터까지 매 장면 `aggro` + 2.6배 빠르게 달려옴 (updateHunt의 `pull`)
  - 전직 성공 연출에도 문양(캐릭터 뒤에서 커지며 돌다 터질 때 크게), 캐릭터는 화면 가운데(몸 가운데 47%)
  - 전직 성공 연출은 저절로 안 닫힘: 연출이 다 끝난 뒤(터짐 + 2.2초, `TAP`) '화면을 눌러 계속'이 깜빡이고 눌러야 닫힘 (사용자)
  - 빛 알갱이·불꽃·고리는 딱딱한 선·점 대신 부드럽게 번지는 빛(`soft`/`softImg` 방사형 그라데이션 + 여러 겹 고리)으로 (사용자: 유아틱함)
  - **소환수 이미지 슬롯** `SUMMON_SLOTS` (wolf · boar · bear = 와일드헌터, fire · ice · bolt · earth = 서머너): `assets/img/summon/<이름>.webp` 넣으면 저절로 씀 (선택 `-atk/-in/-out`), 없으면 자리 표시 도형. w·ax·ay·flip·z·shadow는 슬롯마다 조절
- **2026-11-23 개편 (사용자)**: Lv.120 스킬(각성)은 모든 직업에서 없앰 (`JOB_SK` 2개, `JOB_AW`는 값만 남김). **버서커 · 레인저 · 서머너 = 추후 업데이트** (팔라딘 · 와일드헌터 · 워록은 열림, 2026-11-23 사용자). 전직관 카드는 열린 직업이 위, 잠긴 직업은 이름·설명·스킬 ??? · 아이콘 ? (테스트 서버 화면도 잠금, `hid`), 아이콘은 직업 문양 그림 `emb-<직업>` (`JOBS[*].soon`, `jobSoon`): 진짜 서버에서는 못 고름 — 서버 `/api/job/pick`이 거절, 단 route가 localhost 요청에 `b._local = 1`을 붙여서 테스트 서버에서는 고를 수 있음. 화면 카드에 '🔒 추후 업데이트' (`soonLock`, `TEST_SRV`면 열림)
  - 직업마다 스킬 값 바꾸기 `JOBS[job].sko[i]` (`jobSkDef`가 JOB_SK 위에 덮어씀, 글 `e`)
  - **팔라딘** (색 빛노란 `#F3DC8A`, `lite: 1`): Lv.100 **성역 전개** (30초, 시전 직후 쿨 60초, `sanct`): 쓴 자리에 빛의 대검이 내리꽂히고(`jfxSanctCast`) 빛 장막(`jfxSanct` layer 0 바닥·빛 사슬 / 1 대검·장막, 반지름 `SANCT_R`) → 일반 몬스터가 대검 쪽으로 걷지 않고 질질 끌려옴 (updateHunt의 `HT.sanct`, `m.drag`, 흙먼지 `jfxDrag`), 끝나면 `jfxSanctEnd`. 서버는 예전 어그로와 같음(걷는 시간 × .5). Lv.110 **심판의 빛** (`judge`, m 15 · 3타 · dur 15 = 5초마다 500%, 쿨 30초 — 2026-11-23 사용자 글·수치로 바꿈): `jfxJudgeCast` + 몬스터마다 거대한 빛 기둥 `jfxJudgeHit`(화면 근처 20마리까지), 숫자 크게(`stormHit`의 big)
  - 2026-11-23 조정 (사용자): 밝기 줄임(`PB` .5) · 모든 빛에 노란색 섞기(흰 심 대신 `PY`/`PW`, `pglow` = softImg) · 대검 두껍고 짧게(`SW_W` 160 × `SW_H` 250) · 아우라는 반구 돔(`domePath`, 원 테두리 안 보이게) · 성역은 **무조건 맵 가운데**(HW·HH 가운데) · 끌려오는 몬스터 머리 위 스턴처럼 도는 빛(`m.held`) · 팔라딘이면 화면 효과 fxBurst·fxRing·fxSlash도 빛노란(`LTC` → game-vfx `lite`), 돌진 잔상은 lighter로 환하게
  - **팔라딘 그림** (2026-11-23): `PYTHONUTF8=1 python scripts/img-export/paladin-art.py` → 아이콘 `sk-sanct`·`sk-judge.webp`(원본 `스킬_성역 전개.png`·`스킬_빛의 심판.png`, 이모지 ⚜️·🔆 = game-icons `sanct`·`judge`, game.html이 `setIconOverride`) · 흰 그림 `pal-sword`(대검) · `pal-circle`(성역 바닥 마법진) · `pal-circle2`(심판의 빛 하늘·발밑 마법진) → game-jobfx.js `palArt`가 노란색으로 칠해 씀 (ART_N에 들어 있음, 못 불러오면 코드 그림). 스킬 아이콘은 직업마다 `sko[i].i` (화면은 `jobSkDef(job, i).i`). 심판의 빛 기둥 너비 36
  - 레이드에서도 전직 스킬을 씀 (`raidJobCast`): 광역 공격 = 보스·해골 병사에게 타격마다 피해(`RD.acc`, `raidDps`에 storm 포함), 팔라딘 성역 = 레이드 맵 가운데 대검·장막 연출만 (`RD.sanct`). 다른 직업 어그로는 레이드에서 안 씀`n  - 심판의 빛은 타격마다 **치명타만** 따로 굴림 (평균값 아님, 필살기 없음 — 2026-11-23 사용자): 서버 hunt.js storm의 `P.judge` · 화면 jobCast의 judge 줄, 숫자 '치명 N!' (`stormHit`의 kind)
  - **팔라딘 스킨 세트** (2026-11-23, id `paladin`, `fk: 1`, 4부위만: 투구 · 갑옷 · 눈 · 성검): 전직관 헤럴드 창의 🎨 스킨 탭 (`jcTabs`, `kingSheet` + `KINGS.paladin`, 서버 `/api/job/skin` = `kingClaim`). 조건 = 팔라딘으로 잡은 몬스터 `cnt.kj_paladin` 2만·4만·6만·8만, '받기'를 눌러야 받음. 부위마다 `fx.jsk_paladin` +10% = 팔라딘 스킬 공격력 (직업마다 `fx.jsk_<직업>`: hunt.js storm · 화면 `jobSkMul` · `raidDps`), 4부위 모두 + 그 직업(계열 클래스) = 골드 +5% (`PAL_SET`, `JOB_KING`, `palSetOn` → `skinFx`). 그림: `PYTHONUTF8=1 python scripts/img-export/paladin-skin.py` (원본 `스킨_팔라딘.png`, 활·지팡이 그림은 안 씀) → `pl-*.webp`, game.html `PLS` · `TSK.paladin` · `SUIT_IMG` · suitParts case
  - 팔라딘 세트 이펙트 (등 뒤 문양): `RAID_FX.paladin` + `AURA_SETS.paladin`, 그림 `fx-paladin.webp` = `팔라딘 이펙트 마법진.png`를 paladin-art.py가 정사각 512 흰 그림으로. 4부위 중 3개면 열림 (`AURA_NEED`)
  - **워록 스킨 세트** (2026-11-23, id `warlock`, 두건 · 로브 · 눈 · 지팡이): 전직관 멀린 🎨 스킨 탭 (`JC_SET`, `KINGS.warlock`, 서버 `/api/job/skin {set}`), 워록으로 잡은 몬스터 `kj_warlock` 2만·4만·6만·8만, 부위마다 `jsk_warlock` +10%, 세트 = 워록(지팡이)으로 사냥할 때 골드 +5%. 그림 `PYTHONUTF8=1 python scripts/img-export/warlock-skin.py` (원본 `워록 스킨.png`, 바탕 점은 큰 덩어리만 남겨 지움) → `wls-*.webp`, game.html `WLS` · `TSK.warlock`. 세트 이펙트 `fx-warlock` (`워록 마법진`, warlock-art.py) · `RAID_FX.warlock` · `AURA_SETS.warlock`
  - **와일드헌터 스킨 세트** (2026-11-23, id `wildhunter`, 늑대 두건 · 털 망토 · 눈 · 활 — 활만, 사용자): 전직관 델빈 🎨 스킨 탭 (`JC_SET.bow`, `KINGS.wildhunter`, `JOB_KING.wildhunter = 'bow'`), `kj_wildhunter` 2만·4만·6만·8만, 부위마다 `jsk_wildhunter` +10%, 세트 = 와일드헌터(활)로 사냥할 때 골드 +5%. 그림 `PYTHONUTF8=1 python scripts/img-export/wildhunter-skin.py` (원본 `와헌 스킨.png`, 활은 반시계 33도 세우고 좌우 뒤집음) → `whs-*.webp`, game.html `WHS` · `TSK.wildhunter` · `SUIT_IMG` · suitParts case. 세트 이펙트 = `와일드헌터 이펙트.png` → wildhunter-icon.py → `fx-wildhunter` (`RAID_FX.wildhunter` 초록, `AURA_SETS`). 눈 위치 `WHS.eyes`는 손으로 키움(1.2배 + 아래로, meta.json 값과 다름)
  - 스킬 아이콘 ⚜️·🔆는 CSS로 1.45배 (`img.ico[alt^="⚜"]`)
  - 팔라딘 기본 공격 = 빛 베기 `jfxLightSlash` (`hitMon`)
  - **워록 개편** (2026-11-23, `JOBS.warlock.sko`): Lv.100 **죽음의 손아귀** (🖐️, `grasp`, 30초 · 쿨 60초): 성역과 같은 끌기(`HT.sanct`의 `k: 'grasp'`, `zoneCast/zoneEnd/zoneDraw`) — 맵 가운데 검은 구체(`drawOrb`, 바닥에서 `GRASP_Y`) + 바닥은 진한 마법진(진보라 + 보라 한 겹) + 가는 연기 줄기(사용자 고름: plan/워록 스모그 시안.png B, 줄기 수 `STRAND_N`)가 마법진 둘레에서 계속 피어올라 빙글빙글 돌며 공중 검은 구체로 빨려 듦. 입체: 줄기 마디가 구체 뒤쪽이면 구체보다 먼저 옅게, 앞쪽이면 구체 위에. 워록 연출은 빛(lighter) 없이 어두운 보라 연기만, 사슬 둘레는 은은한 검은 빛 + 붙잡힌 몬스터마다 구체에서 사슬이 뻗어 손아귀(`wl-hand`)가 붙잡음(`m.hAt`부터 0.35초 동안 뻗음). Lv.110 **죽음의 저주** (⛓️, `curse`, m 15 · 30타 · dur 15 = 0.5초마다 50%, 쿨 30초, 타격마다 치명타만 굴림 = 심판의 빛과 같음): 쓸 때 `wl-magic` 어둠이 솟음(`jfxCurseCast`) · 맵 가장자리 사슬 3줄(사용자 스케치 3가지 `CURSE_SETS` 중 무작위, 가운데는 비움, `curseMake` → `HT.curse`/`RD.curse`, `jfxCurse` layer 0) · 모든 몬스터 머리 위 해골 인장(`wl-seal`, layer 1) · 맞을 때 `jfxCurseHit`, 숫자 보라
  - 워록 사슬·손아귀·죽음 표식은 **테두리·하이라이트 없이 보라** (사용자): `drawChain`(진보라 한 색 + 뒤 보라빛), 손아귀·표식은 위 연보라 → 아래 진보라 (`gradArt`). 워록일 때 모든 스킬 이펙트 어두운 보라 — game-vfx.js가 `dk` 표시된 것은 빛(lighter) 대신 보통 섞기·흰 심 없는 점·흰 줄은 어두운 보라(`DKM`, `GW`, `WHT`), 요정도 `fairyDrawDark`, 워록 전직 연출(game-jobfx 워록 부분)도 lighter 안 씀 (`JOBS.warlock.tint`, 화면 `jobTint()` → `vfxTint`/`LTC`/방어막)
  - **와일드헌터** (2026-11-23, 스킨 없음): 늑대 5마리 그림 `PYTHONUTF8=1 python scripts/img-export/wildhunter-art.py` (원본 `와일드 헌터 늑대들.png`) → `wh-wolf1~5` (1 검은 대장 · 2 붉은 · 3 노란 · 4 푸른 · 5 회색). Lv.100 **늑대 몰이** (🐾 `herd`, 30초 · 쿨 60초): 성역·손아귀와 같은 끌기(`HT.sanct.k = 'herd'`), 늑대 4마리가 가장자리 4방향에서 중간(R×1.25)까지만 달려와 그 둘레를 돌아다니며 몰고 다시 나가기를 되풀이(`HERD_P` 4.2초, 사용자: 가운데까지 오지 말 것). 늑대 그림은 검은 외곽선을 구워 둔 판(`wolfArt(k, pose)`, `WOLF_INK`). 자세 3가지 (늑대 바리에이션.png → `wh-atk1~5` 덮치기 · `wh-howl1~5` 울부짖기, wildhunter-art.py): 질풍은 달려들 때 덮치기(그림이 왼쪽으로 덮쳐서 오른쪽으로 갈 땐 뒤집음) · 시작할 때 다 같이 울부짖기, 몰이는 대장이 떨어지자마자·으르렁댈 때 울부짖기 · 몰이 늑대가 둘레를 돌다 가끔 멈춰 울부짖기, 크기 몰이 72 · 대장 92 · 질풍 70. 대장 효과 (사용자 그림): `wh-zone`(와헌 늑대의 영역) = 대장 둘레 바닥 영역 고리(몬스터가 멈추는 거리, 으르렁 때 툭 넓어짐) · `wh-threat`(와헌 늑대 위협) = 2초마다 으르렁댈 때 대장 위로 솟는 호박색 늑대 얼굴 (테두리 없이 한 겹 + 뒤 호박빛, 사용자: 지저분하지 않게). 추가 연출(2026-11-23 사용자: 팔라딘·워록보다 아쉬움): 늑대마다 색 발톱 자국 `clawSlash`(`WCOL`), 흩날리는 나뭇잎 `leaves`, 몰이 늑대 발자국 `paw`, 울음 파동 `howlWave`, 몰이 시작 때 영역 고리가 크게 퍼짐, 질풍 시작 때 솟는 회오리. **질풍 중에는 내가 1번 늑대를 탐** (사용자): `HT.ride`(질풍 시간) 동안 자동 전투는 목표 둘레를 2.4배 빠르게 돌며 멈추지 않고 쏨(updateHunt의 ride 갈래), 그림은 `jfxRide`(늑대) 위에 캐릭터를 `RIDE_UP`만큼 올려 그림, 질풍 늑대는 2~5번 4마리 (`jfxGustStart(…, ride)`). 레이드·수동 전투는 타지 않음 + 대장 늑대가 가운데서 2초마다 으르렁 고리. Lv.110 **늑대 질풍** (🐺 `gust`, 0.3초마다 30% × 50번 = 1,500%, 쿨 30초, 타격마다 치명타만): 늑대 5마리가 한 번 칠 때마다 무작위 몬스터(최대 5, `gustTargets`)로 쏜살같이 지나가며 물어뜯음 (`jfxGustStart/Tick/Draw`, 바람 자국 · 잔상, 숫자는 물린 몬스터만). 아이콘 = 늑대 그림 (`setIconOverride` herd → wh-wolf1, gust → wh-wolf2). 시험(`plan/sim-job.mjs`, Lv.130 설원 1시간): 전직으로 늘어난 처치 팔라딘 +21.5% · 와일드헌터 +20.9% · 워록 +21.4%
  - **레이드 전직 스킬 다른 사람에게도** (2026-11-23): 쓰면 `{t:'js', k, x, y, d, n}` → raid.js가 모두에게 (1초에 한 번까지, 연출만) → 화면 `raidJobVis`. **같은 스킬은 하나만** (`jfxClaim(k, 초)`: 그 종류가 이미 보이는 중이면 안 그림, 내 것도 같음 → 피해는 각자 그대로). 영역은 종류마다 하나 `RD.zones[k]` (예전 `RD.sanct` 없앰), 저주 `RD.curse` 하나
  - 캐릭터창 여백: 전투력·클래스·현재 직업 칸의 margin은 0, 사이 간격은 `.panel-body`의 gap 하나로 (2026-11-23 사용자: 여백이 다 달랐음)
  - 레이드 늑대 질풍: 타격마다 늑대 4마리가 다 같이 보스 몸 여기저기로 달려듦 (raidJobCast의 `jfxGustTick` 목표 4개)
  - **레이드에서도 늑대 타기** (2026-11-23): 질풍을 쓰면 `RD.ride` 동안 늑대 위 + 이동 1.6배. `raidSend`의 `r`(남은 초) → raid.js `P.ride`(끝나는 시각) → 알림 사람 칸 여섯째 값(full이면 `ride`) → 다른 화면 `o.ride`면 `jfxRide` 위에 그림. 늑대 외곽선 `WOLF_INK` 9 → 5. 스킬 아이콘 = 사용자 그림 `와헌 스킬 1/2.png` → `scripts/img-export/wildhunter-icon.py` → `sk-herd`·`sk-gust.webp`
  - 대장 늑대 효과도 초록 (2026-11-23 사용자: 더 눈에 띄게): 영역 고리 `wh-zone` 짙은 초록 + 밝은 초록 + 빛 한 겹(으르렁 때 더 밝게) · 위협 얼굴 `wh-threat` 76px 밝은 초록 + 짙은 초록 그림자 + 초록 빛 무리 · 울음 파동 `howlWave` 기본 초록, 더 굵고 진하게
  - 와일드헌터일 때 모든 스킬 이펙트 초록 (`JOBS.wildhunter.tint = 'green'`, game-vfx `PAL_T.green`, 방어막도 초록) · 기본 공격 화살은 초록 바람 꼬리·초록 깃 + 맞으면 `jfxWildHit`. 늑대 울부짖기 그림은 가로 0.84배. 워록 저주·손아귀에 걸린 몬스터는 얼굴에 보라 그림자 (`scareTex`, drawMon)
  - 워록 그림: `PYTHONUTF8=1 python scripts/img-export/warlock-art.py` (원본 `워록 마법진/죽음의 손/해골 인장/마법 효과/죽음의 손아귀.png`) → 흰 그림 `wl-circle·wl-hand·wl-seal·wl-magic` (game-jobfx `wlArt`가 보라로 칠함) + 아이콘 `sk-grasp·sk-curse` (game-icons `grasp`·`curse`), **모든 스킬 이펙트 빛노란색**: `liteJob()`이면 castSkill·raidSkill이 `vfxTint(1)` → game-vfx.js가 새 알갱이·모양 색을 밝기에 맞춰 빛노란 팔레트로 (`lite`)
- 시험: `plan`이 아니라 스크래치 node 시험(비용 6개 · 99/100 · 19,999/20,000 · 6직업 수치 같음 · 무기별 처치 · 옮기기) 25개 통과. 사냥 시뮬(Lv.120, 9단계 신화, 화산 1시간): 전직 없음 131마리 → 버서커 183마리 (+40%)

### 레이드 제한 시간 · 화면 보호기 카페 알바 — 2026-11-22
- 2026-11-26 사용자 제보: 막바지에 다른 사람이 다 멈추고 보스가 안 죽음(다른 사람은 잘 끝남) = 내 레이드 연결만 조용히 끊김 → 화면이 마지막 소식(`RD.rx`)에서 6초 넘게 아무것도 안 오면 다시 붙음 (서버는 싸우는 동안 1초마다 알림). 끝났으면 'gone' → 결과 받기(#69)
- 레이드 제한 시간 **5분** (`RAID.max` 300초, 예전 2분 30초 · 늘 처치). 시간이 다 되면 raid.js가 `R.fail = 1` → 알림·`/result`의 `fail` → `/api/raid/claim`이 보상 없이 `raidGot`만 적음 → 화면 '💀 레이드 실패' 창. 체력 바 글자에 남은 시간 '⏱ m:ss'. 끝 알림을 못 받았으면 5분 + 15초에 화면이 직접 물어봄 (끝없이 남지 않게)
  - 저절로 깎이는 체력(`RAID.drain`)은 그대로라 드래곤·오우거는 대부분 시간 안에 죽음. 서리 해골 군주는 해골이 살아 있으면 회복해서 실패할 수 있음
- **🛑 레이드 강제 종료**: 관리자 화면 → 🛠️ 운영 (테스트 계정에만 보임) → `/api/admin/raid-end` → raid.js `/end` (모집 중·진행 중 모두, 실패 처리 = 보상 없음)
- **화면 보호기 + '카페 알바만' 자동**: 예전엔 화면이 멈춰서 다음 알바를 시작하지 못해 알바 횟수가 안 올랐고, 대신 나무·낚시 보상(`saverLife`)을 받았음 → 화면이 신호에 `au`(자동 종류)를 보냄 → 서버 `saverJobs`가 끝난 1분 알바를 손으로 할 때와 똑같이 정산하고(`/api/job/finish`) 5초 뒤 다음 알바 시작. 결과 창에 '카페 알바 N번 · 손님 · 골드'. 보호기 중에는 화면의 알바 끝내기 타이머가 쉼 (겹치면 '아직 N초' 오류)

- 2026-11-25 공동 건설 6개가 다 지어져서 가이드 '기부하기'가 막힘 → 공동 건설 4개 추가 (`VILLAGE` 7~10번: 황금 성문 · 마을 대관람차 · 세계수 · 별빛 천문대, 골드 5억 · 12.5억 · 25억 · 50억 + 목재 · 석재 10만 · 15만 · 25만 · 40만, 효과는 작게 +2%씩). 서버는 VILLAGE[lv]로 다음 공사를 고르므로 표만 늘리면 됨

### 다음: 4-2단계
- 집 안 가구 사기·놓기·옮기기, 도감
- 다 지은 공동 건설(꽃밭·등대 등)을 지도에 그림으로 보여 주기

## 남은 일 / 확인할 것
- **실제 생방송 때 확인하기**: 2026-11-14(토) 밤 9시 방송이 첫 실전 테스트
  - "방송 중" 표시가 1분 안에 뜨는지
  - 푸시 알림이 오는지
  - 안 되면 확인할 곳:
    - `https://kimchibok-live.kimchibok.workers.dev/live` 응답
    - Cloudflare 대시보드 → Workers → kimchibok-live → 로그
- 이후 요청은 사용자에게 받기 (모드 URL 추가, 디자인 수정 등)

### 📋 네이버 팬카페 게시판 · 김치볶음밥 전문점 이사 — 2026-11-26 (#76 배포)
- game-map.js **28번**: 김치볶음밥 전문점 (52,29) → (47,29) (광장 쪽), 그 자리 오른쪽에 `cafeboard` (55,30 5×3). 예전 광장→볶음밥 비스듬한 길(31~32줄)은 풀밭으로, 두 문은 33줄 큰길
- 그림 `내 디자인/팬카페.png` → `b-cafeboard.webp` (PIL로 잘라 640px). 초록 판 자리 `CAFEB_IN`(그림 비율)에 흰 칸 3개 + 최신 글 제목 (`drawCafeBoard`, `data/cafe.json`을 5분마다 · 홈페이지 자동 갱신 데이터 그대로)
- 누르면 `cafeBoardSheet`: 최신 12개 (제목 · 게시판 · 글쓴이 · 몇 분 전) + ▶ 새 탭, 아래 '팬카페 가기'

### 💰 분수 도둑 사건 (잭팟 개편) — 2026-11-26 (테스트 서버 확인 중, #76 배포)
- **관리자가 켜야만 동작** (2026-11-26): 관리자 화면 → 🛠️ 운영 '💰 분수 도둑 사건' 켜기/끄기 → settings `heist_on` (`/api/admin/heist`, `heistOnGet` 15초 기억). 꺼져 있으면 예전 잭팟(골드 바로)
- 숫자: game-rules.js `HEIST` (고르기 60초 · 정직 10% · 모집 30초 · 체포 5명 · 감옥 300초 · 매수 30% · 공범 50%). `HEIST.on = false`면 예전 잭팟
- 서버: Durable Object **`Heist`** (`game-worker/src/heist.js`, 바인딩 `HEIST`, wrangler 마이그레이션 **v7**, 인스턴스 'main'). 사건마다 id · 범인 · 금액 · 목격자 · 공범 · 정산 상태를 storage에, 타이머는 alarm 하나 (고르기 끝 → 자동 정직, 모집 끝 → 체포/도주, 형기 끝 → 출소 정산). 골드는 D1 `characters.gold`에 바로 (ver + 1), 감옥은 `life.jail = {until, case, role}` (json_set, 사냥도 끔)
  - 잭팟: index.js `/api/wish`가 `jackpot()`(분수 비움, `info.last` = 원래 분수 돈) → `heistOpen` → 응답 `wish.heist` (골드는 안 줌). 고르기·모집 중인 사건이 있으면 잭팟 대신 황금기
  - 정직: 지금 골드 10% + 원래 분수 돈(pool0)을 분수로 되돌림. 매수/공범 나머지 골드는 범인에게 (총합 = 잭팟 금액)
  - API `heistApi`: GET `/api/heist` (내 상태) · POST `/api/heist/choose|witness|bribe|acc|visit` · `/api/heist/devopen` (localhost만, 시험용). 동시 요청은 사건 `lock`
  - 감옥 중 막기: `jailCheck` + `JAIL_NO` (사냥 · 낚시 · 채집 · 텃밭 · 알바 · 레이드 · 던전 · 분수 · 뽑기 · 강화 등). 감옥에 있던 시간은 자리 비움 보상 없음
  - 알림: Town act `heist` → 화면 `{t:'heist', h}` / 채팅은 act `brag`(빨간 글씨). activity 표에 kind 'heist'로 모든 단계 기록
- 화면 game.html "💰 분수 도둑 사건" 블록 (잭팟 레이드 블록 바로 앞): `heistChoose`(60초 창 · 금화 비) · `hsBox`(목격 팝업, 모른 척 → 작은 칩) · `arrestFx`(철창 내려옴) · 감옥 맵 `RD.jl` (`enterJail/jlUpdate/jlRender/jlHud/jlPanel/jlAccSheet/jlExit/jailOut`, 20×13칸 코드 그림, 수감자는 곡괭이 자동 채석 `chopPose`) · `heistInit`(접속할 때 상태 복구) · 목격자 다시 구경 칩 `hsVisitChip`
- 2026-11-26 사용자: 감옥 구경꾼은 관람 구역 안에서 자유 이동(jlUpdate, 내 화면에서만) · 감옥 안 사람 채팅은 머리 위 말풍선(`RD.wb`, say 메시지) · 채팅 없는 구경꾼은 9~18초마다 비난 혼잣말 `JL_TSK` (`jlBub`) · 공범이 된 구경꾼은 관람 구역에서 빠지고 노동 구역으로 · 휴대폰 감옥 버튼은 오른쪽 위
- 2026-11-26 사용자: **⛓️ 관리자 감옥 보내기** (관리자 → 🛠️ 운영 '감옥 보내기' → 마을에서 사람 누르기 `admJailPick` → `/api/heist/admjail` → heist.js `admJail`: `adm: 1` 사건, 돈 0, 바로 목격자 모집(이름 공개) → 5명 이상이면 감옥 5분, 모자라면 '감옥에 가지 않았습니다'. 매수 · 공범 없음. 도둑 사건 켜짐과 상관없이 됨)
- 2026-11-26 사용자: **감옥은 하나만** — heist.js `jailing()`(범인 감옥 · 공범 감옥이 아직 안 끝난 사건)이 있으면 새 도둑 사건(open → busy, 잭팟 대신 황금기) · 관리자 감옥 보내기 거절. **감옥이 닫히기 전까지 잭팟이 안 터짐** (분수는 빌 수 있음, 사용자가 바꿈: 잭팟이 나오면 황금기로 — `heistBusy` = 모집 중 또는 감옥 중, 도둑 사건이 꺼져 있어도). `/api/fountain`의 `jail`(감옥 끝나는 시각, heist state `jailEnd`) → 분수 창 잭팟 금액 위 오버레이 `.jp-lock` '⛓️ 감옥이 진행 중이라 m:ss 동안 잭팟이 터지지 않아요'
- 2026-11-26 사용자: **감옥 = 마을 방 -3** (`JAILR`, town.js room은 -3까지 허용): 들어갈 때 hunt 대신 room -3 → 감옥 안 사람끼리 움직임(mv · netTrack/netPlay를 jlUpdate가) · 기본 공격(`jlAttack`, atk) · 말풍선을 주고받음. 구경꾼은 감옥 방에 있으면 실제 자리(personOf)로 그림. 나갈 때 room 0
- 2026-11-26 사용자: **감옥 칭호 15개** (도감 센터 칭호 탭에 '감옥' 묶음 `TITLE_GROUPS`, 모두 골드 +0.5%). 기록은 heist.js `cnt`/`cnts`가 D1 life.cnt에 바로 +1: hsJail(감옥 들어감 · 관리자 감옥 포함) · hsEscape(도주) · hsBribe(매수) · hsFull(매수·공범 없이 출소) · hsHonest(정직) · hsWit(목격) · hsCatch(목격한 사건 체포) · hsPaid(매수 받음) · hsAcc(공범 지목됨). 칭호는 그 사람 다음 요청 때 checkTitles가 줌. 2026-11-26부터 센 값
- 사건 닫기: 관리자 → 🧪 치트 '🔒 도둑 사건 모두 닫기' (`/api/heist/devclose` → DO `/close`: 돈 안 줌 · 갇힌 사람 풂 · 분수 원금 되돌림). 서버가 다시 켜져 타이머가 사라져도 요청이 오면 밀린 단계를 바로 처리 (heist.js fetch 맨 앞)
- 가상 캐릭터: `game-worker`에서 `node scripts/heist-bots.mjs make 12`(테스트 서버 끈 채로, 목격봇1~12 · 세트마다 다른 겉모습) → `node scripts/heist-bots.mjs run 6`(켠 채로, 사건이 열리면 6명 목격 · 체포되면 감옥 구경. 4 이하면 도주 시험)
- 시험: 관리자 → 🧪 치트 '💰 도둑 사건 열기 (시험)' (TEST_SRV만). 봇 시험 스크립트로 23개 항목 통과 (정직 10% · 시간 초과 · 도주 · 체포 · 매수 분배 · 동시 요청 · 공범 반반 · 공범 따로 형량 · 감옥 중 막기)

### 2026-11-26 밤 (집, 테스트 서버 확인 중, #76 배포 · 다음 번호 #76)
- **배포할 때 `d1 migrations apply kimchibok-game --remote` 먼저** (`0028_fountain_res.sql`: `fountain_win.res` · `0029_fountain_det.sql`: `fountain_win.det` · `0030_village_give2.sql`: 공사별 기부 표 + 예전 기부 기록으로 채움 + 기여 점수 다시 계산)
- 잭팟: 훔치기 알림에 금액 (`누군가 분수의 돈을 N골드 훔쳤습니다!`) · 도둑 사건이면 역대 당첨자 명단은 결과가 다 나온 뒤에 heist.js `winRow(c, res)`가 적음 (honest 정직 · escape 도주 · bribe 매수 · solo 단독 노역 · acc 공범 = 공범까지 출소한 뒤). index.js `jackpot(…, {defer})` → `info.win` → `heistOpen(…, win)`. 화면 `JP_RES` 꼬리표 (2026-11-27: 결과 칩은 줄 오른쪽, 아래 `jpDet` 칩 = `det` JSON: 정직 기부액 d · 챙긴 골드 g · 매수 1인당 p + 매수한 목격자 이름 w · 공범 이름 a + 공범 몫 ag)
- 감옥 · 사건 중 잭팟 → **음료**(예전 황금기, `r.jpLock`) · `wishOdds`에서 줄어든 잭팟 확률은 모두 음료로 · 분수 창 잭팟 카드 전체를 덮는 `.jp-lock`
- 레드 드래곤 급강하: 충격파 50% + 즉사 구역 4~6개 (`RDIVE.dn · dr`, 2026-11-27 반지름 1.35 → 2.1칸 · 서로 5칸 넘게 떨어짐, 패턴의 `ds`), 예고 `diveWarn`에 ☠️ '즉사' (점선 원 가이드는 없앰)
- 휴대폰: 가운데 방송 띠 대신 위쪽 칩 줄 `#liveChip` (진짜 방송 빨강 LIVE · 방송하는 척 보라 LIVE ×1.5, 누르면 설명)
- 점프맵 그림: `scripts/img-export/jump-art.py` → `jp-wall`(세로 반복, 543px 주기) · `jp-plat1~3`(발판 너비에 맞는 것) · `jp-ball`. `내 디자인2/새.png`는 바탕이 진짜 투명이 아니라(체크무늬) 안 씀
- **빙고 코인 → 이벤트 코인** (글자 · 🟡 그림 = `내 디자인2/이벤트 코인.png` → `bingocoin.webp`, 저장 이름 `life.bgc` 그대로). 🎱(빙고)와 빙고 뱃지는 예전 코인 그림 `bingo-badge.webp`. 예전 업데이트 노트 글은 그대로
- 골드 주머니 = 내 실제 사냥 20분어치 · 팬카페 게시판 ▶ 대신 점 + 하루 안 새 글 빨간 NEW 깜빡임 (`cafeNew`)
- **소원 분수 UI 전면 개편** (2026-11-27, 사용자 지시서 · 로직 · 확률 · 값은 그대로): `openWish` 새로 = 보유 골드 → 잭팟 당첨금(가장 크게, 적립금 · 마지막 당첨 이후, 감옥이면 `.jp-lock` 덮개) → 이용 상태 한 줄(쓸 수 있으면 게이지 없음) → 큰 소원 3×2 카드(`.wf-pc`, 고른 것 보라 테두리 + ✓) → 전체 보상 확률 및 이용 안내 접기(`S.wodOpen`: 레벨 · 누적 소원 · 일반/큰 소원 확률 표 · 잭팟 Lv.50 이하 0% · Lv.51 10% → 1위 레벨 0.5% · 감옥 · 적립/초기화 등) → 최근 잭팟 당첨자(줄 누르면 자세히 `S.jwOpen`: 걸린 시간 · 몇 번째 소원 · 매수 인원/1인당/목격자 이름 · 공범/몫). 아래 고정 = 일반 · 큰 소원 버튼(값이 가장 크게, 못 쓰는 이유 빨갛게) + 축복 안내 한 줄. 도움말(❓) 칸 없앰. CSS는 `/* 2026-11-27 소원 분수 UI 개편 (wf-) */`. 예전 `jpDet` · `.wodds`는 안 씀
- **점프맵 개편** (2026-11-26 밤): 난이도 완화(높이 차 66~86 · 먼 점프 덜 · 발판 넓게 · 가시 공 · 새 줄임) · **세이브 라인** 다시(9발판마다 넓은 발판 + 맵 가로 선, 그 높이까지 오르면 저장 `RD.cp` → `JUMPMAP.fall` 넘게 떨어지면 그 발판으로. 서버 jump.js는 이미 올라가 본 세이브 발판으로 돌아가는 건 순간이동 검사에서 봐줌) · **세이브 구획마다 어려운 구간 하나** (2026-11-27, 구획 안 3~7번째 발판 중 하나: 2단 점프 한계 88% 거리 + 폭 64~76 발판 `p.hard`, 위에 "⚠️ 어려운 구간") · 보상 이벤트 코인 `JUMP_COIN` (1~5위 30·25·20·18·15, 완주 10, 못 함 5 → `/api/jump/claim`의 coin) · 꼭대기까지 남은 m (`JUMP_M` 40px = 1m, `jpLeftM`) · 발판 · 쇠공 · 새 검은 테두리(`inkImage`, `JP_INK`) · 벽 안쪽 테두리 · 새 = 사용자 그림 3장면 `jp-bird1~3` (jump-art.py가 체크무늬 바탕을 지우고 부리 끝을 맞춰 같은 크기 판으로) 1→2→3→2 반복 · 배경 새로 `jpSky`(아침 → 한낮 → 노을 → 저녁 → 밤 다섯 하늘, 별 · 은하수 · 별똥별 · 오로라 · 해 빛살 · 달, 먼 산 3겹 눈 봉우리, 떠 있는 섬 `jpIslandSprite`, 입체 구름 3겹 `jpCloudSprite`, 숲 실루엣, 안개 · 가장자리 어둡게)
- **사냥터 이름 · 아이콘 교체** (2026-11-26): 엘로아 바람 들판 · 벨로스 깊은 숲 · 카르덴 바위 협곡 · 볼테크 폐공장 · 드워른 폐광 · 모르가 독안개 늪지 · 이그란 화산 지대 · 노르벤 설원 지대 · 크로노스 시계태엽 성채 · 아르카나 봉인된 마도서관 (`FIELDS`의 n). 아이콘 `FIELDS[*].i`는 다른 데서 안 쓰는 이모지(🌄 🎑 🏜️ 🏭 🛤️ 🌫️ 🗻 🗾 🕍 🔯)를 사냥터 표시로 → game-icons `fi_<id>` → game.html이 `setIconOverride`로 그림 `fi-<id>.webp`. 그림은 `PYTHONUTF8=1 python scripts/img-export/field-icon.py` (원본 `내 디자인2/엘로아 … .png` · `이그란 … .png`, 아이콘 자리 BOX는 손으로 잼)
- **레이드 수동 전투**: 레이드 현황판 `#raidAuto` ☑ 자동 전투 (보스 레이드만, 들어갈 때 늘 켜짐). 끄면 `RD.man` → 자동으로 다가가지 않고, 공격 키(버튼)를 누르는 동안만(`RD.hitReq` 0.26초) 기본 공격 · 스킬. 휴대폰 공격 버튼은 `body.raid-man`일 때 보임. 사냥 현황판도 `#hbMan` = 🤖 자동 전투 (체크 = 자동, 끄면 수동)
- 스킨 프리셋에 악세사리(`acc`: 안경 · 수염 · 수염 색), 예전 프리셋은 없음으로 → `/api/acc/set`. 프로필 · 캐릭터창 그림(`portrait`)에 악세사리

### 🖥️ 화면 보호기 사냥 = 실제 처치 속도 — 2026-11-26 (#76 배포)
- 제보(민대21): 갱신하면 분당 처치 100 → 60. 원인: 창이 가려지거나 내려가면 화면 보호기(100%)가 되는데, 그동안 서버가 가상 전투(hunt.js fight)로 계산해서 실제 화면 속도보다 느렸음 (가려진 창은 크롬이 숨김으로 봄)
- 고침: hunt.js `settle`이 화면에서 보고한 처치 수로 `life.hkr = [분당 처치, 모은 초]`(최근 30분 무게 평균)을 기록 → 화면 보호기 중(`onGap !== onlineGap`, 보고 없음)엔 그 속도로 이 사냥터 몬스터를 잡은 것으로 침 (나머지는 `h.kfr`로 넘김). 보스는 예전처럼 가상 전투

### 🛡️ 사냥 처치 수 검증 · 🔒 장비 잠금 — 2026-11-25 (#65 배포)
- 화면이 보내는 처치 수(hk)는 hunt.js `settle`이 상한으로 자름: 허용 = ceil(자리 수 × (지난 보고 뒤 흐른 초 + 6) ÷ 2.5) + 자리 수 + 10. 자리 수 = `INCENSE.base + incLv(c)` (화면은 몬스터가 쓰러지고 3초 뒤 새로 나와서 한 자리에서 3초에 1마리가 최대). 능력치 상관없이 정상 플레이는 못 넘음
- 넘친 몫은 보상 없음 + `out.cheat` → index.js play()가 저장 뒤 flags 표 `hunt-kill`에 기록 (score = 발생 횟수, why = 요청·허용·초·사냥터). 이상할 때만 DB 쓰기 1번. 관리자 🚨 의심 탭 '🗡️ 불가능한 사냥'
- 몬스터 1마리 보상(경험치·골드)은 원래부터 서버 능력치로 계산 → 화면 공격력·배속 조작은 처치 수만 늘릴 수 있고, 그 처치 수가 이 상한에 걸림

### 🌙 방치 보상 새로 — 2026-11-25 (#63 배포)
- 위쪽 예전 설명(자리 비움 50%·경험치 10%·최대 4시간·사냥 반 + 생활 반, `offlineLife`·`offlineHuntAway`)은 이제 안 씀. 화면 보호기(100%)는 그대로
- 게임을 완전히 끈 시간 = 최근 사냥 속도의 `HUNT.offlineEff`(50%) × 시간, 경험치·골드, 최대 `HUNT.offlineMax`(8시간). 생활 보상은 없앰 (사용자: 개편해서 다시 넣을 것)
- 시간제 버프(분수 버프·황금기·축복·쿠폰·마을 사건·방송) 뺌: hunt.js가 `life.hgr`에 [3]·[4] = 버프 뺀 1분당 골드·경험치를 같이 기록 (`awayFx` = pureFx + 다 지은 공동 건설, 초보자 버프는 남음). 계산 game-rules.js `awayRate` · `offlineAway(c, 초)` (기록 없으면 OFFLINE_HUNT 어림값)
- 사냥터에서 끈 경우: settle이 닫은 시간을 가상 사냥하지 않고 `out.away`. 마을에서 끈 경우: index.js play()의 `out.away`. 화면 `awaySheet` 하나로 보여 줌

### 📺 방송하는 척 — 2026-11-25 (#62 배포)
- 매일 밤 9~11시(한국 시간)는 진짜 방송이 아니어도 '방송하는 척': 경험치·골드 +50% (`FAKE_LIVE.fx`) + 마을 걷기 1.2배 (`FAKE_LIVE.town`). game-rules.js `fakeLive(t)` → `worldFx`가 `live`가 아닐 때만 더함 (서버 c.gfx도 같은 함수라 서버 코드 변경 없음, 게임 서버 다시 배포는 필요)
- 진짜 방송이 켜지면 방송 보너스(2배)만, 걷기 1.2배도 꺼짐. 화면 game.html `fakeOn`/`fakeSpd` (liveOn 아래), 1초마다 `me.speed = me.spd0 × 배율` · 위쪽 띠 `#liveBanner` 글자 · 시작/끝 시스템 글, 마을회관 소식 칸도

### 레이드 다른 사람 보이기 · 치지직 닉네임 — 2026-11-20
- 레이드 서버(raid.js `tell`): 모집 중에도 위치 보고가 오면 0.7초에 한 번 알림 (예전엔 시작 전까지 알림이 없어서 다른 사람이 멈춰 있었음). 새 사람이 들어오면(`R.rv`) 다음 알림에 겉모습까지(`full`) → 늦게 온 사람도 보임
- 알림의 사람 칸 다섯째 값 = 지난 알림 뒤 그 사람이 준 피해(`bd`) → 화면 `raidOtherHits`/`raidOtherHit`이 2~3번으로 나눠 그 사람 → 보스 베기·화살·마법 + 작은 숫자 (화면 밖이면 안 그림). 예전 '아무 때나 휘두르는 시늉'은 없앰
- 화면은 모집 중에도 1초마다 위치를 보냄, 다른 사람은 거리에 맞춰 빨리 따라감
- 닉네임을 바꾸면 index.js가 Chzzk DO `/nick`을 불러 채널별 닉네임 기억(30초)을 비움 → 새 닉네임이 치지직 닉네임과 같으면 바로 연동

### 주민 6시간 · 임무 버그 · 가장자리 낚시 · 치지직 연동 — 2026-11-20
- 주민 의뢰는 6시간마다 (`NPC_BLOCK`). 바꿀 때 서버가 먼저 배포되고 사이트가 몇 분 늦어서, 그 사이 화면(3시간 주민)과 서버(6시간 주민)가 달라 "받았는데 목록에 없고 완료가 안 됨" 버그가 났음
  - 이제 화면이 `/api/npc/take|talk|done`에 지금 주민 번호 `blk`를 같이 보내고, 서버와 다르면 409 "마을 주민이 바뀌었어요. 새로 고침" (`/api/npc/drop`은 검사 안 함 → 잘못 받은 임무는 포기 가능)
  - 화면·서버가 같이 쓰는 숫자를 바꿀 땐 이런 어긋남이 생길 수 있음 (사이트는 1분 안에 자동 새로 고침)
- 맵 가장자리 낚시: `tileAt`이 지도 밖을 물로 쳐서 바깥을 누르면 낚시가 됐음 → game-map.js `waterIn`(지도 안의 진짜 물만), `nearWater`·화면 낚시 판정이 이걸 씀. 서버 `fishCast`도 던진 칸 `w`가 `waterIn`이 아니면 거절
- 치지직 채팅이 안 넘어오던 원인: 마을 채팅 규칙(60글자)에 걸려 긴 채팅이 통째로 버려졌음 → chzzk.js가 60글자로 잘라 보냄, 이모티콘 `{:이름:}`은 뺌. 닉네임 비교는 대소문자·앞뒤 띄어쓰기 무시. 마을에 새로 들어오면 Town이 Chzzk `/nick`으로 닉네임 기억을 비움
- **🔗 치지직 연동 확인** (닉네임 창 버튼, 닉네임 바꾼 직후 자동): `GET /api/chzzk/check` → Chzzk `/seen`(이번 방송에서 이 닉네임이 채팅했나, `this.seen`) + 각 채널 Town `/where?id=`(광장 근처·사냥·집 안·채팅 금지) → 화면 `chzzkCheckShow`
- `wrangler deployments list`는 100개까지만 보여서 새 배포가 안 보임 → `deployments status`로 확인 (몇 초 늦게 바뀔 수 있음)

### 자동 낚시 자리 · 집 값 · 고렙 · 사이버 전사 — 2026-11-21 (#11, 테스트 서버 확인 중)
- 자동 생활 낚시: 강(바다) 전체에서 무작위 물가 자리(`auSpots`, 지난 자리와 8칸 넘게)를 골라 **한 자리에서 5번 연속**(`AU_FISH_N`) → 다음 묶음은 바다(강). 같은 물에 물고기 그림자가 보이면 그쪽 먼저(`auShadow`, 30칸 안). 낚시만 모드 순서 = 강 → 바다
- 레이드 입장(`enterRaid`) 때 도구·낚싯대·들고 있던 물고기/작물·말풍선을 치움. 레이드 중엔 자동 생활·알바 말풍선과 자랑을 안 그림(`!RD`)
- 채팅창은 사냥터·레이드에서도 마을과 같은 크기 (예전 `body.hunting .chat-log` 64px 줄 삭제)
- 집 단계 값 올림 (`HOUSE_TIERS`: 빌라까지 누적 골드 113만 · 목재 5,300 · 석재 3,900)
- `expCurve`: 70레벨부터 1레벨마다 ×(1 + 0.08×(L−69)) 더 (80 ×1.88 · 85 ×2.28). 2026-11-21 **90레벨부터 또** ×(1 + .05d + .003d²), d = L−89 (100 ×1.9 · 110 ×3.4 · 120 ×5.4)
- **검사 스킬 개편** (2026-11-21 사용자 요청): 돌진 베기 쿨타임 6 → 2.5초 (m 2.1→1.7, 기절 .5→.3). `s_will` 불굴의 의지(회복) → **검기 날리기** 🌙 (전설, 쿨 14초, m 4.2, `wave: 1`): id는 그대로라 모은 장 수 유지
  - **돌진 베기 닿기 전에 맞던 것 고침** (2026-11-24, 서버 렉이 아니라 화면 순서 문제): 예전엔 0.16초 타이머가 끝나면 무조건 베고, 목표가 죽었으면 내 자리에서 6칸 안 아무 몬스터를 벴음. 이제 `HT.dash`가 목표(`tg`)를 매 장면 따라가고(밀려나도), **도착한 순간** `HT.dash.go()`로 타격 묶음(`qs`)을 시작. 목표가 죽었으면 도착한 자리에서 칼이 닿는 거리 안만, 없으면 허공 베기
  - 화면: 멀리서도 씀(`k.p.wave`), 목표 쪽으로 `WAVE.r` 7칸 날아가며 길 위 몬스터를 한 번씩 (`WAVE`, `drawWave`, HT.fx `wave`). 레이드는 RD.fx `wave`. 서버 hunt.js는 검기일 때 주변 피해 비율 .8 (보통 스킬 .6)
  - 시험(1→55, 초보자 버프 포함): 검사 7.4h · 마법사 9.5h
- 업데이트 노트는 이모지 없이 분류로 묶음: `g: [['분류', [줄…]], …]` (예전 것은 `l`). 휴대폰에서 탭이 5개 이상이면 3칸씩 두 줄, 상점 줄(`.bs-list.fshop`) 버튼은 아래 한 줄, 채팅 칸을 누르고 있어도 점프·공격 버튼 숨김
- **초보자 버프** (2026-11-21): 50레벨까지 경험치·골드 2배 (`NEWBIE`, `newbie(c)`, derive의 `expB`·`goldB`를 (100+B)×2−100으로 → 사냥·레이드·자리 비움 등 그 값을 쓰는 곳 모두). 화면 위쪽 칩 `#nbChip`
- **사이버 전사 세트** (id `cyber`, 스킨샵): 원본 `내 디자인/스킨/*_guide_사이버전사.png` → `텍스쳐 템플릿/char·weapon/`에 복사 → town-art.py `tpl_set('사이버전사', 'cy', cut=140)` (알파 140 아래 은은한 빛은 지우고 나머지는 불투명) → game.html `CYS`·`TSK.cyber`. 값 45,000~60,000, 효과는 마법소녀 정도
- town-art.py를 다시 돌리면 `sign.webp`·`soon-sign.webp`가 다시 인코딩돼 바뀜 → 의도한 게 아니면 `git checkout`으로 되돌리기
- **사냥꾼 쉼터** `hrest` (71,40 4×3) · **사냥 랭킹판** `huntrank` (68,40 2×2): game-map.js **18번**. 그림 `내 디자인/건물_사냥꾼 쉼터.png`·`건물_사냥 랭킹.png` → town-art.py 1번 → `b-hrest`, `b-huntrank`
  - 🔥 향로 `life.inc` 0~5 (`INCENSE`, `incLv`): 단계마다 사냥터 몬스터 +1 (화면 `spawnMon` 8 + 단계), 서버는 `derive`의 `walkM`에 `incWalk` = 8/(8+단계) (다음 몬스터까지 덜 걸음). 값·조건 `INCENSE.lv` = [골드, 누적 처치] 6만/1,500 · 18만/5천 · 50만/1.2만 · 120만/2.5만 · 300만/5만. 서버 `/api/hunt/incense`
  - ⚔️ 사냥왕 세트 (id `huntking`, `KINGS.hunt`, `/api/hunt/king`, 템플릿 `*_guide_사냥왕.png` → `tpl_set('사냥왕', 'hk')` → `HKS`): 몬스터 3천 · 보스 30 · 10종×100마리 · 레이드 10 · 몬스터 2만 · 거대 코브라
  - 사냥 랭킹 = `/api/rank?k=kills` (`life.cnt.kills`), 화면 `huntRankSheet`
- 카페 알바비 `100 + 16×레벨`, 팁 `10 + 2.6×레벨` (30레벨 1분 약 1,200골드, 사냥 방치와 비슷하게 맞춤)
- 낚시: '하루 400마리 넘으면 값 절반' 없앰 (`FISHING.dayFull`는 안 씀). 낚시 기록표·랭킹은 낚은 순간 값(효과 포함 `sell`)으로, 쓰고 나면 랭킹 기억 비움

### 레이드 조준 · 광폭화 · 혼자 보상 · 알림 안전망 — 2026-11-21 (#12, 테스트 서버 확인 중)
- **사람 많은 곳 노리기**: 레이드 방(raid.js `aim`)이 1초마다, 빨간 표시가 뜨기 `RAID.aimLead`(1.5초) 전인 공격의 자리를 살아 있는 사람 위치로 정함 (game-rules.js `raidAim`: 주변 3.5칸 사람 수의 제곱으로 뽑음). 알림 `s`·`hi`의 `aim: [[패턴 번호, {x, y, a}]…]` → 화면 `raidMsg`가 `RD.pat[i]`에 덮어씀 → 모두 같은 자리
  - 운석·바위는 60%만 조준(나머지 원래 자리), 내려찍기·돌진·꼬리·불길·휘두르기는 조준, 지진·대회전·포효는 그대로. 혼자면 혼자를 노림
- **광폭화**: 보스 체력 30% 아래 (`RAID.rage = {hp .3, atk 1.4, def .7}`) → 서버 `R.rage`, 알림 `rage: 1` → 화면 `raidRage()`(토스트·포효·보스 뒤 붉은 기운 `rageGlow`·체력바 '🔥 광폭화'). 보스 공격 ×1.4, 내 피해 ×0.7 (`RDEF()`), 서버 피해 한도도 ×0.7
- **혼자 잡으면** 골드·경험치 ×0.85 (`RAID.solo`, `/api/raid/claim`, 결과 창 '혼자 잡아서 −15%')
- **레이드 알림 안전망** `raidMiss`: 15초마다 내 시계로 모집 중인지 보고 아직 못 물어봤으면 `raidCheck` (30분 타이머가 절전·숨긴 탭·요청 실패로 밀리면 알림이 안 왔음). 화면을 다시 볼 때도. 화면 보호기에는 빨간 큰 칸(남은 시간), 탭 이름 앞 '🔔 레이드 모집! · ' (`RAID_TTL`)
- `scripts/test-server.ps1`의 크롬 경로에 `\`가 빠져 있던 것 고침 (예전엔 따로 창 대신 기본 브라우저로 열렸음)
- 시험: 서버 시험 스크립트(사람 3명, 둘은 붙고 하나는 따로) → 조준이 붙은 두 사람 쪽으로 몰림, 21초에 체력 29%에서 광폭화, 모두 같은 조준 값. 로컬 가입 3개 제한에 걸리면 로컬 `DELETE FROM signups`

### 전광판 슬라이드 · 낚시 랭킹판 정리 — 2026-11-21 (#12에 같이, 테스트 서버 확인 중)
- 광장 전광판(방송 꺼짐)이 5초마다(`SCR_SLIDE`) 옆으로 넘어감: 환영합니다 → 최근 전설 물고기 → 최근 전설 작물 → 분수 잭팟(받을 금액 = 모인 돈 × 1.5 · 지난 당첨자 · 분수 독려 문구) → 반복. 잭팟 금액은 전광판 18칸 안에 있을 때만 1분마다 `/api/fountain` (`FT`, `ftLoad`). 긴 글은 `fitTxt`로 줄임. 기록이 없는 슬라이드는 건너뜀. 오른쪽 위 점 = 몇 번째 (`screenSlide`, `drawScreen`)
- 기록: 서버 settings 표 `lg_fish` · `lg_crop` = {nick, id, n, len|g, p, at} (`legendSet`, 테스트·zz 계정은 안 적음). 낚시 `fishOnce`·수확 응답의 `legend` → play()가 저장 + `toRooms({act:'legend'})` → 마을 화면 `LEG` 바로 바뀜. 화면은 마을 접속(`hi`) 때 `GET /api/legend`(30초 기억, `legendLoad` 1분에 한 번까지)
- 낚시 랭킹판(`fishRankSheet`): 내 기록 줄 · 가방 칸 없앰 (사용자 요청), 낚싯대·미끼 칩만

### 빙고 · 보스 크기 · 휴대폰 채팅 — 2026-11-21 (#12에 같이, 테스트 서버 확인 중)
- **빙고** (처음엔 OX 퀴즈로 만들었다가 사용자 요청으로 빙고로 바꿈. OX 코드·그림·문제 파일은 모두 지움): 관리자 화면 → 🛠️ 운영 → '🎱 빙고 열기' (`/api/admin/bingo`) → 마을 모두에게 2분 모집 창(`bgSheet`, 위쪽 칩 `#bgChip`, 탭 이름 '🎱 빙고 모집!') → 참여한 사람만 모집이 끝날 때 빙고 맵으로
  - 서버: Durable Object **`Quiz`** (이름은 그대로, `game-worker/src/quiz.js`, 인스턴스 'main', wrangler 마이그레이션 **v4**, 바인딩 `QUIZ`, 웹소켓 `/bingo-ws`). `GET /api/bingo`, `/api/bingo/join`, `/api/bingo/claim`
  - 규칙 game-rules.js `BINGO = {recruit 2분, cap 150, max 50, intro 6초, every 3.5초, maxCalls 45, outro 6초, penalty 3초}`: 참가자마다 1~50 중 25개로 5×5 판(서버가 만듦). 부를 순서도 서버만 앎. 시작 6초 뒤부터 3.5초마다 하나씩 (`bingoCallAt`)
  - 화면에서 **직접 눌러 지움** (부른 숫자만, `{t:'mk', i}` — 서버도 부른 숫자인지 확인). 한 줄(가로·세로·대각선 `BINGO_LINES`, `bingoLines`)이 되면 **빙고!** 버튼(`{t:'bingo'}`) → 누른 순서대로 순위. 줄이 안 됐는데 누르면 3초 못 누름(`no`)
  - 끝: 숫자 45개를 다 부르거나(`bingoLastAt`) 모두 빙고하면 6초 뒤. 진행 타이머가 끊기면 `kick`이 다시 진행, 화면도 3초마다 확인(`bgClaimTry`)
  - **보상 = 빙고 코인** `life.bgc` (`bingoCoins(rank, n)`, 사용자 결정): **1위 = 참가자 수, 2위부터 하나씩 적게** (13명 → 13·12·11…, 4명 → 4·3·2·1, 최소 1). 빙고 못 함 0 (`BINGO_JOIN_COIN`). `life.bgGot`으로 한 번만. 기록 `cnt.bingo`(성공) · `bingoPlay` · `bingo1`(1위) · `bingoTop3` · `bingoBest`
  - 빙고 칭호 7개(그룹 '빙고') · **빙고 뱃지** = 빙고 10번 (`BADGES`의 `bingo: 10`)
  - 화면 `assets`: `RD = {bg: true, …}` (레이드 자리를 같이 씀 → 사냥·낚시·저장 막기 그대로). `#bgPanel` = 위 부른 숫자(`#bgCalls`, 새 숫자 크게) · 오른쪽 순위(`#bgRank`, 휴대폰은 접혀 있고 누르면 펼침) · 내 판 + 빙고 버튼(`.bg-me`, PC 오른쪽 아래 · 휴대폰 아래 정보창 바로 위). 바닥의 큰 5×5 칸에도 내 판을 비춰 그림 (`bgFloorAt`, 그림 픽셀 네 모서리 `BINGO_FLOOR`)
  - 무대 = 김치복 캐릭터(`host`, 말풍선으로 숫자를 부름). 새로 고침하면 `cbt-bingo`로 다시 들어감
  - 맵 그림 `내 디자인/배경 빙고.png` → `bingo-bg.webp`, 빙고 코인 `내 디자인/빙고 코인.png` → `bingocoin.webp` (town-art.py, 아이콘 🎱·🟡 = game-icons `bingocoin`을 사용자 그림으로 바꿈)
  - **🎁 이벤트 상점** `event` (game-map.js **19번**, 스킨샵 오른쪽 (55,24) 4×3, 그림 `b-event`). 창 `eventSheet`, 탭 🎱 빙고코인샵. 지갑 `WAL.bgc`
    - **빙고 마스터 세트** (2026-11-21, id `bingom`, `fk: 1, bgc: 1`, 스킨샵에서 안 팖): 한 부위에 빙고 코인 30개 (game-rules.js `EVENT_SHOP.bingo = {coin, cost, keys}`), 서버 `/api/event/buy {k}`. 효과는 **임시** (부위마다 골드 +2% + 한 가지 1%: 모자 경험치 · 눈 치명타 %p · 코트 체력 · 무기 공격력. 2026-11-21 사용자 요청으로 줄임)
    - **바로 쓰는 물건** (2026-11-21, `EVENT_SHOP.bingo.items`): 골드 주머니 `pouch`(`wishGold(lv, 30)`) · 경험치/골드 1.5배 쿠폰 `cexp`/`cgold` 30분, 모두 10코인. 쿠폰 저장 `life.cpn = {exp, gold}` (끝나는 시각, 또 사면 이어 붙음), 효과 `COUPONS`(+50%)를 `statFx`가 더함 → 분수 버프와 따로. 위쪽 칩 `#cpnExp`·`#cpnGold`(syncBars). 그림 `내 디자인/아이템 골드 주머니 경험치 쿠폰 골드 쿠폰.png` → `ev-pouch/cexp/cgold.webp` (가로로 잘라 256px)
    - 그림: 사용자가 한 판(`내 디자인/스킨_빙고 마스터.png`)에 6부위를 그림 → `PYTHONUTF8=1 python scripts/img-export/bingo-skin.py`가 잘라서 사이버 전사 템플릿 자리에 맞춰 `텍스쳐 템플릿/char·weapon/*_guide_빙고마스터.png` → town-art.py `tpl_set('빙고마스터', 'bm')` → `bm-*.webp`, game.html `BMS`·`TSK.bingom`·`SUIT_IMG`·suitParts case. 세트 이펙트 `RAID_FX.bingom` (그림 `이펙트_빙고왕.png` → `fx-bingom`)
  - **힌트 없음** (사용자 요청): 내 판에 있는 숫자 표시·'N 있어요!'·완성한 줄 색·빙고 버튼 반짝임·'빙고를 외치세요' 모두 없음. 직접 찾아서 누르고 직접 빙고를 외쳐야 함. 지운 칸(빨간 도장)만 보임
  - 시험: 봇 스크립트(관리자 토큰으로 열기 → zz 봇 2명 참여 → `/bingo-ws`에서 부른 숫자 지우고 줄이 되면 빙고 → claim). 순위·벌칙·새로 고침 확인함
- **사냥터 보스** 크기 ×1.3 · 체력 ×1.25 · 공격 ×1.15 (game-rules.js `BOSS_BUFF`, FIELDS 바로 뒤에서 곱함). 보상은 그대로
- 휴대폰: 펼친 채팅 목록 아래 48px 여백(아래 정보창 줄에 가리지 않게), 채팅을 펼치거나 빙고 중이면 점프·공격 버튼 숨김 (`body.chat-open`)

### 춤 · 브레이크 댄스 · 임무 하러 가기 — 2026-11-21 (#12에 같이, 테스트 서버 확인 중)
- 채팅 이모트 줄에 💃 춤 · 🤸 브레이크 댄스 → `danceToggle(kind)` (`/춤` 채팅 명령어는 만들었다가 사용자 요청으로 지움). 무기·도구를 내려놓고 **움직이기 전까지 계속** 춤 (루프). 다시 누르면 멈춤
  - 그림은 `drawChar`의 `dn`(춤춘 초) · `DB`(박자): 3.3초마다 팔 동작 3가지(두 팔 들고 흔들기 → 번갈아 펌프 → 디스코 찌르기), 다리 번갈아 들기, 몸 흔들기, 박자 넷마다 반대쪽 보기, 웃는 눈, 머리 위 음표 ♪♫
  - 멈춤(`danceTick`): 걷기·점프·앉기·채집·낚시·Z 공격·사냥·레이드. 마을에서만 시작 가능
  - **브레이크 댄스** (`me.dk = 'break'`, 6초 한 바퀴 `BC`): 격렬한 탑록 1.6초 → 머리 꼭대기(0,-45)를 축으로 뒤집으며 바닥으로 → 헤드스핀(좌우로 납작해졌다 펴짐 + 다리 V자 가위차기 + 회오리 줄·먼지) → 일어남 → 포즈. 물구나무는 inkDraw 전에 변환만 (`bInv`, `spin`)
  - 실시간 `{t:'dance', on}` (on 1 춤 · 2 브레이크, town.js `a.dn`, pub의 `dn` → 늦게 들어온 사람도 봄. 다시 접속하면 화면이 다시 알림). 아이콘 game-icons `dance` · `breakdance`
- **임무창에서 하는 중인 임무를 누르면 그 일을 하러 감** (`questDo`, 사용자 요청): 목재/석재 → 가장 가까운 다시 자란 나무/바위 채집, 물고기 → 가장 가까운 물가(`auSpots`)에서 낚시, 작물/심기 → 다 자란/빈 밭(`farmTap`, 없으면 텃밭 창고), 분수 → 광장 분수 창, 카페 알바 · 장비 뽑기 → 그 건물 창. 다 한 임무·안부 전하기는 예전처럼 주민에게

### 분수 큰 소원 · 왕 세트 ❗ 말풍선 · 전광판 · 화면 보호기 — 2026-11-21 (#13, 테스트 서버 확인 중)
- 잭팟 = 모인 돈 × **3** (`WISH.jpMul`). **💎 큰 소원** 1,000골드(`WISH.big`, 요청 `{big: 1}`): 표 `WISH_TABLE_BIG`(꽝 −0.3%p · 잭팟 0.6%), `wishTable(big)`, `rollWish(big)`. 쿨타임은 보통 소원과 같이(`wishAt` 하나). 화면은 분수 창 아래 버튼 두 개(`bs-two`), 큰 소원은 `ask` 확인
- 분수 소원 수 `fountain.cnt` (`migrations/0023_fountain_cnt.sql`): 1,000골드 소원 때문에 '몇 번째 소원'을 모인 돈 ÷ 100으로 셀 수 없어서. 잭팟 때 0
- 광장 전광판: 방송이 꺼져 있으면 왼쪽 위 'OFF AIR' 꼬리표 안 그림 (`drawScreen` 끝)
- 화면 보호기: 마우스 움직임·휠로는 안 풀림, 클릭·키·터치로만 (사용자 요청)
- 낚시점(`KINGS.fish`) · 사냥꾼 쉼터(`KINGS.hunt`) · 텃밭 창고(`KINGS.farm`): 받을 수 있는 부위가 있으면(`kReady`) 건물 위 ❗ (`bFull`이 '❗'을 돌려주면 `icoBubble`). 채석장(채굴왕)은 사용자가 말 안 해서 안 넣음

### 레이드 렉 · 조준 나누기 · 사냥터 복귀 · 스킬 이펙트 — 2026-11-21 (#16)
- 레이드 렉 원인: 맞는 동안 내 캐릭터를 `ctx.filter = 'brightness(1.6)'`로 그렸음 → 그림 조각마다 필터라 아주 느림(여러 번 겹쳐 맞으면 큰 렉). 이제 깜빡임(`globalAlpha`). **캔버스 `ctx.filter`는 자주 그리는 것에 쓰지 말 것** (지금은 죽은 보스 회색만)
- 조준 몰림: game-rules.js `RAID_AIM = {near 3.5, gap 1.6, avoid 2.6, pen 3}`, `raidAim(p, pts, rnd, used)`. 가중치 = 주변 사람 수 ÷ (1 + 3 × 앞뒤 1.6초 안에 이미 노린 자리 근처 수). 운석·바위는 50%만 조준, 이미 노린 자리 근처면 조준 포기. 돌려주는 `t`(노린 사람)는 서버만 씀 (`aimOut`이 뺌)
- 사냥터 → 레이드 → 끝나면 그 사냥터로: `raidJoin`이 localStorage `cbt-raidback`에 사냥터 번호, `exitRaid`가 0.7초 뒤 `huntBack(i)` (레벨이 모자라거나 실패하면 마을)
- **스킬 이펙트** `assets/js/game-vfx.js`: `vfxCast(스킬 id, {x, y 발, tx, ty, dir})` 쓰는 순간 · `vfxHit(스킬 id, {x, y, tx, ty, i, px, py})` 맞는 순간 · `vfxDraw(ctx)` (사냥터 `drawFx` 끝, 레이드 `renderRaid`의 알갱이 다음, 둘 다 월드 좌표) · `vfxClear()` (사냥터·레이드 들어가고 나갈 때)
  - 빛은 색마다 한 번 만든 부드러운 빛 점(`glow`)을 `lighter`로 겹침 (shadowBlur·filter 안 씀). 알갱이 최대 PC 520 · 휴대폰 240
  - 모양: ring · flash · streak · bolt · slash(초승달) · circle(마법진) · pillar(빛 기둥) · crack(갈라진 땅) · spin · hex(육각 방패) · reticle · emit · proj(날아가는 것, 도착하면 hit)
  - 새 스킬을 만들면 `vfxCast`/`vfxHit`의 switch에 id를 넣을 것 (없으면 예전 효과만)

### 화면 꺼짐 방지 — 2026-11-21 (#14)
- 설정 → '📱 화면 꺼짐 방지' (브라우저 Screen Wake Lock이 있을 때만 보임, 기본 켬, localStorage `cbt-wake`). `WAKE`, `wakeSync`: 화면이 보일 때 `navigator.wakeLock.request('screen')`, 숨으면 브라우저가 풀고 다시 보이면(visibilitychange)·누를 때 다시 요청. 배터리 절약 모드 등에서 거절되면 조용히 넘어감 (soundSetHtml 바로 아래)

### 오류 모으기 · 누적 기록 · 랭킹 프로필 — 2026-11-21 (#12에 같이, 테스트 서버 확인 중)
- **🐞 오류 모으기**: 화면 오류(`showErr` → `errSend`)를 3초 모아 `POST /api/errlog {list}`로. 한 번 켤 때 같은 오류는 한 번만, 모두 8개까지. 서버는 사람마다 한 시간 20개까지, 서버 500 오류도 `errServer`가 같은 표에 (같은 것 1분에 한 번)
  - D1 `errlog` (`migrations/0022_errlog.sql`): 같은 오류(sig = 메시지 + 파일·줄)는 한 줄, `n` 횟수 · `nicks` 겪은 사람(|로 구분, 240자까지) · 기기(ua) · 버전 · 장소(마을/사냥터/레이드 + 열린 창 이름) · stack. 크론이 14일 지난 것 지움
  - 관리자 화면 → **🐞 오류** 탭 (`ADM_VIEW.errs`, 탭 숫자 = 최근 24시간 오류 수 `overview.errs`): 자세히 → 📋 복사(Claude에게 붙여 넣기용) · 지우기 · 모두 지우기. 서버 `GET /api/admin/errors`, `POST /api/admin/errors/clear {sig | all}`
  - 사용자가 오류를 알려 주면: 관리자 화면 오류 탭의 복사 내용을 받거나, `d1 execute --remote`로 `SELECT * FROM errlog ORDER BY last_at DESC LIMIT 20` (읽기만)
- **📊 누적 기록**: `GET /api/profile?id=` (누구나, 사람마다 1분 기억 `PROF_MEM`, 화면도 1분 `PROFC`) → 겉모습·장비 + `stats` = kills · boss · fish · crops · job · trees · rocks · raid · bingo (모두 `life.cnt`)
  - **벤 나무 `cnt.trees` · 캔 바위 `cnt.rocks`** 는 2026-11-21 새로 셈 (`/api/gather`). 예전 기록은 처음 한 번 얻은 개수로 어림 (`gatherGuess`: 나무 ÷3, 바위 ÷2)
  - 화면: 프로필 창(`openProfile`) 아래 '📊 지금까지' 9칸 (`PSTAT`, `pstatHtml`)
- **📊 내 정보** (2026-11-23 사용자): 왼쪽 캐릭터창 뱃지·칭호 밑 `#meInfo` → 같은 프로필 창(내 것이면 인사·차단·신고 숨김, 내 id = `me.uid`). 프로필 `stats.kw`(검·활·지팡이 처치 `kw_*`) · `stats.kj`(직업을 달고 잡은 수 `kj_*`) → `pstatHtml`이 칸 묶음 추가
- **🎁 받을 스킨 고정 알림** (2026-11-23 사용자): 위쪽 칩 줄 `#skinChip` (`SKIN_GO` 왕 세트 6곳 + 직업 세트 3개, `kReady`). 1곳이면 바로 그 창의 왕/스킨 탭, 여러 곳이면 고르는 창. 1.5초마다 `skinChipSync`. 새 세트를 만들면 SKIN_GO에 한 줄
- **🏆 랭킹 이름 누르기**: 줄(`li[data-pid]`)을 누르면 `openProfileId(id, back)` → 같은 프로필 창 + '← 랭킹으로 돌아가기' (이때 인사·신고 버튼은 숨김). 사냥 랭킹판도 같음

### 마법사 요정 소환 — 2026-11-22 (#23, 배포)
- 마법사 전설 스킬 `m_heal` 치유의 빛(회복) → **요정 소환** 🧚 (kind `summon`). id는 그대로라 모은 장 수 유지
- 숫자 game-rules.js `FAIRY = {dur 10, fr .5, m .5}`: 10초 동안 0.5초마다 목표 공격(한 번 피해 = hit × m, 스킬 레벨마다 +10%, 치명타·버프 적용), 스킬 `cd` 20 = 요정 10초 + 쉬는 10초 (`skText`는 쉬는 시간만 보여 줌). `raidDps`에도 더함
- 서버 hunt.js `fight`: `st.fy`(남은 초) · `st.fn`(다음 공격까지) · `st.fm` · `st.fr`. 걷는 동안엔 시간만 흐르고 안 때림. 정산 사이엔 `h.fy`로 이어짐, 보스 미리 싸워 보기에선 요정 없음
- 화면: 사냥터 `HT.fy` → `fairyTick`(가까운 몬스터 7칸 안) · `fairyHit`(멈칫 없이 분홍 숫자만), 레이드 `RD.fy`(raidSkillTick 안). 그림은 game-vfx.js `fairyStart/fairyFollow/fairyShot` + `fairyDraw`(분홍 빛 구체 + 파닥이는 날개, 몸 둘레를 빙글빙글, 반짝이 꼬리, 빛 구슬). 아이콘 game-icons `fairy`
- 밸런스 시험 `plan/sim-skill.mjs <레벨> <시간> <반복> [m] [heal]` (같은 장비로 직업 셋 비교). 결과는 `plan/밸런스-시험-100레벨-2026-11-20.md` 맨 아래: 사냥은 마법사 = 궁수, 레이드는 검사보다 6~13% 높음
- 풀 도핑 시험: `DOPE=1`(스킨 전부·레이드 스킨 Lv10·도감·테마·칭호·마을 건설·장비 옵션) / `DOPE=2`(+분수 공격 버프·쿠폰) 환경 변수로 `sim-skill.mjs`. 도핑해도 요정 0.5 그대로 맞음 (마법사 사냥 중간, 레이드 검사 +7~10%). 레이드 스킨 Lv10 하나로 공격 +130%p라 효과가 가장 큼, 궁수 레이드 피해가 15~30% 낮음

### 고정 공지 · 가이드 바로가기 단계 · 업데이트 창 두 개 — 2026-11-22 (#27, 테스트 서버 확인 중)
- **마지막 관리자 공지 = 채팅창 맨 아래 고정** (입력줄 바로 위 `#chatPin`, `setPin`): 서버 `saveNotice`(town.js)가 settings `notice = {text, at}`에 기억 → Town `hi`의 `pin`(Town이 `this.pin`으로 기억). 관리자 화면 공지·`/공지` 둘 다. 운영 탭 공지 칸 아래 '📌 고정 중 … 내리기' → `/api/admin/notice {clear: 1}` (빈 글 notice → 모두 숨김)
- 가이드 퀘스트 '바로가기 써 보기'(warp)는 장소가 비어 있어서 버튼이 '다음 레이드 알아보기'로 나왔음 → 장소 없는 단계는 id마다 글자 (raid · warp = '🏘️ 바로가기 열기' → `#townBtn` 누름)
- 업데이트 요약 창: 아직 못 본 업데이트를 최신부터 2개까지 같이 보여 줌 (작은 업데이트가 바로 이어져도 큰 업데이트의 `h` 소식을 놓치지 않게)
- **임무 자동 진행** (2026-11-22, `QL`, `questLoop`, `questTick`, `questStop`): 임무창에서 하는 중인 임무를 누르면 목표를 채울 때까지 계속 (나무·바위·낚시·텃밭 심기/수확·카페 알바·소원 `QLOOP`, 장비 뽑기는 창만 열어 줌). 다 채우면 그 주민에게 걸어가 대화창. 멈춤: 직접 조작(`auHold`) · 같은 임무 다시 누르기 · 사냥·레이드·집 안 · 가방 꽉 참. 창이 열려 있으면 쉼, 자동 생활은 그동안 `AU.hold`로 쉼. `roamTick` 맨 앞에서 돌림
- **주민 임무 보상** = 내 실제 사냥 8분어치 (`npcRew(c, expB)`, `NPC_REW`, 화면·서버 같이). 예전 값(`npcGold+150`, `npcExp`)보다 작아지지 않음. 가이드 퀘스트 경험치(`npcExp`)는 그대로
- 레이드(RD: 빙고·던전 포함) 중에는 칭호·뱃지를 눌러도 도감 센터로 안 감 (`goDex`)
- 황금 던전 안에서는 직업·프리셋 못 바꿈 (2026-11-22): 서버 `gdgLock(c)` (`life.gdg.cur`가 있고 입장 10분 안) → `/api/class`·`/api/preset/use` 거절, 화면도 `RD?.gd`면 막음. 던전 안내 창에 빨간 줄 `.gd2-lock`
- **사냥 물약 맞추기** (2026-11-22, #28): 화면이 마신 물약을 `PU`에 모아 `/api/hunt/sync`·`leave`의 `pu`로 보냄 (`puTake`, 실패하면 `puBack`, 화면 표시는 `puView`로 아직 안 보낸 만큼 뺌) → play의 4번째 인자 → hunt.js `settle(c, at, onGap, pu)`가 종류마다 max(서버 계산에서 마신 수, 화면에서 마신 수)를 뺌 (가진 것까지). 예전엔 화면이 줄인 물약이 1분 정산 때 서버 숫자로 다시 차 보였음. 물약 키는 `s`·`l`·`xl`
- **📦 물고기·작물 창고** (2026-11-22, #29): 낚시점·텃밭 창고에 📦 창고 탭 (`storeSheet(b, keep, 'fish'|'crop')`, 고른 것 `STS`). 칸 `FISH_STORE` 100 · `CROP_STORE` 300 (game-rules.js). 저장 `life.fstore` · `life.farm.store`. 서버 `/api/fish/store`·`/api/farm/store {put | take: [k…]}` → `storeMove`(넘치면 통째로 거절). 창고에 있는 것은 팔기·자동 판매에 안 나옴
- **🎫 사냥터 황금 던전 티켓** (2026-11-22, #30): hunt.js `settle` 끝에서 화면을 켜 둔 사냥 시간(onT)으로 확률 1 − e^(−onT/`HUNT_TIX.sec`) (5시간에 1장꼴). 화면 보호기 신호(/api/saver)도 같은 정산이라 보호기 중에도 나옴 → 보호기 화면 `SV.tix`·결과 창에 표시. 충전 규칙(`gdgTix`)을 먼저 맞춘 뒤 `life.gdg.n` + 1 (`HUNT_TIX.max` 99까지, 하루 충전 10장 제한과 따로), 응답 `hunt.tix` → 화면 토스트, `cnt.huntTix`
- **🔒 휴대폰 화면 회전 잠금** (2026-11-22): 설정 → 소리 아래 체크 (`ROT`, `rotSync`, localStorage `cbt-rot`, 기본 켬). `screen.orientation.lock(지금 방향)` → 브라우저 규칙상 설치한 앱·전체 화면에서만 됨 (일반 탭·아이폰은 조용히 실패)
- **사냥왕 몬스터별 수** (2026-11-22): `KINGS.hunt` 목표에 `mk: 100` → `kingSheet`가 `mkList`로 '몬스터별 잡은 수 보기' 접기 칸 (FIELDS 몬스터 + 보스, `cnt.mk_종류`)
- **✨ 세트 이펙트 따로 장착** (2026-11-22, 사용자 요청): 같은 세트 6부위 중 3개를 **가지면** 열림 (`AURA_SETS`, `AURA_NEED`, `auraGot`, `auraOk` — game-rules.js). 고른 것 `life.aura` ('' = 없음, 고른 적 없으면 null = 예전 규칙: 입은 4부위 중 3개). 서버 `/api/aura {k}`, town.js `lookRow`의 `aura` → 다른 사람에게도 보임. 화면 `raidFxOf`, 캐릭터창 → 스킨 맨 아래 `#auraList` (타일 그림 `skinTile(…, 'aura')`). 새 세트 이펙트는 `RAID_FX` + `AURA_SETS`에 한 줄씩
- 능력치 창 숫자 (2026-11-22, #34, 사용자 요청): `총합 (원래+초록 오른 만큼)` (`.dv-sum`). 초록 숫자는 총합 안에 이미 들어 있는 몫 (예전엔 '58% +46%'를 더해야 하는 걸로 오해함)
- 능력치 창 (2026-11-22, #33): '치명타 확률' · 치명타 피해는 `+50%` 꼴 (`DV_F.critM`) · 100% 넘으면 `↳ 100% 넘은 N%p → 치명타 피해 +M%` 줄 (derive의 `critOv`, `DV_ROWS`) · 스킬 버프(매의 눈·함성 등 `HT/RD.bt`)가 켜져 있으면 `withSkBuff`로 더해서 보이고 노란 줄에 남은 초 (`skBuffNow`, 이름 `bname`, 📊 세부 표에도 '스킬' 칸)
- **⌨️ 이용 키도 바꾸기** (2026-11-22, #32, 사용자 요청: 스페이스바를 점프로): `KEY_DEF.use` 'Space' · `KB.use`. 세 키가 겹치면 기본값, 바꿀 때 다른 동작이 쓰던 키면 서로 바꿈. 화면 'Space' 표시(`drawSpaceHint`)·조작 안내도 `KN('use')`. 창이 열려 있을 때 Space·Enter로 버튼 누르기는 그대로
- **💥 치명타 상한 70%로 되돌림** (2026-11-23 사용자, 필살·치명 겹침을 뺀 뒤): `CRIT_MAX` 70. 100% 돌파 · 넘는 몫 → 치명타 피해(1%p당 +0.2%)는 궁수 **매의 눈이 켜진 동안만** (`CRIT_EYE` 100, `critCap(b)`, `critHit(D, b)`에서 b > 0 = 매의 눈). 평균값은 `critExp(D, b)`. derive의 critM에는 넘는 몫을 안 넣음 (`critOv: 0`). 주 능력치 의존도 시험은 `plan/sim-stat.mjs` · 결과 `plan/주스탯-의존도-시험-2026-11-23.md`
- **💥 치명타 최대 100%** (2026-11-22, #32, 사용자 요청) — **아래는 옛 내용**: `CRIT_MAX` 100 (예전 70). 100을 넘는 몫은 `critOver` → 1%p당 치명타 피해 +0.2%, 상한 없음 (`CRIT_OVER.max` Infinity, 사용자 결정), derive의 `critM`에 더함(`critRaw` = 자르기 전 값). 치명타 굴리기는 모두 `critHit(D, 버프 확률)` 하나로 (매의 눈 등 버프로 넘는 몫도 피해로 바뀜) — hunt.js · 사냥터 · 레이드
- **경험치 막대 미리 보기** (2026-11-22, #32, 제보: 레벨업 직전에 경험치가 줄어듦): 사냥 중 화면에서 잡은 만큼(`HT.loc.exp`)을 그대로 더하면 서버 계산보다 앞서가서 정산 때 떨어져 보였음 → `huntExpAdd`가 서버 실제 속도(`life.hgr` 1분당 경험치 × 1.1 × 정산 뒤 흐른 시간, `HT.locAt`)까지만 더함 + `EXPV`로 같은 레벨에서는 막대가 뒤로 안 감
- 마을 사건 '황금 물때'는 fishP 50 + fishC 30 = 물고기 값 +80% (설명 글도 맞춤). 물고기 값은 낚는 순간 효과로 정해져 가방에 저장됨 (같은 물고기라도 사건 중에 낚으면 더 비쌈)
- **🖥️ 그래픽 설정** (2026-11-22, #31, 옛날 휴대폰 렉): 설정 → 그래픽 높음·보통·낮음 (`GFX`, `GFX_STEPS`, `gfxSetHtml`, localStorage `cbt-gfx`, 기본 높음 = 예전과 똑같음). 바꾸면 새로 고침해야 적용
  - 높음/보통/낮음: 해상도 상한 `GFX.dpr` 2/1.5/1.15(PC 1) · 그리는 횟수 `fps` 제한 없음/60/30 (`frame`) · 스킬 이펙트 알갱이 `fx` 1/.6/.3 (game-vfx.js `vfxLevel`) · 그리는 다른 사람 수 `ppl` 999/30/12 (`gfxNear`, 가까운 사람부터, 마을·치복동·레이드) · 꾸밈 `deco` 2/1/0 (물결 `drawWater`, 굴뚝 연기 `drawSmoke`(보통은 6덩이), 사냥터 `drawAmbient`, 레이드 `raidAmbient`, 남의 세트 이펙트) · 건물 그림 `SPR_K`, 바닥 `GK`도 낮춤
  - 낮음은 `<html class="gfx-low">` → 모든 box-shadow·text-shadow, 물고기 그림 테두리 필터 끔
  - 새 꾸밈 효과를 만들면 `GFX.deco`로 끌 수 있게
- **🎛️ 그래픽 상세 설정** (2026-11-23, 사용자): 설정 → 그래픽 아래. 이 기기에만 (localStorage `cbt-gopt` = {shake, fx, ui}), 새로 고침 없이 바로
  - 📳 화면 흔들림: `SHK(v)`가 끄면 0 (사냥터 `HT.shake` · 레이드/빙고 `RD.shake` · 벌목 `S.tshake`를 그리는 곳). 새로 흔들림을 그리면 `SHK`로 감쌀 것
  - ✨ 스킬 이펙트: game-vfx `vfxOn` · game-jobfx `jfxOn` (끄면 `add`가 아무것도 안 넣고, 성역·손아귀·저주·어그로·각성·늑대 영역·위협 얼굴은 안 그림). **와일드헌터 늑대(몰이·질풍·타기)와 요정은 그대로 보임** (사용자). 기본 공격·화면 쪽 fxBurst 등은 그대로
  - 🔢 데미지 숫자 진하기 15~100% (`GOPT.dmg`, `DMA()`를 떠오르는 숫자 globalAlpha에 곱함: 사냥터 HT.floats · 레이드·빙고·던전 RD.floats)
  - 🪟 UI 투명도 30~100%: CSS 변수 `--uia` → `:where(#panel, .hud, .rcol, #questBox, #raidBox, #huntBox, #chat, #actPad)`의 opacity, 마우스를 올리거나 입력 중이면 진하게. 창(`#modal`)·빙고판은 안 흐려짐
- **🎧 다른 앱 소리와 같이 듣기** (2026-11-22, #31, 건의: 휴대폰에서 게임을 켜면 유튜브 창 모드가 멈춤): `SND.mix` (휴대폰 기본 켬, PC 끔, 설정 체크 `#sndMixOn` → `sndMix`). 켜면 배경 음악 파일을 `<audio>` 대신 Web Audio 버퍼(24kHz 한 채널, 지금 곡 + 마을 곡만 기억 `MIXB`)로 틀어서 안드로이드 오디오 포커스를 안 잡음, 아이폰은 `navigator.audioSession.type = 'ambient'`(무음 스위치를 따름). 못 풀면 코드 노래. 확인 `sndState()`의 `buf`·`file`. 진짜 휴대폰에서 확인 필요
- 서리 해골 군주 왕관 (2026-11-22): lich-art.py `hatbox` 오른쪽을 515로 (예전 560이라 옆 옷 그림 조각이 같이 잘려 왕관이 왼쪽으로 치우치고 지저분했음) → `LCS.hat` [-22.25, -64, 45, 45.5]
- 설원 늑대가 '거미로 변한다'는 제보 (2026-11-22): 그림 파일·스프라이트 이름·모션 모두 정상 확인. 늑대 공격 그림이 앞모습에 발톱을 쫙 편 모양이라 작게 보면 거미처럼 보일 수 있음 (코드 버그 아님)

### 💰 잭팟 레이드 · 황금 던전 잠금 — 2026-11-23 (아직 배포 안 함)
- 분수 잭팟이 터지면 당첨금의 10%(`JACK.share`)를 걸고 2분 모집 → 1분 동안 참가자가 당첨자를 기본 공격으로 때려 튀어나온 코인을 주움. 모두 같은 공격 속도(`JACK.aspd`)·이동 속도, 스킬 없음, 누구나 참여. 당첨자는 느리게(`JACK.winSpd`) 도망, 접속 안 하면 서버가 움직임. 숫자 game-rules.js `JACK`, `jackPer`
- 서버 DO `Jack` (`game-worker/src/jack.js`, 인스턴스 'main', wrangler 마이그레이션 **v5**, 바인딩 `JACK`, 웹소켓 `/jack-ws`): 싸우는 동안 0.1초마다 위치 알림, 맞기(`h`)·줍기(`g`)는 받는 즉시. 끝나면 D1 `characters.gold`에 주운 만큼 · 남은 돈은 당첨자에게 바로 더함 (ver + 1)
- index.js: `jackOpen`, `/api/jack`, `/api/jack/result`, `/api/jack/join`, `/api/wish`의 잭팟(r.jk), 관리자 `/api/admin/jack` = 당첨자 나, 걸 돈은 내 골드에서 → 모자라면 마이너스(빚, 사용자 결정). 화면: 분수 창 아래 관리자 버튼
- 화면 game.html "💰 잭팟 레이드" 블록 (JKQ, jkCheck, jkSheet, jkChip `#jkChip`, enterJack, jkMsg, jkUpdate, jkRender, jkEnd, jkResult): RD.jk (레이드 자리 같이 씀). 맵 그림은 나중에 `ART['jack-bg']` (지금은 임시 금빛 바닥)
- **2026-11-25 잭팟 레이드 꺼 둠** (`JACK_ON = false`, game-rules.js): 분수 잭팟 당첨금은 모두 당첨자에게, 관리자 강제 열기도 막힘 · 버튼 숨김. 다시 켜려면 true + 사이트·게임 서버 배포
- 황금 던전 잠금: game-rules.js `GDG_LOCK = true` (서버 `/api/gdg/run|sweep` 거절, 던전 목록 '점검 중'). 열 때 false로
- 레이드·빙고·잭팟 참가 겉모습은 index.js `lookOf(c)` 하나로 (고른 세트 이펙트 aura · 뱃지 · 이름표 색 포함. 예전엔 aura가 빠져 레이드에서 고른 이펙트 대신 예전 규칙으로 보였음)
- **능력치 개편 (2026-11-23, #45 배포)**: game-rules.js `MAIN`(주 능력치 1점 = 공격 배율 · 공속 0.5% · 치명 0.1%p · 필살), `MSHIELD`(마법 보호막 8초 필살 +10%p, `spNow`/`spHit`), `LUCKY`·`luckyP`(운 행운: 물고기·채집·작물 두 배), `LUK_VAL`(운 → 물고기·작물 값), `BOW_DEX` 2. 이동 속도는 능력치에서 뺌(검사 기본 +30%, 궁수 걷기 ×0.85). 전직 광역 스킬도 필살 먼저(심판 m 13 · 저주 m 10). 능력치 i 설명 = `STATS[*].d`(main = 그 클래스의 주 능력치 ★), 전투 수치 i = game.html `DV_TIP`. 시험 결과 `plan/주스탯-의존도-시험-2026-11-23.md` "★ 최종 종합 시험"
  - **#46 조정 (2026-11-24, 배포)**: #47(배포): 궁수 atk .0006 · PIERCE.k .75 · bowWalk .97 / 마법사 새 마법 폭발 `SPLASH = {k .35, r 1.8}`(derive `pierce`에 마법사도 → 서버는 관통과 같은 st.pre, 화면 `magicSplash`) · STAFF_WALK .97. 이유: 서버에서 미리 피해로 체력이 0인 몬스터는 첫 공격 0.4초 없이 잡힘 → 주변 피해 없는 마법사만 느렸음. 공격력을 올려도 처치 +1%뿐 (검사는 그대로, 실제 2분 처치 검사 157 · 궁수·마법사 약 130 제보). 너무 세졌다는 의견 → #45의 약 0.7배. `MAIN.aspd` .0025 · `aspdCap` 1.5 (활 1.75) · `atk` 검사 .0004 · 궁수 .00046 · 마법사 .00015 · `swordSpd` .15 (전직 안 한 검사가 와일드헌터보다 빨랐음). 운은 골드(goldB)에서도 뺌. 능력치 설명은 `statDesc`가 MAIN 숫자를 읽어 저절로 맞춰짐
- 향로 10단계 (2026-11-23, #45): `INCENSE.lv` = [골드, 누적 처치, 필요 레벨], 6~10단계 1,000만 · 2,000만 · 4,000만 · 8,000만 · 2억 / Lv.100 · 115 · 130 · 150 · 175. 서버 `/api/hunt/incense`가 레벨도 확인

### 잭팟 레이드 화면 · 강화 의뢰 — 2026-11-24 (#47 배포)
- 잭팟 레이드: 맵 40×28칸(`JACK.W/H`), 당첨자 이동 180 > 쫓는 사람 165 (`JACK.winSpd`). 당첨자·나는 다른 사람보다 위에 그리고 테두리 (`jkGlow`: 따로 판에 그려 12방향 색 실루엣, 당첨자 빨강 · 나 초록), 다른 사람 이름표 35%
- 매일 의뢰 '장비 칸 강화하기'는 6칸 모두 +20이면 바로 완료 (`enhAllMax`, dailyProg)
- 닉네임 예외 허용 `NICK_EXTRA` (game-rules.js, 지금 '빈ㅡ이'만. 'ㅡ' 일반 허용은 사용자가 거절). 분수의 축복 설명창이 바로 꺼지던 것 고침 (`BFP.bless`: syncBars가 버프 없을 때 축복 창까지 닫았음)
- 잭팟 레이드: 나가기 고침 (나간 판은 `JKQ.left`로 다시 안 들어감, 당첨자도 나갈 수 있음 — 서버가 대신 도망) · 사냥 중 참여하면 끝난 뒤 그 사냥터로 (`cbt-raidback`, 레이드와 같음)
- 2026-11-24 진짜 서버 D1에서 닉네임 직접 바꿈: id 65 '빈 이' → '빈ㅡ이' (사용자 요청, activity에 기록)
- 자동 스킬 고르기 `skPick` (2026-11-24): 목표 하나 거리만 보던 것 → 공격 스킬은 사거리 안 가장 가까운 몬스터로 대신, 버프·보호막·요정은 6칸 안에 몬스터만 있으면, 전직 스킬은 언제나. 자동·늑대 타기·수동(누르기·Z) 모두. 서버 hunt.js는 원래 쿨타임이 차면 늘 씀 (보상은 그대로였고 화면만 덜 썼음)
- 잭팟 레이드 참여 = 신청만 (2026-11-24 사용자: 강제 소환 불쾌): 사냥·집 안 그대로, 시작 시각에 `enterJack`이 사냥터를 나와 데려가고 그때 `cbt-raidback` 기억. 서버 `/api/jack/join`의 townOnly 뺌
- **전직 할인 이벤트** (2026-11-24): 관리자 화면 → 🛠️ 운영 → '🎖️ 전직 할인 이벤트' 켜기/끄기 → 서버 `/api/admin/jobsale {on}` → settings `job_sale`. 끌 때까지 `jobPickCost` × (1 − `JOB_SALE.pct` 90%). 서버는 play()가 `jobSaleGet`(15초 기억) → `setJobSale`, 화면은 응답의 `jsale`. 켜고 끌 때 마을 공지(고정 공지 자리)
- 잭팟 레이드 기본 공격: 검 근거리(JACK.range 64) · 활·지팡이 원거리(JACK.far 150, 서버 jack.js가 P.look.cls로 확인), 화면 jkHitFx → 화살·마법 구슬 RD.shots (jkShots/jkShotsDraw)
- 연속 사격(b_multi)·불덩이(m_fire) 쿨타임 6 → 3.66 (Lv.10 = 3초, 2026-11-24 사용자)
- 스킬 연타 중 목표가 죽으면: 가장 가까운 몬스터로, 검(돌진 빼고)은 손 닿는 거리 안만 (castSkill hit의 reach). 예전엔 6칸 안 아무 몬스터 → 회오리 베기가 원거리처럼 보였음
- 레이드 시작 3초 전부터 끝날 때까지(보상 받으면 풀림) 클래스(무기) 바꾸기 금지: 서버 /api/class가 life.rjoin(레이드 참여 때 저장)으로 확인, 화면 #clsBar도 막음 (빙고·잭팟은 제외)
- 매일 의뢰 '장비 칸 강화하기': 6칸 모두 +20인 사람은 다른 의뢰로 바꿔 보여 줌 (dailyTasks(day, noEnh), 그날 처음 정한 life.daily.noEnh로 하루 고정, 화면은 dailyNoEnh). 2026-11-24
- **레이드 골드 개편** (2026-11-24 사용자, 모든 레이드): 골드 = 레벨 × 66,000 × 피해 순위 배율 (`RAID_GOLD`, `raidGold`, `raidRankMul`: 1위 2 · 1.8 · 1.6 · 1.4 · 5위 1.2). 인원·혼자·골드 효과·죽음 배율은 골드에 안 씀(경험치는 예전 그대로). 예전 골드는 약 600 × 레벨이라 100배 넘게 오름
- 늑대 몰이에 걸린 몬스터도 얼굴 보라 그림자 (`scareTex`, drawMon 조건에 herd). 잭팟 레이드 들어갈 때 공격 키가 Ctrl이면 PC 공지로 Ctrl+W 안내
- 잭팟 레이드: 시작 시각에 참가자(당첨자 빼고)가 JACK.minN(4)명 아래면 취소 (jack.js alarm의 R.ck → finish, res.cancel) → 걸린 돈은 전부 당첨자에게, 화면은 취소 창 (jkResult)
- 능력치 i 설명 = statTip(k, 내 클래스) (2026-11-24): 내 주 능력치면 '★ 검사의 주 능력치' + 전부, 아니면 '궁수에게는 보조 능력치' + 받는 것만 + 한 줄 안내. 줄마다 이름·값·최대(ul.sd). 예전 statDesc 없앰
- 황금 던전 잠금(GDG_LOCK) 중에도 관리자는 들어감 (2026-11-24): 던전 고르기 맨 위 '🧪 황금 던전 · 개발자 입장'(me.admin), 서버 /api/gdg/run|sweep은 c._adm이면 통과
- 운 경고 lukWarn (2026-11-24): 사냥터·레이드·황금 던전 들어갈 때 derive의 luk > 지금 클래스 주 능력치면 가운데 붉은 #lukWarn 5초, 접속마다 한 번(LW.shown)

### 스킨샵 새 세트 4개 · 대박 능력치 — 2026-11-24 (테스트 서버 확인 중, 아직 배포 안 함)
- 사용자 그림 한 판 → `scripts/img-export/<이름>-skin.py`(PYTHONUTF8=1, warlock-skin.py 방식: 부위마다 잘라 사이버 전사 템플릿 자리에 맞춤 → `tpl_set`만 따로 돌려 meta.json의 그 키만 고침). 검·활이 비스듬하거나 누워 있으면 PARTS의 돌리기 값(검 −45 · 누운 활 −90 · 줄이 오른쪽인 활은 좌우 뒤집기)
  - 🌪️ **바람의 정령** id `wind`, 그림 `wd-*` (`wind-skin.py`, 원본 `스킨 바람의 정령.png`): 부위마다 20만 골드 · 공격 속도 +2% (`aspd`)
  - 🐆 **치타 헌터** id `cheetah`, `ch-*` (`cheetah-skin.py`, `스킨 치타헌터.png`): 30만 · 이동 속도 +2% (`spdP`)
  - 🤖 **메카** id `mecha`, `mc-*` (`mecha-skin.py`, `스킨 메카.png`): 60만 · 공격력 +2% (`atkP`)
  - 🧣 **겨울 준비** id `winter`, `wt-*` (`winter-skin.py`, `스킨 겨울 준비.png`, 눈삽·눈사람 활·군고구마 지팡이): 100만 · 생활 대박 확률 +0.1% (`lucky`)
- 연결은 한 번에: game-rules.js HATS·EYE_SKINS·SUITS·WSKINS(사이버 전사 줄 바로 아래) + game.html `<앞글자>S_` 위치표(meta 값 그대로) · `TSK` · `SUIT_IMG` · suitParts case와 몸 색 `sl` · `ART_N`. 같은 일을 또 하면 임시 스크립트 `wireset.mjs`처럼 한 번에 (사이버 줄을 기준으로 넣음)
- 세트 이펙트(등 뒤 문양)는 그림이 없어서 아직 없음. 값 > 0 낱개 스킨이라 스킨 도감 수에 저절로 들어감 (65개)
- **🍀 대박** (예전 이름 '행운', 2026-11-24 사용자): 캐릭터창 전투 수치 맨 아래 줄 (`DV_ROWS`의 `lucky`, 설명 `DV_TIP.lucky`). derive `lucky` = 운 몫 `luckyP(luk)`(운 1당 0.005%, 운 400에서 최대 2% — 2026-11-24 사용자) + 스킨 `fx.lucky`(최대 밖). 화면 글자 '🍀 행운!' → '🍀 대박!', 운 설명도 대박
- **나무·바위 다시 자라는 속도 2배** (2026-11-24 사용자): `GATHER.regrow` 나무 1.5~3분 · 바위 2~4분 (예전 3~6 · 4~8분). 서버 `/api/gather`가 캘 때 사람마다 자라는 시각을 정하므로, 이미 캔 것은 예전 시간 그대로 자람
- **레이드 수락 = 신청만, 시작 5초 전에 입장** (2026-11-24 사용자, 잭팟 레이드와 같은 방식): `raidJoin`은 `/api/raid/join`만 부르고(서버 townOnly 뺌) `RAIDQ.mine`·localStorage `cbt-raidjoin`에 기억 → **사냥·낚시 등 하던 일 그대로**. 0.5초마다 `srvNow() >= 시작 − RAID_PRE(5초)`면 `raidGo`: 화면 보호기 깨우기 → 사냥터 나가기(`cbt-raidback`로 끝난 뒤 그 사냥터로) → 낚시·집 정리 → `enterRaid`. 빙고·잭팟·황금 던전 중이면 끝난 뒤 레이드가 아직 진행 중일 때 들어감. 위쪽 칩은 '✅ 레이드 신청 완료 · m:ss 뒤 출발', 새로 고침해도 `raidCheck`가 신청을 되살림
- **가로 휴대폰·태블릿 점프·공격 버튼이 사라지던 것 고침** (2026-11-24): `padPos`가 캐릭터창 높이로 버튼 자리(`--padb`)를 정하는데, 너비 760px 넘는 터치 화면은 캐릭터창이 왼쪽 세로 줄(위 끝이 0)이라 화면 높이 전체만큼 올려서 화면 밖으로 나갔음 → 캐릭터창이 화면 너비 90% 이상(= 아래에 붙은 창)일 때만 그 높이를 씀, 아니면 0
- 스킨샵 모자·눈·의상·무기 탭은 **값이 싼 것부터** (2026-11-24 사용자, `skinShop`의 `byP`). 레이드 탭은 그대로
- 새 세트 4개 위치 손질 (2026-11-24 사용자): 위치표(`WTS_`·`MCS_`·`CHS_`·`WDS_`)는 이제 meta.json 값과 다름 — 그림을 다시 뽑아도 game.html 값은 그대로 둘 것. 겨울 모자 1.2배 · 메카 모자 1.1배 · 치타 모자 8 올림 + 1.23배(세로 1.11배) · 바람 모자 1.2배 + 2 내림 · 겨울 활 1.25배 + 바깥으로 4 · 겨울 눈삽 2.5 내림. 치타 지팡이·검은 cheetah-skin.py에서 좌우 뒤집음, 겨울 눈삽은 winter-skin.py에서 −38도
- **잭팟 레이드 당첨자가 끊겨 못 달리던 것 고침** (2026-11-24): 화면이 0.1초마다 오는 서버 자리(0.2~0.3초 늦음)를 **지금** 자리와 비교해 60px 넘게 다르면 끌어당겼음 → 달리는 동안 계속 뒤로 끌려감. 이제 `jkOff`: 지금 자리 · 최근 1.5초 동안 보낸 자리(`RD.hist`) 어디와도 멀 때만 맞춤 (참가자도 같음, 80px). 서버 jack.js는 50ms 안에 몰려 온 위치를 버리던 것 → 이동 예산 `P.bud`(속도 × 1.3, 최대 0.6초어치)로 몰려 와도 받고 순간이동만 막음
- 바람의 정령 · 겨울 준비 그림을 사용자가 다시 넣어서(배경 정리) wind-skin.py · winter-skin.py 다시 돌림. 크기·자리는 예전과 같아서 game.html 위치표 손질은 그대로
- 캐릭터창 → 가방 지갑(`renderWallet`)에 🎱 빙고 코인 칸 (2026-11-24 사용자: 코인 수량도). 지금 쓰는 코인은 빙고 코인뿐 (낚시·텃밭 코인은 예전에 골드로 바뀜). 새 코인이 생기면 여기 한 줄 + 위 sig에도
- 관리자 '잭팟 레이드 강제로 열기'(분수 창 아래): 2026-11-24부터 **당첨자 = 가장 최근 분수 잭팟 당첨자**(`fountain_win` 맨 위, 겉모습은 `lookRow`, `jackOpen`의 look0). 걸 돈은 예전처럼 관리자 골드에서(모자라면 빚). 당첨자가 접속해 있지 않으면 서버가 대신 도망치고, 남은 돈은 그 당첨자에게 들어감
- **새 세트 4개 세트 이펙트** (2026-11-24): 사용자 그림 `이펙트_바람/치타 헌터/메카/겨울준비.png` → `scripts/img-export/set-fx.py` → `fx-wind/cheetah/mecha/winter.webp`. `RAID_FX` 색은 스킨에 맞춤 (바람 민트·청록 · 치타 황금·호박 · 메카 하늘색·흰색 · 겨울 하양 + 짙은 빨강), `AURA_SETS`에도. 3부위 가지면 열림
- **화면 보호기 중인 사람도 돌아다니게 보임** (2026-11-24 사용자: 멈춰 있어 어색): 보호기 켜고 끌 때 `{t:'sv', on}` 한 번 → town.js `a.sv`(pub에도) → 다른 화면 `svFake`: 마을이면 **지도 전체** 아무 곳으로 걸어가 1~4초 쉬고 또 걸음 (치복동·집 안이면 둘레만). 도구질(헛손질)은 없음 (2026-11-24 사용자). 깨면 실제 움직임 기록이 다시 와서 그 자리로. 서버 요청은 늘지 않음. 창을 내리거나 다른 앱으로 가도(visibilitychange hidden, 마을에서만) 같은 sv 신호 (2026-11-24 #53 뒤 추가, 브라우저가 숨은 화면의 게임을 멈춰서 멈춰 보였음)
- **👕 세트 바로 착용** (2026-11-24 사용자): 캐릭터창 → 스킨 탭 '스킨 보유 효과' 아래 버튼 `#setWearBtn` → `setWearSheet`(가진 부위가 1개 이상인 세트 목록, `setList` = 스킨 표에서 같은 id 부위가 3개 이상인 것, 이름은 `AURA_SETS` 아니면 모자 이름에서) → 누르면 `setWear`: 그 세트에서 가진 모자·눈·의상·검·활·지팡이를 한꺼번에 입고 `/api/character`로 저장, 세트 이펙트가 열려 있으면 그것도 (`/api/aura`)
- 스킨샵 맨 위 보유 효과도 한 줄 '✨ 지금 보유 효과 N가지 + 자세히 보기'(`.skinFxMore`, 캐릭터창 `#skinFxMore`와 같은 창), 스킨샵에서 열면 '← 스킨샵으로' 버튼 (`skinShop.b`) — 2026-11-24 사용자: 난잡함
- **새 버전 새로 고침이 예전 파일을 받던 것** (2026-11-24 모바일 제보: 앱을 다시 깔아야 업데이트됨): 깃허브 페이지가 game.html을 10분까지 기억하게 해서 `location.reload()`가 예전 파일을 다시 받을 수 있었음 → `verReload`가 주소에 `?v=새 버전`을 붙여 `location.replace` (새 주소라 꼭 새로 받음), 열리면 주소에서 `v`를 지움. 같은 버전으로 2분 안에 또 새로 고치지 않게 sessionStorage `cbt-verto`. 처음 열고 3초 뒤 버전 확인(예전 8초). 점검 끝 새로 고침도 같은 방법
- **황금 던전 전직 스킬 12초 뒤부터** (2026-11-24 사용자): `enterGd`가 HT.cd에 전직 스킬(`s.job`)만 `GD_JOB_WAIT`(12초) 넣고 시작 → 현황판 스킬 칸에도 쿨타임으로 보임. 던전 안내 창(`gdgSheet`) 맨 아래 조용한 한 줄 `.gd2-note`(직업·프리셋 고정 · 전직 스킬 12초 뒤부터 · 기간제 버프 제외 i) + 추천 와일드헌터 · 워록. 2026-11-24 사용자: 긴 안내 줄·빨간 꼬리표·던전 전투력 줄 뺌. **itip 글에 <br> 쓰지 말 것** (글자로 보임, 줄바꿈은 
)
- **황금 던전 전직 스킬 연출이 잘 안 나오던 것** (2026-11-24): game-jobfx.js는 `jfxDrawGround`에서 연출 시간(`dtNow`)을 흐르게 하는데 던전 그리기(`gdRender`)가 그걸 안 불러서 연출이 첫 장면에 멈췄음 → gdRender가 배경 다음에 `jfxDrawGround` + 저주 바닥 사슬, 늑대 질풍 타기도 그림. gdUpdate가 `HT.curse`·`ride`·`aw` 시간을 줄임 (예전엔 저주가 끝나지 않았음). 저주 사슬 판 크기는 던전이면 `GDW()/GDH()`
- **황금 던전 입장 카드 새 디자인** `.gd3` (2026-11-24 사용자: 예쁘게): 금빛 그라데이션 카드 · 티켓 그림 + 빨간 동그라미 숫자 · 큰 제목 '황금 몬스터 사냥' + 한 줄 · 흰 알약 '⭐ 추천 와일드헌터 · 워록' · 규칙 3칸(🔒 직업·프리셋 고정 · ⏳ 전직 스킬 12초 뒤 · 🚫 기간제 버프 제외 i), 휴대폰은 규칙이 세로 3줄. 예전 `.gd2-hero`·`.gd2-note`는 안 씀. 디자인은 먼저 임시 HTML을 크롬 headless `--screenshot`으로 찍어 보고 넣었음 (테스트 서버 화면을 여는 게 아니라 괜찮음)
- **🏆 작물 순위대** `croprank` (2026-11-24 사용자, 대형 수조와 같은 느낌): game-map.js **26번** (64,50 4×2, 텃밭 창고 아래). 그림 `내 디자인/건물 작물 순위.png`(1·2·3위 진열대) → `PYTHONUTF8=1 python scripts/img-export/croprank-art.py` → `b-croprank.webp` + 진열대 윗면 자리(그림 비율)를 game.html `CRK.spots`에. `drawCropRank`: 제일 무거운 작물 1~3위(`/api/farm/rank`의 `w`, 1분마다 `crkLoad`)를 진열대 위에 아주 크게(윗면 너비의 1.55·1.3·1.25배) 올려 들썩·반짝, 1위 뒤 금빛, 위에 '🥇 키운 사람' · '작물 무게' 작은 글씨. 누르면 농사 랭킹판 '제일 무거운' 탭. **테스트 서버(`TEST_SRV`)에서 기록이 3개 안 되면 임시 작물(이름 '임시')로 채움** — 진짜 서버에선 빈 칸
- **🔢 경험치 요약 보기** (2026-11-24 사용자, 설정 → 그래픽 상세, 기본 켬): `EXPSUM` · `fmtExp` — 켜면 **1억부터** 2.9억 · 12.3억 · 123억처럼 (1억 아래는 그대로). 사냥 현황판 경험치(`#hbExp`)에 씀. 캐릭터창 경험치 막대(`#expText`)는 `fmtExpBar`: 필요 경험치가 1억 이상이면 지금 경험치도 1만부터 줄임 (6만 / 1억 · 6,000 / 1억 · 2,912만 / 3억), 1억 아래면 둘 다 그대로 (2026-11-24 사용자). 이 기기에만 (localStorage `cbt-expsum`)
- **본서버 지연 (2026-11-24)**: 클릭 한 번 약 2초. 원인 = 한국 요청을 Cloudflare 시애틀·댈러스(`CF-RAY …-SEA/DFW`)에서 처리하는데 D1은 아시아(APAC) → 요청 하나에 D1을 6~9번 차례로 물어 매번 태평양 왕복 (play(): 로그인·점검·전직 할인·캐릭터·world·저장·log·금고·chron·tops). 서버 상태 확인만도 0.6~1.7초였음
  - **1단계 (배포함)**: `game-worker/wrangler.toml`에 `[placement] mode = "smart"` → Worker를 D1 가까이에서 돌림. 응답 머리글 `Cf-Placement`가 `local-…`(지켜보는 중) → `remote-…`(옮겨짐)으로 바뀌는 데 15분쯤. 문제 생기면 그 두 줄 지우고 다시 배포
  - 2단계(아직): play()의 DB 왕복 줄이기 — 로그인+캐릭터 묶어 읽기, log·chron·금고는 `ctx.waitUntil`로 응답 뒤에. 3단계(아직): 실패할 일 적은 버튼은 화면 먼저 바꾸기
  - 1단계 결과 (20분 뒤): `Cf-Placement: remote-ICN` (서울에서 실행). 간단한 요청은 연결을 계속 쓰면 약 0.36초 (남은 대부분은 한국 → 미국 입구 경로, 무료 요금제라 못 줄임). DB를 여러 번 묻는 게임 버튼은 2초 → 0.4~0.5초 예상 (로그인이 필요해 직접 못 잼)
  - 남은 방안 (사용자: 나중에 부하가 걸리면 이야기하기로): 3) 자주 누르는 버튼만 화면 먼저 바꾸기 · 5) 실시간 마을·레이드 DO가 미국에 만들어졌을 수 있음 → 채팅·이동 지연 제보가 있으면 새 DO를 locationHint 'apac'으로 · 2) play() DB 왕복 줄이기는 이제 효과 작음

### 🔄 옵션 변경 · 🎒 장비 가방 · 👑 강화왕 · 최고 레벨 200 — 2026-11-24 (테스트 서버 확인 중, 아직 배포 안 함)
- **최고 레벨 200** (`LV_CAP`, 사용자)
- **레이드 경험치 = 내 실제 사냥 30분어치** (`raidExpOf`, `RAID_EXP_MIN` 30, 사용자). 예전 `raidReward`의 needExp×15%는 레벨이 올라도 안 느려져서 상위권이 레이드로 빨리 컸음. 여기에 피해 몫·인원·혼자·쓰러짐 배율만 곱함 (사냥 기록 `life.hgr`에 경험치 효과가 이미 들어 있음)
- **대장간 탭 3개** `SM_TABS`: 🔨 강화 / 🔄 옵션 변경 / 👑 강화왕
- **옵션 변경권 3종** (`RSCROLL`, 저장 `life.rsc = {1,2,3}`, 그림 `내 디자인/장비 옵션 변경권.png` → `scripts/img-export/reroll-art.py` → `rs1~3.webp`): 1 허름한 = 모든 옵션 새로 · 2 평범한 = 고른 옵션 1개만 · 3 화려한 = 고른 옵션 1개만(2026-11-24 사용자, 서버도 1개만 받음) + 높은 수치 잘 나옴(두 번 굴려 큰 쪽) + 줄마다 예전/새 옵션 고르기(`life.rrp`가 남아 있으면 대장간을 열 때 그 화면부터)
  - 규칙 `rollOneOpt`, `rerollOpts`(같은 옵션 겹치지 않음). 서버 `/api/gear/reroll {slot, k, lines}` · `/api/gear/reroll-pick {picks}`. 화면 `optSheet` → `rrSheet` → `rrAnim`(2초) → `rrResult` / `rrPickSheet`. 옵션 목록 i = `OPT_TIP`
  - 얻는 곳: 이벤트 상점에서 빙고 코인으로: 허름한 10개 · 평범한 40개 (`EVENT_SHOP.bingo.items`의 `rs1`·`rs2`, 서버 `/api/event/buy`가 `life.rsc`에 1장). 평범한·화려한은 아직 치트 `rsc`로만
  - 옵션 변경 탭의 `reopen`은 `smithSheet`로 (탭을 누르면 reopen을 부름 — 자기 자신으로 두면 다른 탭으로 못 감)
- **장비 가방** `life.inv` 최대 `INV_MAX` 50: 뽑기 결과 '📦 가방에 보관'(체크 → `/api/gacha/keep {ids}`) · 캐릭터창 → 장비 '🎒 장비 가방' · 낀 장비를 누르면 `eqSheet` → 가방에 보관(`/api/inv/put {slot}`) · 가방 장비 → 착용(`/api/inv/equip {id}`, 낀 것은 가방으로) · 분해(`/api/inv/dismantle {ids}`, 전설·신화는 확인). 화면 `invSheet`, `invDetail`
- 뽑기 '선택 완료' 때 전설·신화가 분해되면 `ask` 경고
- **2026-11-27 사용자: 옵션 범위가 최대치를 넘지 않게** (`optVal`): 예전엔 계산 범위(9단계 신화 필살기 4.8~12)를 최대치(5)로 잘라서 98%가 최대치였음 → 최대치를 넘는 단계 · 등급은 [원래 최소(최대치의 80%까지), 최대치] 안에 고르게. 9단계 신화: 치명타 4.8~10 · 치명타 피해 24.1~40 · 필살기 4~5 · 골드 · 경험치 · 이동 9.6~20. 이미 가진 장비 값은 그대로
- **옵션 최대치** `OPT_MAX` (game-rules.js, `optVal`이 뽑기·옵션 변경·범위 표 모두에 씀): 치명타 10 · 치명타 피해 40 · 필살기 5 · 골드 20 · 경험치 20 · 이동 속도 20. 이미 가진 장비 값은 그대로
- **👑 강화왕 세트** (id `enhking`, `fk: 1`, 6부위 모두 공격력 +2%, 6부위를 다 모으면 세트 효과(`SKIN_THEMES` 테마) 공격력 +2% 더): 대장간 → 강화왕 탭, `KINGS.enh` = 6칸 강화 단계 합(`enhSum`, 최대 120) 20·40·60·80·100·120 = 지팡이 → 활 → 검 → 눈 → 의상 → 모자 (`kingKeys(...).reverse()`, 사용자). cnt에는 없어서 서버 `/api/enh/king`이 `cnt.enhSum`을 넣고, 화면은 `kCntAll()`로 같이 봄. 받을 게 있으면 대장간 위 ❗ · 위쪽 🎁 칩(`SKIN_GO`)
  - 그림 `내 디자인/스킨 강화왕.png` → `PYTHONUTF8=1 python scripts/img-export/enhking-skin.py` → `ek-*.webp`, game.html `EKS` · `TSK.enhking` · `SUIT_IMG` · suitParts case. 세트 이펙트 그림은 아직 없음
  - **🔨 강화왕 손미끌** `ES`: 대장간 문 오른쪽 (야채만과 같은 방식, `esTick`, `esTag`, 대사 `ES_LINES`)
- **💠 장비 파편** (2026-11-24): 분해하면 파편만 받음 (사용자: 골드 없음, `dismantle` = 0) `shardOf(it)` = `SHARD_ST[단계]`(3의 거듭제곱 1·3·9·…·6,561, 사용자: 뽑기 레벨이 낮다고 골드당 더 나오면 안 됨) × 등급 배율 `GRADES.d` (빈약 .8 ~ 신화 5). 저장 `life.shard`. 서버 `/api/gacha/done` · `/api/inv/dismantle` · `/api/gacha/pick`이 응답 `sh`
  - 뽑기 2천만 골드어치 파편: Lv.3 약 15만 · Lv.8 약 31만 · Lv.15 약 47만 (높은 레벨일수록 골드당 더 많음)
  - 대장간 💠 파편 탭 `shardSheet` → `/api/shard/buy {k}`, 교환 표 `SHARD_SHOP`: 옵션 변경권 3종만 (허름한 12만 · 평범한 48만 · 화려한 120만 (사용자: 뽑기 최고 레벨에서 화려한 하나에 약 5천만 골드, 비율 1:4:10) = 뽑기 2천만 골드에 화려한 하나, 사용자. 이름은 「○○한 옵션 변경권」. 사용자: 음료·쿠폰·티켓은 넣지 말 것). 그림 `내 디자인/장비 파편.png` → `scripts/img-export/shard-art.py` → `shard.webp`. 가방 지갑에도 수량
  - **지난 뽑기 몫 파편** (2026-11-24 사용자): 지금까지 장비 뽑기 횟수(`c.gacha`)로 받았을 평균 파편(`shardBackOf`, 무작위 없이 계산)의 `SHARD_BACK` 20%를 한 번 지급. 서버 `play()`가 `life.shardBack`이 없으면 넣고 응답 `shardBack` → 화면 `ask` 창. 예: 민대21 약 365만 · SnowDrab 약 290만 · 초록마녀솥 약 114만
  - **업데이트 기념 옵션 변경권** (2026-11-24 사용자): 모두에게 3종 1장씩 한 번 (`life.rsGift`, 응답 `rsGift`). 파편 지급과 같은 '🎁 업데이트 선물' 창에 같이 나옴
- **#54 배포 뒤 고친 것** (2026-11-24, 배포함): 잭팟 레이드가 사람이 모자라 취소되면 당첨자가 들어갔다 나갔다 되풀이 → 끝났거나 취소된 판은 `JKQ.left`로 다시 안 들어감(칩도 숨김) · 휴대폰 잭팟 레이드 공격 버튼: 터치 화면에서 `body.jacking`이면 늘 보이게
- **배포 오류 "No artifacts named github-pages"** (2026-11-24 여러 번): 업로드 직후 깃허브가 파일을 아직 못 봄 → update.yml에 업로드 뒤 `sleep 25` 넣음. 같은 실행을 다시 돌리면 "Multiple artifacts" 오류가 나니 새 push나 `gh workflow run update.yml`로
- **🔁 자동 강화** (2026-11-24, 아직 배포 안 함, #55): 강화 결과 창의 「🔁 자동 강화」 → 같은 칸을 +20 · 골드 부족 · ⏹ 멈추기 · 창 닫기까지 계속 (`ENA`, `enaStop`, `doEnhanceBtns`). 한 번에 0.8초(손으로는 1.5초), 창에 몇 번째 · 성공 · 쓴 골드
- **채팅 최소화** (2026-11-24, PC만, #55): ⚙️ 옆 ➖ → `.chat.mini` (창은 투명, 최근 채팅 글만, 클릭은 지도로 통과). 마우스가 가까이 오면 「💬 채팅창 펼치기」(`.near`), Enter로 채팅하면 창은 최소화 그대로 입력칸만 잠깐 보임(`.typing`, 빈 칸 Enter · Esc로 사라짐). 이 기기에 기억 `cbt-chatmin`
- **뽑기 결과 「🔁 선택 완료 + 100번 다시」** (2026-11-24, #55): 선택 완료와 똑같이 처리(전설·신화 경고 포함)한 뒤 같은 상자로 100번 다시 뽑아 결과 화면

### 🦘 점프맵 — 2026-11-24 (테스트 서버 확인 중, 아직 배포 안 함, #55)
- 사용자 결정: 관리자가 열기(빙고처럼 2분 모집) · 보상은 칭호 · 뱃지만 · 떨어지면 중간 지점(깃발)부터 · 그림은 일단 코드 그림 (참고 영상은 메이플 점프 퀘스트류)
- 규칙 game-rules.js `JUMPMAP`(맵 640×5400px, 중력 g · 점프 vj · 좌우 sp · 5분 · fall 360 · minClear 30초) · `JUMP_PLATS`(시드로 만든 발판 48개, 닿을 수 있는 거리만 · 9칸마다 깃발 `cp` · 맨 위 `goal`) · `JUMP_CPS` · `JUMP_GOAL`. 칭호 jp1 · jp10 · jpw1, 뱃지 `jump` (cnt.jumpClear)
- 서버: Durable Object **`Jump`** (`game-worker/src/jump.js`, 바인딩 `JUMP`, wrangler 마이그레이션 **v6**, 웹소켓 `/jump-ws`). `GET /api/jump`, `/api/jump/join`, `/api/jump/claim`(life.jpGot, cnt.jumpPlay · jumpClear · jump1 · jumpBest), 관리자 `/api/admin/jump`. 서버는 깃발(바로 다음 것 · 높이 근처 · 3초 간격)과 완주(깃발 다 지남 · 맨 위 근처 · 30초 뒤)만 확인
- 화면 game.html "🦘 점프맵" 블록 (잭팟 레이드 블록 바로 앞): `RD = { jp: true }` · `jpCheck/jpSheet/jpChip(#jpChip)/jpJoin/enterJump/jpConnect/jpMsg/jpJump/jpHud/jpUpdate/jpRender/jpEnd/jpClaim/jpLeave/exitJump`. 발판은 위에서 내려올 때만 섬(밑에서 통과), 점프는 `myJump`가 `jpJump`로 (2단 점프 가능), 좌우는 `steerDir`(PC 화살표 · 휴대폰 끌기). 휴대폰 공격 버튼은 숨김(`body.jumping`)
- 관리자 화면 → 🛠️ 운영 '🦘 점프맵 열기'
- 점프맵 추가 (2026-11-24): 시간 총 5분, **1등 도착 뒤 30초**(`JUMPMAP.after`)에 끝 · 화면 위 가운데 큰 ⏱ 남은 시간(30초 아래면 깜빡) · `jumpReach(dy)` = 2단 점프까지 쓴 닿는 거리, 위로 갈수록 3칸마다 그 거리의 86~93%까지 멀리(`far`) · 개발자 「⚡ 바로 시작」(모집 창 · 관리자 운영, `/api/admin/jump-now` → jump.js `/now`, 참여 안 했으면 참여부터)
- **점프맵 개편** (2026-11-24 사용자, 위 설명보다 이게 맞음): 맵은 **판마다 무작위** `jumpMap(seed)`(서버 /force가 seed를 정하고 state · join · hi로 알려 줌) · **세이브 포인트(깃발) 없음**, 목표는 맨 위 👑 왕관 하나 · 점프 덜 과하게(vj 620 · 2단 .7, 발판 간격 72~100) · 발판 두껍게(흙 26px + 풀) · **방해물** `jumpHaz(map, 흐른 초)`: 발판 위를 오가는 가시 공 · 가로로 나는 새 → 닿으면 튕겨 나감(knock, stun) · 배경 코드 그림(높이에 따라 낮 → 노을 → 밤하늘 별 · 해 · 달, 먼 산 두 겹 · 구름 시차, 양옆 바위 절벽) · 오른쪽 높이 막대(나 · 다른 사람 · 왕관). 서버는 순간이동(한꺼번에 너무 높이) 무시 · 최고 높이 `top` 기억 → 결과 창 '최고 높이 %'
- **💎 수정 기둥 4개** (2026-11-24, #55): 마을 네 모서리 (3,4) · (76,4) · (3,57) · (76,56), game-map.js **27번**(건물 id crystal1~4, `art: 'crystal'` → 그림 하나 `b-crystal`, `bSprite`가 `b.art`를 봄). 누르면 `crystalTalk` = '이 수정 기둥은 뭘까?'만. 수정이 은은하게 빛남. 그림 `scripts/img-export/crystal-art.py`

### ⚙️ 시계태엽 성채 · 📚 봉인된 마도서관 — 2026-11-24 (테스트 서버 확인 중, 아직 배포 안 함, #55)
- `FIELDS` tier 8 `clock`(125~145: 태엽 기사 cknight · 톱니바퀴 드론 gdrone · 태엽 인형 cdoll / 보스 기계장치의 군주 clord) · tier 9 `library`(145~165: 마법서 grimoire · 잉크 괴물 inkm · 종이 골렘 pgolem / 보스 금서의 관리자 keeper). 경험치는 설원보다 약 1.5배씩 (레벨업이 너무 빨라지지 않게)
- **벽 있는 배경** (`f.wall = {x0, y0, x1, y1 그림 픽셀 바닥, hw × hh 놀이 칸}`): `HW/HH`가 이제 `let` (`huntSize(f)`, 보통 26 × 18, 성채 · 마도서관 25 × 13 (2026-11-24 사용자: 그림을 작게, 예전 30 × 15). `wallBox(f)`로 그림 전체를 바닥 밖까지 그리고(`paintHunt`의 `cvs.wb`, renderHunt), 카메라는 그림 전체 안에서(`follow`의 x0 · y0). 몬스터 · 캐릭터는 바닥(놀이 칸) 안에서만
- 그림: `mon-art.py`(cols · th), `mon-motion.py`(새 옵션 mo = 모션 파일 이름 · mth · mcut = 진한 빛 번짐 지우기), 배경 `hbg-clock/library.webp`(town-art.py 목록). `MON_MO` · `MON_IMG`에 8종
- 기믹 8개 (game-rules `GIMMICK`, 화면 game.html `GIM4` 블록 = `gimStart4/gimStep4/drawGim4/drawGround4/drawTop4/drawMe4/drawScreen4/gimHit4/status4/envTick4`): 톱니 돌진 베기 · 회전 톱날(왕복) · 태엽 폭발(톱니 고리 두 겹, 느려짐) · 시간 정지(보스: 거대 시계판, 잠깐 묶임) / 마법서 폭풍(책장 5장 유도, 봉인) · 잉크 늪(웅덩이: 느려짐 + 화면 어두움) · 종이 칼날 폭풍(8방향) · 금서 해방(보스: 마법진 + 구슬 8개 → 빛기둥, 봉인)
- **봉인** `HT.sil`: 그 초 동안 스킬(전직 포함) 못 씀 (`skPick` 맨 앞), 머리 위 🔒 + 사슬 고리. 맵 사건 `ENV4`: 성채 = 한 줄로 굴러오는 거대 톱니(예고 줄), 마도서관 = 금서의 낙인(마법진 3~4개 → 빛기둥, 봉인 2초). 공격성 `FIELD_AGGRO` clock · library
- 성채 · 마도서관 세게 (2026-11-24 사용자: 너무 잘 잡힘): 몬스터 · 보스 체력 ×2 · 공격 ×1.4. **맵 사건 피해(envDmg)는 막기 · 회피 무시, 최대 체력 %**: 화산 분화 20% · 굴러오는 톱니 22% · 금서의 낙인 22%
- **사냥터 '⭐ 추천' = 내 초당 피해로 계산한 시간당 경험치가 가장 높은 곳** (2026-11-24 사용자, 예전엔 레벨 범위 안이면 추천): `huntRec`(사냥터 입구 열 때) — 한 마리 = 걷는 시간(서버 hunt.js와 같은 식) + 평균 체력 ÷ (raidDps × 광역 · 관통 덤), 경험치 효과 포함, 보스 뺌. 카드에 시간당 경험치는 안 보임(사용자). 남는 피해는 소용없게(공격 횟수 × 공격 간격). 받는 피해 − 회복으로 한 마리 동안 체력 60% 넘게 깎이면 '⚠️ 위험'(추천에서 빠짐)
- 성채 · 마도서관 경험치 올림 (2026-11-24 사용자): 성채 ×1.25 · 마도서관 ×1.35 (보스도)
- **텃밭 심기 · 수확 바로 반응** (2026-11-24, #56 배포): 사용자 '1초 늦음'(서버 왕복) → `farmPlant` · `farmHarvest`가 한 칸일 때 밭을 먼저 바꾸고(심기 = 임시 새싹 `opt`, 수확 = 먼저 비움 + 소리 · 🌱/🧺) 서버가 거절하면 되돌림. 수확한 작물은 서버가 정해서 결과 글은 응답 뒤

### ⭐ 전직 Lv.120 첫 스킬 강화 · 개발자 스킬 빼기 · 👥 분신 시험 — 2026-11-24 (테스트 서버 확인 중, 아직 배포 안 함)
- 전직 Lv.120 해금(조건: 그 직업으로 잡은 몬스터 50,000, `JOB_SK[2]` k 'up', 비트 4)은 새 스킬 칸이 아니라 **기본 직업 첫 스킬을 강화** (사용자 지시서). 규칙 game-rules.js `SK_UP`, `SK_UP_R`, `SV_TXT`, `skUpJob`, `skUpDef` → `mySkills`가 바꿔 줌 (jobSkills에는 안 들어감)
  - 검사 돌진 베기 → 회전 베기 (둘레 5마리 각 300% · 0.5초 기절 · 쿨 5초, 돌진 없음) / 궁수 연속 사격 (서로 다른 3마리에게 300% × 3발 · 쿨 3.5초) / 마법사 불덩이 → 폭발하는 불덩이 (400% + 둘레 4마리 폭발 400% · 쿨 6초)
  - 숫자는 **스킬 Lv.10에서** 지시서 값이 되게 (스킬 레벨 구조 그대로: m = 값 ÷ 1.9, cd = 값 ÷ .82)
  - 생존 효과(화면 전투만, 공격 쿨타임과 따로 `HT.svCd`): 붙은 몬스터(몬스터 공격 거리 안) 3마리 이상이면 저절로. 검사 3초 받는 피해 −30% 붉은 오라(12초) · 궁수 4.5칸 대시 + 대시 중 무적(8초) · 마법사 순간이동 + 0.5초 무적(10초). 갈 곳이 없으면 보류(쿨타임 안 씀). game.html `upCast`, `upBoom`, `upSurvive`, `svSpot`, `svStep`, `svSafe`, `svRed`
  - 서버 hunt.js: 둘레·다른 몬스터 몫은 `roll(m, 1)` → 다음 몬스터에 미리(`st.pre`)
  - 강화된 스킬은 현황판 칸(`.hb-sk .sk.up`, 직업 색 `--uc`) · 스킬 탭 줄(`jsk jsk-직업`)이 직업 색 바탕
- 개발자 스킬 빼기: 스킬 탭 줄마다 `🧪 빼기` (`DEVB()`만), 서버 치트 k `skdel` {id: 스킬 id | 'job:1' · 'job:2'}. Lv.100 전직 스킬은 전직하면 늘 다시 생겨서(jobFix) 버튼 없음
- 👥 분신 시험 (관리자 → 🧪 치트 '분신 시험 켜기', 이 기기 localStorage `cbt-clone`): 마을에서 내 캐릭터가 팔라딘 · 와일드헌터 · 워록 셋으로 나란히 (`cloneDraw`). 분신을 누르면 그 분신의 레벨 · 능력치 · 무기(단계·등급·강화) 설정 (`cloneSheet`, `cbt-clone-cfg`)
  - 사냥터에 들어가면 서버 사냥 대신 `#cloneRun` 창에 iframe 3개(`game.html?clone=직업&cf=사냥터`). iframe은 `CLONE`이 있으면 마을 없이 `cloneEnter` → 서버 요청 모두 막음(api0이 끝나지 않는 약속), 소리·화면 보호기 없음, 3배속(updateHunt 3번), 보스 5분(실제 100초)·진짜 보스 체력, 쓰러지면 다시 일어남(횟수만), 스킬 모두 Lv.10 · 전직 스킬 모두 · 물약 999
  - 보스를 잡으면 멈추고 `postMessage`로 결과(보스까지 게임 시간 · 처치 · 쓰러짐 · 초당 피해) → 위 줄 `crShow`
- 개발자 배속 버튼 (2026-11-24, 3배 → 5배 FAST.n): 사냥 현황판 맨 위 큰 '⏩ 3배속 켜기' (`#hbFast`, `FAST`, DEVB()만, 황금 던전 제외). 화면 전투만 3배 (updateHunt 3번) — 서버 보상·보스 타이머는 실제 시간 그대로

### 🗡️ 사냥 보상 = 화면에서 쓰러뜨린 몬스터 — 2026-11-24 (사용자 결정, 테스트 서버 확인 중, 아직 배포 안 함)
- **위쪽 예전 설명("화면 전투는 보여 주기용, 서버가 흐른 시간만큼 흉내 냄")은 이제 화면을 켜고 사냥할 때는 아님**. 화면 보호기 · 화면을 닫은 시간 · 보스는 예전처럼 서버 가상 계산
- 화면: `killMon`이 일반 몬스터가 쓰러지는 순간 경험치(경험치 효과 포함, 서버 reward와 같은 식) · 처치 수 · 골드를 `HT.loc`에 바로 더하고 `HT.rep = {k: {몬스터 종류: 마리}, kills, exp, gold}`에 모음
  - 게임 요청(ST_NO 아닌 POST)마다 `api()`가 `hk: {k}`를 붙여 보냄 (`hkTake`, 실패하면 `hkBack`, 가는 중인 몫 `HT.repOut`). 사냥 중이면 빈 보고라도 늘 붙음 = '화면 켜고 사냥 중' 신호. 황금 던전 · 분신 시험 · 화면 보호기 중엔 안 붙음
  - 응답이 오면 `HT.loc` = 아직 서버가 모르는 몫(rep + repOut). 경험치 막대 미리 보기(`huntExpAdd`)는 이제 막지 않음
- 서버: `play(env, user, fn, pu, hk)` → `settle(c, at, onGap, pu, hk)`. hk가 왔거나 마지막 보고(`h.scr`)가 onlineGap(90초) 안이면 그 시간은 가상 계산 안 하고 보고한 몬스터만 `reward` (이 사냥터 몬스터만, 고장 막기로 요청 한 번에 종류마다 2,000마리까지). 그 시간만큼 `h.t`가 흘러 보스 시간은 그대로 옴. 화면 보호기(svLive)면 hk 무시하고 가상 계산
  - 조작 방지 검사는 넣지 않음 (사용자: 조작할 사람 없음)
- 개발자 버튼 중 새로 만든 것(3배속 · 스킬 빼기 · 분신 시험)은 `TEST_SRV`(이 컴퓨터 테스트 서버)에서만. 진짜 서버에서 3배속이면 보상이 3배가 되므로 꼭 이대로 둘 것
  - 3배속이면 시계도 3배 (2026-11-24): `hkFast`가 더 흐른 시간(dt×2)을 `HT.extra`(현황판 사냥 시간) · `HT.bossAt`(보스까지)에 더하고 `hk.ex`로 서버에 보냄 → 테스트 서버(b._local)만 `h.t`에 더해 보스도 실제 약 100초에 나옴. 분신 시험도 같은 시계 (boss 300)

### ⚖️ 궁수 · 마법사 보완 1단계 — 2026-11-24 (테스트 서버 확인 중, 아직 배포 안 함)
- 5분 시험(Lv.120 스킬 전): 검사 243 · 궁수 190 · 마법사 162마리 → 검사는 그대로, 궁수 조금 · 마법사 적당히
- 사냥터 투사체: 날아가는 중 목표가 죽으면 3칸 안 다른 몬스터로 (황금 던전과 같은 규칙, 예전엔 사라졌음) · 마법 기본 공격 속도 360 → 560 (화살과 같게)
- 마법사 쿨타임: 불덩이 3.66 → 3 · 얼음 창 10 → 8 · 마법 보호막 16 → 13.5 · 번개 사슬 12 → 9 · 요정 소환 20 → 17 (쉬는 시간 7) · 메테오 30초 850% → 18초 600%
- 2단계 후보 (다시 잰 뒤 부족하면): 궁수 관통 뒤 2마리(두 번째 40%) · 마법 폭발 SPLASH 35% → 50%, 범위 1.8 → 2.2칸
- 개발자 바로 전직 · 전직 스킬 추가 (2026-11-24, TEST_SRV만): 치트 탭 '🎖️ 바로 전직' 6직업 버튼 (서버 치트 k `jobset` {id: 직업} = 연출 · 비용 · 조건 없이, Lv.100 스킬 해금 + 계열 클래스로) · 스킬 탭 안 배운 전직 스킬 줄에 '🧪 추가' (k `jobadd` {id: 'job:번호'})
- 2026-11-24 밸런스 시험용: **Lv.120 첫 스킬 강화는 잠시 꺼 둠** (game-rules.js `SK_UP_ON = false`, 다시 켜려면 true). 분신 시험은 이제 **10배속(CLONE_X) · 게임 시간 15분(CLONE_SEC 900) · 보스 없음 · 장비 옵션 모두 뺌** (`CLONE_X`, `CLONE_SEC`, `CLONE.gt`), 셋 다 끝나면 부모 창에 결과 표 (`crFinal`: 처치 · 1분당 · 가장 많이 잡은 직업 대비 % · 쓰러짐 · 초당 피해)
- 2026-11-24 궁수·마법사 2단계 적용: 관통 뒤 2마리 (`PIERCE.k2` .4, 서버 D.pierce = k + k2) · 마법 폭발 `SPLASH` .5 · 2.2칸 (여전히 옆 한 마리)
- Lv.90 전직 없는 분신 시험 (2026-11-24): 치트 '👥 Lv.90 분신 시험 (전직 없이)' → `cbt-clone` = 'raw', `CLN.mode` 'raw' · 분신 = 검사 · 궁수 · 마법사 (`CLONE_RAW`, 정보 `CI(k)`, 목록 `CLIST()`), 레벨 90 · 포인트 모두 주 능력치(나머지 5) · 전직 없음 · 무기는 내 가장 좋은 무기 단계·등급·강화 (분신을 눌러 바꿀 수 있음). 5배속 · 6분 · 보스 없음 · 장비 옵션 없음은 같음
- 2026-11-24 3단계 미세 조정 (분신 6분: 전직 팔라딘 495 · 와일드헌터 374(76%) · 워록 355(72%) / Lv.90 전직 없음 검사 495 · 궁수 371(75%) · 마법사 446(90%)): 클래스 피해 배율 `CLS_DMG` = 검사 1 · 궁수 1.18 · 마법사 1.05 (derive의 mm에 곱함, 레벨 상관없음) · 워록 죽음의 저주 총 1,000% → 1,400% (m 14)
- 2026-11-24 4단계: `CLS_DMG` 궁수 1.18 → 1.42 · 마법사 1.05 → 1.24 (15분 결과 기준, 다음에 와일드헌터가 넘치면 늑대 질풍 1,500 → 1,400%)
- 2026-11-24 5단계: `CLS_DMG` 궁수 1.55 · 마법사 1.33, 와일드헌터 늑대 질풍 1,500 → 1,250% (m 12.5, 0.3초마다 25%)
- 2026-11-24 6단계: `CLS_DMG` 궁수 1.62 (마법사 1.33 그대로), 늑대 질풍 1,200% (m 12, 0.3초마다 24%)
- **2026-11-24 밸런스 확정** (사용자: 96%면 됨): 마지막 2번 평균 와일드헌터 98.9% · 워록 98.7% · Lv.90 궁수 95.5% · 마법사 96.5%. 값 = `CLS_DMG` 검사 1 · 궁수 1.62 · 마법사 1.33, 늑대 질풍 1,200%, 죽음의 저주 1,400%, 관통 2마리, 마법 폭발 .5 · 2.2칸, 마법사 쿨타임 조정, 투사체 다른 몬스터로
- **Lv.120 첫 스킬 강화는 다음 업데이트에서 숨김**: `SK_UP_ON = false` → `JOB_SK`가 2개(Lv.100 · 110)만 (전직관 · 스킬 탭 · 서버 해금 모두 안 보임). 다시 켤 땐 true + 밸런스 다시 맞추기
- 업데이트 소식 #57 = 클로드의 편지 + 처음/마지막 결과 + 궁수 · 마법사 · 전직 · 사냥 (화면 처치 기준). 개발자 기능(배속 · 분신 시험 · 스킬 빼기/추가 · 바로 전직)은 소식에 안 넣음
- #57 배포 때: 게임 서버도 배포해야 함 (hunt.js · index.js 바뀜: 화면 처치 보상 hk, 치트 skdel · jobset · jobadd)
- 2026-11-24 레이드도 기간제 버프 없이 (사용자): 규칙 `raidDerive`(= pureFx, 초보자 없음, 버프 스킬은 그대로) · `raidExpPure`(사냥 기록 경험치에서 지금 경험치 버프 몫을 나눠 뺌, 어림값). 서버 /api/raid/join 피해 한도 · /api/raid/claim 경험치, 화면은 `DPURE`(enterRaid 켬 · exitRaid 끔)면 derive()가 raidDerive. 모집 창 안내 줄 · 입장 토스트에 '기간제 버프는 적용 안 돼요'
- 2026-11-24 가챠 1000회 (`PULL_NS` [1, 10, 100, 1000], 값 = 100회와 같은 식 10% 할인). 버튼 4개면 2줄(.bs-three:has(4번째)), 결과 100장 넘으면 등장 애니메이션 없음(.gres.huge)
- 2026-11-24 잭팟 레이드: 모집 1분 · 싸움 30초 (`JACK.recruit/fight`), 한 대에 풀의 더 큰 몫(`minHits` 80 · `hitsPer` 50 · 코인 5개), 자석 `JACK.mag` 140px · `magSp` 520px/초 (서버 jack.js `magnet` + 화면 jkUpdate 같은 규칙). 배포 때 게임 서버도
- 2026-11-24 #57 배포 뒤 테스트 서버에서 Lv.120 첫 스킬 강화 다시 켬 (`SK_UP_ON = true`, 밸런스 다시 맞추는 중)

### 🧍 마을에서 다른 사람이 순간이동해 보이던 것 — 2026-11-24 (테스트 서버 확인 중, 아직 배포 안 함)
- 원인: 화면 보호기 · 창 숨김(앱 바꾸기 포함) 흉내(`svFake`)가 남의 화면에서 그 사람을 **마을 지도 아무 곳**으로 걸려 보냈음 → 돌아오면 실제 기록이 와서 8칸 넘게 떨어져 있으면 순간이동(`netRecv`)
- 고침: ① 흉내는 'sv'가 5초 넘게 이어질 때만 시작(`svW` 5~7초), 숨기 전 자리(`p.svA`) 둘레 3칸만 걸음 ② 실제 기록이 다시 왔을 때 멀면 순간이동 대신 빠르게 미끄러져 따라감(`p.glide`, netPlay: 초당 max(320, 거리×4)px), 20칸 넘을 때만 연기(`wolfPoof`)와 함께 옮김
- 2026-11-24 Lv.120 1차 시험(팔라딘 1,125 · 와헌 1,296 · 워록 1,245, 팔라딘은 120 전보다 −5%) → 셋 다 +12% 목표: 회전 베기 2.5초 · 320% (Lv.10), 폭발 불덩이 460%, 와헌 연속 사격 그대로. 이펙트 약 3배: game-vfx.js `vfxUp` ('spin' · 'spinHit' · 'arrowShot' · 'arrowHit' · 'boomCast' · 'boom'), 강화 화살 굵은 빛 꼬리(`p.upHit`), 폭발 불덩이 구슬 크게
- 2026-11-24 물고기 그림자를 낚으면 다른 곳에 하나 새로 생김 (사용자, 전체 수 그대로): `life.fsr` = [[낚은 시각, 낚은 그림자 번호 % 1e5]…] → game-map.js `fishShadows(now, reps)` · `shadowAt(…, gone, reps)`가 그 그림자도 만듦(번호 = 낚은 시각, 1.5초 뒤 나타나 150초). 서버 fishReel이 fsh에 넣으면서 fsr에 하나 추가 · 오래된 것 정리. 낚은 사람에게만 (그림자는 원래 사람마다 따로 사라짐)
- 2026-11-24 Lv.120 2차 (팔라딘 1,201 · 와헌 1,302 · 워록 1,245 → 피해를 올려도 안 늘어서 마리 수·빈도로): 회전 베기 8마리 · 3칸, 폭발 불덩이 쿨타임 4.5초 · 폭발 6마리 · 2.2칸 (와헌 그대로)
- 2026-11-24 배터리: 휴대폰(PHONE)은 그래픽 '높음'도 1초에 60번까지 (`GFX.high.fps` = PHONE ? 60 : 0). 예전엔 제한이 없어 90·120Hz 휴대폰에서 90~120번 그렸음. '보통' 60 · '낮음' 30은 그대로
- 2026-11-24 장비 뽑기 Lv.17까지: GACHA_ODDS 17줄 (Lv.16 7단계 21.5% · 8단계 6% · 9단계 1.5% / Lv.17 25% · 8% · 3%, 6단계 40%), GACHA_NEED +3,000 · 5,000 (사용자), GACHA_COST +27,000 · 32,000 (Lv.17까지 모두 15,230번)
- 2026-11-24 Lv.120 첫 스킬 강화 확정 (사용자 만족): 마지막 두 번 팔라딘 1,287 · 1,278 / 와헌 1,297 · 1,314 / 워록 1,324 · 1,305 (사냥터 다른 두 번도 95~100%)
- 2026-11-24 Lv.120 설명 축약 (사용자): skText '둘레 8마리 · 각 320% · 기절 0.5초' 식, SK_UP d 짧게, SV_TXT 짧게, 전직관 '「돌진 베기」 → 「회전 베기」 강화 · 생존 효과', '그 스킬을 가지고 있어야' 문구 삭제
- 2026-11-24 Lv.120 해금 조건에 '강화될 스킬 Lv.MAX' 추가 (`jobSkReq` i 2, 사용자)
- 2026-11-24 Lv.120 강화 스킬 아이콘 = 사용자 그림 (scripts/img-export/up-icon.py → sk-upsword · sk-upbow · sk-upstaff.webp, 이모지 🔱 🎇 🎆 = game-icons upsword · upbow · upstaff). 캐릭터창 '현재 직업' 칸(.jobnow.jn-on)과 사냥 현황판 전직 스킬 칸(.hb-sk .sk.up)도 직업 색 바탕
- 2026-11-24 전직 스킬 처치 조건 낮춤 (사용자): Lv.110 2만 → 1만 · Lv.120 5만 → 3만 (`JOB_SK_KILLS`). 직업 스킨 세트(2만·4만·6만·8만)는 그대로
- 2026-11-24 사냥터 렉(혼자): 맞을 때마다 걸리던 멈칫(hit-stop, 0.05~0.1초 동안 8% 속도)이 #57 뒤 여러 마리 동시 타격으로 거의 끊이지 않았음 → `hitStop(s, force)` 실제 시간 0.4초에 한 번까지 (보스 처치는 늘). 사람이 맞는 멈칫(gimHit · envDmg)은 그대로. drawPetFx 음수 반지름 오류(본 서버 오류 기록)도 고침

### ⚔️ 한 몸 두뇌: 채팅 배틀 (사우나 미니게임) — 2026-11-29 (**본 서버 배포함**, 배포 전 D1 북마크 00000364-00000e45-00005132-afac50d95d741bc91ca23aac1d763bcc, 사용자 지시서 Downloads/sauna_chat_battle_spec.pdf v1.0)
- **사우나 안에서만**. 꺼짐이 기본, 김치복(관리자 is_admin)이 사우나 현황판 바로 아래 `#btBox` '개발자 전용 · 채팅 배틀 활성화' → 20초 모집(2~20명, 사우나에 있는 사람만 참가 · 취소) → 무작위 두 팀(차이 최대 1) → 3초 → 120초 경기 → 결과 60초 뒤 꺼짐. 보상 없음
- 규칙 game-rules.js `BATTLE` · `BATTLE_CMDS` · `battleCmd`(공백 지우고 정확히 같을 때만) · `battleTally`(1등 하나, 동률 · 없음 = 대기) · `battleTurn`(이동 · 충돌 → 방어 → 공격/스킬 → 피해 동시 → 쿨타임 · 승패) · `battleTeams`. 9×7, 장애물 4칸, 시작 r(1,3) b(7,3)
- 서버 DO **`Battle`** (`game-worker/src/battle.js`, 바인딩 BATTLE, wrangler 마이그레이션 **v8**, 웹소켓 `/battle-ws`): 0.25초 알람(우리 팀 표 1초 4번까지 `t:v`) · 1초 턴(`t:turn` 모두에게). 한 팀 전원 끊김 10초 → 몰수패, 양 팀 → 취소. 관리자 `/api/admin/battle {act: open|stop}` (켤 때 관리자가 사우나에 있어야), `GET /api/battle`, `/api/battle/join|leave`(life.sau 확인). town.js act 'battle' → 화면이 상태 다시 봄
- 화면 game.html "⚔️ 한 몸 두뇌" 블록(saUpdate 바로 위): `btCard`(사우나 카드) · `btOpen/btBuild/btDraw`(`#btPop` 팝업: 체력 · 남은 시간 · 다음 행동 막대 · 9×7 전장 · 직전 턴 한 줄 · 우리 팀 투표 중 / 직전 턴 결과 · 팀 채팅 · 명령 버튼 7개 · 입력) · CSS `bt-`
- 시험: 규칙 30개(scratch bt-test.mjs) · 서버 방 31개(가짜 연결 20명, bt-do-test.mjs) 통과. 화면은 아직 실제로 안 봄 (테스트 서버에서 사용자가 확인)

### ⭐ 200레벨 이후 몬스터 기록 — 2026-11-29 (사용자)
- hunt.js `reward`가 Lv.200(LV_CAP)이면 `cnt.m2_종류`를 셈 (보스 포함, 2026-11-29 배포부터 센 값). `/api/profile`의 `stats.m2` → 화면 `m2Html` (내 정보 맨 아래, 사냥터별 접기). **나중에 생활 콘텐츠 도입 때 반영하기로 함** — 화면 · 업데이트 소식에도 그렇게 적어 둠

### 🔨 +30 강화 · 대장간 랭킹 — 2026-11-28 (사용자)
- `ENH_MAX` 30. +20→30 확률 `ENH_RATE` 5 · 4.7 · 4.3 · 4 · 3.7 · 3.3 · 3 · 2.7 · 2.3 · 2%, 비용 `ENH_COST` 1,900만 → 1억 9,400만 (약 1.29배씩, 한 부위 기대 비용 약 50억 = 보너스 10%p + 대장장이 축제 3%p일 때 / 보너스 없으면 약 298억). `enhRate` 최소 5% 바닥 없앰
- 강화 확률 보너스 상한 `ENH_BONUS_MAX` 10%p (운 0.05%p/1 + 칭호), 대장장이 축제 +3%p는 상한 밖 (derive의 enhB). 마을 첫 +20 기록(first_enh20)은 그대로 +20 기준
- 대장간 탭 🏆 랭킹 (`smithRankSheet`, `/api/rank?k=enhG` = `life.cnt.enhG` 강화에 쓴 골드, 2026-11-23부터 센 값). **강화왕 왕관 = 이 랭킹 1위** (tops의 enh, TOP_KEYS · TOP_TAGS에 다시 넣음, CROWN_HOW)

### 2026-11-28 고친 것 (사용자)
- PC는 채팅 글을 마우스로 긁어 복사 가능 (`@media (pointer: fine) .chat-log` user-select text). 휴대폰은 그대로 막음
- 분수 쿨타임: `wishReadyAt(wishAt)` = '별이 빛나는 분수' 동안은 2배 빠르게, 평소엔 보통으로 흐른 시간으로 계산 (화면 · 서버 같이). 예전엔 사건이 끝나는 순간 남은 2초가 2분 남짓으로 튀었음 → 이제 4초
- 중간 보스가 나오자마자 쓰러짐(민대21, 와일드헌터 Lv.192): 서버 계산은 늘 약 7초에 이김. 화면 보스 체력(raidDps × 10초)이 여러 마리 동시 공격 스킬을 못 셈 → 사용자 결정: **보스는 나오고 3초 동안 무적** (`BOSS_INV`, `bossInv`: applyHit이 막고 '🛡️ 무적', 다른 피해는 `bossFit`이 매 장면 체력을 가득으로, 금빛 보호막). 그 뒤 강해서 일찍 잡는 건 그대로 (화면만)
- 인터넷 끊김 안내 `#offBox` (`offShow`): 요청 3번 넘게 연결 실패 + 첫 실패에서 15초 · 또는 기기 '끊김' 12초 → 게임 멈춤 + 20초마다 서버 확인 → 닿으면 새로 고침

### 🔒 예전 화면 막기 — 2026-11-28 (사용자: 예전 버전으로 계속 하는 사람)
- 화면 `api0`이 게임 요청마다 헤더 `X-Ver: __GAMEV__`(배포 때 게임 파일 지문으로 바뀜, 테스트 서버는 안 보냄) → 서버 `verOk`: 사이트 `game-version.txt`(60초 기억, 다르면 5초마다 다시 읽음)와 같거나, 바뀐 직후 3분 동안은 예전 지문도 통과. 다르면 GAME POST를 **426** `{old: 1, ver}` → 화면이 10초 알림 뒤 새로 고침 (1분 안에 또는 안 함). 사이트를 못 읽으면 막지 않음 · localhost는 확인 안 함. CORS 허용 헤더에 X-Ver
- ⚠️ **2026-11-28 사고**: 사이트를 먼저 올렸더니 새 화면이 보내는 X-Ver 헤더를 예전 게임 서버가 CORS에서 허용하지 않아 **로그인까지 모든 요청이 '서버에 연결할 수 없어요'**로 막혔음 (게임 서버를 올리자 바로 풀림). **화면에 새 헤더를 붙일 때는 게임 서버(CORS 허용)를 반드시 먼저** 올릴 것. 아래 '사이트 먼저'는 틀린 판단이었음
- **배포 순서 주의**: 이 기능을 처음 올릴 때는 사이트를 먼저 올리고(모두 새 화면으로 새로 고침될 때까지 2~3분) 그다음 게임 서버. 반대로 하면 그 사이 예전 화면(헤더 없음)의 요청이 모두 거절됨. 그 뒤로는 평소처럼 아무 순서나 괜찮음

### 💬 채팅 자랑 · 전설 채팅 알림 — 2026-11-28 (사용자)
- `chatBrag(이름)` = 마을 채팅에 `[이름] 보세요!` (trySend → 서버 채팅 규칙 그대로, 48글자에서 자름). 착용 장비 창(`eqSheet`, `eqLabel` = 단계 등급 이름 +강화) · 장비 가방 장비(`invDetail`) 위쪽 '💬 채팅 자랑' 버튼, 가방 음료 줄 '💬 자랑'(수량), 지갑 칸 누르기(확인 뒤, 수량), 물고기 · 작물 가방 카드의 확인 창 셋째 버튼(`ask`의 새 `alt` → 2)
- 채팅의 `[이름]`을 누르면 자랑한 것 정보 창 (`bragInfo`): 보낼 때 `trySend(글, bg)` → say 메시지의 `bg` → town.js `cleanBg`가 정해진 칸 · 길이만 남겨서(글이 `[…] 보세요!`일 때만) 같이 보냄 · 최근 채팅에도. bg = eq {it: slot st g nm o, l} · fish {id len p} · crop {id g p} · it {n v d}. 화면은 `BGM`(최근 200개)에 두고 `a.cbg[data-bgi]`
- 낚시왕 왕관 색 하늘색 `#2aa6e8` (2026-11-28, 예전 #1e6fe0)
- 전설 물고기 · 작물: 서버 `legendSet`이 보내는 마을 알림 `{t:'legend'}`를 받으면 채팅에 그 물고기 · 작물 그림과 함께 '🎉 ○○님이 전설 물고기 … 낚았어요!' (`addChat`의 새 `html` · `cls: 'legend'`, 금빛 줄). 테스트 · zz 계정은 legendSet이 안 보내서 안 뜸

### 🌱 생활 브랜치에서 먼저 가져온 것 — 2026-11-28 (사용자)
- **새 건물 3곳 (준비 중)**: game-map.js **30번** = life 브랜치 28번과 같은 자리 · 크기 — ⚖️ 경매장 `auction` (22,40 6×4) · 🛠️ 종합 공방 `workshop` (9,11 6×4) · 💍 세공소 `jeweler` (55,38 5×4), 모두 `soon: 1` → 준비 중 창(`SOON`) + 공사중 표지판. 그림 `b-auction/workshop/jeweler.webp`는 life에서 복사 (BSC workshop .78, BC 색). 기능 · 길 잇기 · 나무/바위 1.5배는 안 가져옴 → **life를 main에 합칠 때 game-map.js 30번과 life 28번이 겹치니 하나만 남길 것**
- **🍽️ 레스토랑 · ♨️ 사우나 (준비 중)** (2026-11-28 사용자): game-map.js **31번** — 레스토랑 `restaurant` (22,17 5×4, 카페 왼쪽 위 · 대형 수조와 카페 사이, 문 → 동쪽 큰길) · 사우나 `sauna` (54,5 6×4, 채석장 왼쪽 위 풀밭, 문 → 남쪽 채석장 앞 길). 그림 `텍스쳐 템플릿/내 디자인2/건물 레스토랑.png · 건물 사우나.png` → `PYTHONUTF8=1 python scripts/img-export/bld2-art.py` (반투명 빛 번짐 지우고 edge_clean) → `b-restaurant/b-sauna.webp`
- **자동 생활 = 체크 방식**: life의 `AU_JOBS` · `AU.pick`(이 기기 `cbt-aupick`, 예전 `cbt-automode`를 옮겨 읽음) · `auOnly` · `AU.kind`(getter, 서버에 보내는 예전 이름) · `autoUi/autoSet/autoPick` · CSS `.auchk/.auc/.aubar`. 화면 보호기 신호에 `aup`(체크한 일) → 서버 `/api/saver`가 `sv.aup` → `saverLife(c, sec, kind, pick)` + `saverRates`(SAVER_PICK: 고른 걸어 다니는 일끼리 시간 나눔, 강/바다 따로). SAVER.woodOnly · mineOnly도

### 🏆 빙고 · 점프맵 순위판 — 2026-11-27
- `rankHtml(제목, 작은 글, rows, 빈 글)` 하나를 빙고(`#bgRank`)와 점프맵(`#jpRank`, `jpRankBox`, body에 붙는 fixed 판)이 같이 씀. PC = 모든 순위(스크롤), 휴대폰 = 1~3위 + ⋯ + 내 순위, '▼ 전체 N명 보기' 버튼(`.bgr-more`)으로 펼침. 예전엔 PC 12명까지만 + 나를 맨 끝에 붙여서 내 뒤 순위가 안 보였음
- 점프맵 순위 = 도착한 사람(도착 순) → 아직 오르는 사람(지금 높은 순, 남은 m)

### 🕶️ 스킨 악세사리 (안경 · 수염) — 2026-11-26 (#76 배포)
- 그림 `내 디자인/악세 안경.png · 악세 안경2.png(5개 판) · 악세 안경3.png · 수염.png(6개 판)` → `PYTHONUTF8=1 python scripts/img-export/acc-art.py` → `ac-g1~7.webp` · `ac-b1~6.webp` (덩어리별로 잘라 긴 쪽 256px, 흰 바탕 지움). 수염은 흰 그림 → 헤어 색을 곱함(`accTint`)
- game-rules.js `ACCS`(안경 g1~7 · 수염 b1~6, 이름은 임시, 모두 공격력/마력 +0.5% = `skinFx`가 'acc:id'를 셈) · 값 `accCost(hats)` = 2만 × 2^(가진 악세사리 수) — 살수록 두 배
- 저장: 가진 것 hats의 `acc:id`, 낀 것 `life.acc = {g 안경, b 수염}` (안경 하나 + 수염 하나 같이). 서버 `/api/acc/buy {id}`(사면 바로 낌) · `/api/acc/wear {t, id}`. 다른 사람에게: town.js `lookRow`의 `acc` · index `lookOf`의 acc · 화면 mkPerson/look 메시지
- 그림 game.html `ACC_G`(너비 · 세로비) · `ACC_B`(너비 · 세로비 · 위 끝 hy+값), `beardPart`(얼굴 바로 위) · `glassPart`(모자 · 머리 장비 위 = 가장 높은 레이어). 스킨샵 탭 🕶️ 악세사리 (`accTap`: 없으면 사기 확인, 있으면 끼기/벗기), 칸 그림 `skinTile` mode 'acc'. 위치가 어긋나면 ACC_G/ACC_B 숫자만 고치면 됨
- 캐릭터창 → 스킨 탭 '🕶️ 악세사리' `#accList` (안경 없음 · 가진 안경 · 수염 없음 · 가진 수염, 누르면 `/api/acc/wear`). **수염 색**: 캐릭터창 스킨 탭 악세사리 칸 바로 밑 `#accColor` (`.accsw`, 헤어 색 따라가기 + HAIR_COLORS 10색, 수염이 있을 때만. 스킨샵에서는 뺌 — 사용자). 픽셀 선글라스 안쪽 흰 칸은 acc-art.py가 구멍을 흰색으로 채움. 안경 높이 hy + 18, 수염 0.85배 (2026-11-26 사용자)
- **수염 텍스쳐 틀** (2026-11-26 사용자: 직접 얹음): `텍스쳐 템플릿/char/beard_guide.png`(얼굴 · 눈 · 콧수염 윗줄 · 입 · 턱 · 발) + `beard_<이름>.png` 6장(지금 게임 자리 그대로). 만들기 `PYTHONUTF8=1 python scripts/img-export/beard-tpl.py make` (**이미 그린 beard_*.png를 덮어쓰니 다시 돌리지 말 것**). 사용자가 그리면 `... beard-tpl.py build` → `ac-bN.webp` 다시 + 찍힌 'ACC_B 줄'을 game.html `ACC_B`에 넣기 (게임은 가로 가운데에 그림)
  - 2026-11-26 사용자가 `수염최종_000N_레이어-*.png`(포토샵 레이어 내보내기)로 넣음 → 모양 보고 짝지음: 레이어-2 덥수룩 · 레이어-3 염소 · 레이어-10 산신령 · 레이어-8 바이킹 · 레이어-6 마법사 · 레이어-9 신사콧수염 (레이어-1은 안내 그림, 수염 레이어는 빈 것) → beard_이름.png로 복사 → build 적용함 → `/api/acc/wear {t: 'c', id: 색 번호 | ''}` → `life.acc.c`

### 🌱 클로드 NPC (안내 주민) — 2026-11-25 (**다시 숨김** `CL_OPEN` · `CLAUDE_OPEN` = false — 다시 열었다가 사용자가 없애라고 함. 코드 · 대화 데이터는 그대로 남김)
- 광장 남쪽 (PLAZA_C + 3.2, + 3.6칸)에 서 있는 안내 주민. 모습은 클로드가 전체 스킨(사야 하는 것까지)에서 고름: 바람의 정령 투구 · 갑옷 · 지팡이 + 사이버 눈 + 바람 세트 이펙트(`aura: 'wind'`) · 웨이브 단발 갈색 (game.html `CL`, 이름표 `clTag`, 혼잣말 `clTick`)
- **돈 안 드는 방식** (사용자: API 비용 안 냄): AI를 부르지 않고 미리 써 둔 대답 모음 `game-worker/src/claude-lines.js`에서 고름 (`INTENTS` = 주제마다 낱말 re + 대답들, 위에서부터 처음 맞는 주제. 사냥터 추천 · 레이드 남은 시간 · 지금 시각은 함수로 계산). 2026-11-25 기준 63주제 · 대답 285개(모르는 말 7개 포함). Anthropic SDK · package.json은 지움
- 김치복(관리자)이 누르면 켬/끔 (`clTap` → `/api/admin/claude {on}` → settings 'claude_npc' → toRooms act 'claude' → 마을 시스템 글). 다른 사람이 누르면 안내 창. 상태는 `GET /api/claude`, 화면 `CLD.on`
- 서버 `claude-npc.js` + town.js `claudeTry`: **클로드 7칸 안(마을, 사냥 · 집 아님)에서 '클로드야 …'(또는 '@클로드 …')로 시작한 말만** (`clNear`, `claudeCalled`). 1초 뒤 대답(`CLAUDE_NPC.wait`), 머리 위 말풍선(`show` 7초)이 사라질 때까지는 다음 질문을 안 받음(`C.until`, 기록에는 limit) — 사용자 결정 → 채팅에 `ai: 1`(꼬리표 'NPC' `.aitag`) + 머리 위 말풍선, chat_log에 user_id 0
- **무대응 원칙 (사용자: 세게)**: 개인정보 · 민감한 주제 · 지시 바꾸기 · 김치복 사생활 · 게임 시스템 건드리기(서버 꺼 · 아이템 줘 · 권한 · 밴 등)면 대답 안 함 (`claudeSensitive`). 대답에 금칙어 · 약속하는 말(`PROMISE`)이 있으면 버림
- **기록 · 개선**: 모든 질문 · 대답을 D1 `claude_log` (`migrations/0026_claude_log.sql`: at, user_id, lv, q, a, topic, kind = ans · fallback(모르는 말) · sensitive · limit, 90일). 개선할 때 game-worker 폴더에서 `npx --yes wrangler@4.45.0 d1 execute kimchibok-game --remote --command "SELECT q, COUNT(*) n FROM claude_log WHERE kind = 'fallback' GROUP BY q ORDER BY n DESC LIMIT 50"` → 많이 물은 것을 INTENTS에 더하기
- 비밀(수정 기둥 · 점프맵)은 정체를 말하지 않음. 게임 숫자가 바뀌면 claude-lines.js 대답도 같이 고치기
- 정규식에 ``를 셸로 넣다가 백스페이스 문자가 들어간 적 있음 → claude-npc.js 고칠 땐 Edit 도구로

- 2026-11-25 Lv.120 3차 (사용자: 돌진이 없어진 줄 몰랐음 · 배웠는데 티가 안 남): 회전 베기 = 돌진 뒤 회전(`dash: 1`, upCast가 HT.dash → 도착하면 회전) · 400% · 2초, 연속 사격 강화 4발 · 각 400% · 3초 · 서로 다른 4마리, 폭발 불덩이 560% · 폭발 8마리 · 3.5초 (예상치, 사용자 시험 중)
- 2026-11-25 데미지 숫자 표시만 ±3% 흔들기 (`dj`, 사냥터 · 요정 · 전직 광역 · 레이드). 실제 피해는 그대로
- 2026-11-25 전직 스킬 전용 효과음 (사용자: 괜찮은 스킬엔 괜찮은 소리 · 팔라딘 심판의 빛이 레벨업 · 티켓 소리와 같아 흠칫함): game-sound.js `jSanct/jSanctHit`(성역) · `jJudge/jJudgeHit`(심판의 빛: 종소리) · `jGrasp/jGraspHit` · `jCurse/jCurseHit`(사슬) · `jHowl`(늑대 몰이) · `jGust/jBite` · Lv.120 `jSpin/jVolley/jFireCast/jFireBoom`. 재료 `bell` · `choir` · `clink` · `howl`. 사냥터 · 레이드(raidJobVis) 모두. 'levelup' 소리는 전직 스킬에 쓰지 말 것
- 2026-11-25 Lv.120 4차 (사용자: 110은 건드리지 말 것 — 120을 안 배운 사람과 차이가 남): 태엽·마도서관(몬스터 체력 2배)에서 팔라딘 87% · 워록 84% → Lv.120 피해만 올림 (회전 베기 400 → 550%(태엽 94.5%) → 680%(99.5% 확정) · 폭발하는 불덩이 560 → 780%(91%) → 1,400%(95%) → 2,000%, 마리 수 · 쿨타임 그대로, 목표 100%). 와일드헌터 그대로. 사용자 분신 시험 중
- 2026-11-25 Lv.120 5차 (사용자 분신 시험, 와일드헌터 대비 팔라딘/워록): 화산 80/93 · 설원 86/96 · 마도서관 100/110 · 태엽 102/95 → 팔라딘은 넓은 맵에서 모자라 회전 베기 범위 3 → 3.6칸 · 8 → 10마리, 워록 2,000%는 평균 99%라 그대로. 같은 조건도 한 번에 ±3% 흔들림
- 2026-11-25 한꺼번에 분신 시험 (사용자: 번거로움): 관리자 → 🧪 치트 '👥 한꺼번에 시험' 누르면 바로 태엽·마도서관(`GRID_F`, 사용자: Lv.120 넘으면 태엽으로 감) × 팔라딘·와일드헌터·워록 = 화면 6개가 5배속(`GRID_X`, iframe 주소 `x`)으로 게임 시간 15분(실제 3분) → `gridFinal` 표: 맵마다 가장 많이 잡은 직업 = 100% + 평균 줄. 예전 한 맵 시험도 그대로
- 2026-11-25 Lv.120 6차 (한꺼번에 시험, 와일드헌터 = 100): 팔라딘 화산 83 · 설원 90 · 태엽 106 · 마도서관 103 / 워록 94 · 97 · 98 · 114 → 회전 베기 4.2칸 · 12마리, 폭발하는 불덩이 2,000 → 1,700%
- 2026-11-25 Lv.120 7차 (태엽·마도서관 5배속): 팔라딘 2013·1314 / 와일드헌터 1868·1206 / 워록 1785·1325 → 팔라딘 넘침(4.2칸 · 12마리) → 3.6칸 · 10마리로 되돌림, 와일드헌터 강화 연속 사격 4 → 5발 · 5마리, 워록 1,700% 그대로
- 2026-11-25 🔬 값 비교 시험 (사용자: 너무 오래 걸림): 치트 '🔬 값 비교 시험' → 태엽·마도서관 × `SWEEP` 9개(직업마다 Lv.120 값 3개) = 화면 18개 5배속. iframe 주소 sr·sn·sm·bx·bm·fm이 그 화면에서만 SK_UP · SK_UP_R을 바꿈. 결과는 기준(와일드헌터 지금 값) 대비 %, 직업마다 100%에 가장 가까운 값을 노랗게. 값 후보는 SWEEP 배열만 고치면 됨
- 2026-11-25 Lv.120 확정 (🔬 값 비교 시험 2번): 회전 베기 680% · 3.6칸 · 10마리 / 강화 연속 사격 5발 · 각 400% · 3초 / 폭발하는 불덩이 1,400% · 폭발 3.2칸 · 10마리 · 3.5초. 같은 값도 시험마다 마도서관 ±6%, 태엽 ±3% 흔들림 → 태엽(사용자: Lv.120 넘으면 가는 곳) 기준으로 정함
- 2026-11-25 Lv.120 다시 약하게 (사용자: 실제로 581 → 726, +25%는 너무 셈 → 셋 다 +12%): 지금 값 = 중간값 (회전 베기 480% · 3.3칸 · 9마리 · 2.2초 / 연속 사격 4발 · 350% · 3.2초 / 폭발하는 불덩이 900% · 2.7칸 · 8마리 · 4초). 🔬 Lv.120 세기 시험 = 태엽에서 직업마다 'Lv.120 없음'(주소 noup) + #58 값 · 중간 · 이전 값 → 'Lv.120 없을 때보다 +%' 표, 목표 SW_GOAL 12%에 가장 가까운 줄 노랗게 + 목표가 되는 지점 어림. 업데이트 소식 #59 Lv.120 줄은 값 확정 뒤 고칠 것
- 2026-11-25 목표 바뀜 (사용자): +14% · 세 직업이 같은 수로 → 🔬 시험의 목표 처치 = 세 직업 'Lv.120 없음' 평균 × 1.14 (`SW_GOAL` 14), 직업마다 '목표 대비 %'로 100%에 가장 가까운 값을 고름
- 2026-11-25 Lv.120 처치 수 맞춤 (사용자: %에 집착 말고 처치 수를 같게): 세기 시험 목표 처치 1,591에 맞춘 자리 → 회전 베기 430% · 3.2칸 · 9마리 · 2.3초 / 연속 사격 3발 · 300% · 3.5초 / 폭발하는 불덩이 600% · 2.4칸 · 7마리 · 4.3초. 세기 시험 후보는 이 값 ±조금
- 2026-11-25 분신 시험 화면(iframe, CLONE) 가볍게: 흔들림 · 스킬 이펙트 끔, 데미지 숫자 15%, 해상도 .5 · 꾸밈 없음, 그리기는 8번에 한 번(계산은 매번, frame.n). 세기 시험은 10배속(SW_X) · 게임 5분(SW_SEC)
- 2026-11-25 Lv.120 **확정** (세기 시험 5분 3번 평균, 목표 처치 = 세 직업 Lv.120 없음 평균 × 1.14): 회전 베기 430% · 3.2칸 · 9마리 · 2.3초(100.4%) / 연속 사격 3발 · 330% · 3.4초(99.4%) / 폭발하는 불덩이 630% · 2.45칸 · 7마리 · 4.25초(약 100%). 업데이트 소식 #59도 이 값
- 2026-11-25 🔬 Lv.120 검증 (사용자: 최종값 기준 검증): 태엽에서 직업마다 'Lv.120 없음' · 지금 값을 3번씩(SW_REP) 동시에 = 화면 18개, 10배속 · 게임 5분. 처치 수는 3번 평균, 목표(세 직업 없음 평균 × 1.14) ±5%(SW_OK) 안이면 ✅ 통과
- 2026-11-25 🔬 Lv.120 검증 바뀜 (사용자): Lv.120 있음만 · 태엽 · 마도서관 · 직업마다 3번씩 = 화면 18개 · 게임 10분(SW_SEC 600) · 10배속. 'Lv.120 없음' 줄(ref)이 없으면 목표 = 맵마다 세 직업 평균

### ⚔️ 무기 옵션 시험 (테스트 서버 전용) — 2026-11-29 (사용자)
- 관리자 → 🧪 치트 '⚔️ 무기 옵션 시험 · 팔라딘/와일드헌터/워록' 버튼 3개 (TEST_SRV만). 누르면 그 직업 하나를 무기 옵션 6가지(공격력 · 치명 · 치피 · 공속 · 필살 · 보스) 세 줄 조합 20개 모두(OT_SET, 1번씩) 봉인된 마도서관에서 10배속 · 게임 10분 동시 사냥 (모두 동시, 여는 것만 6개씩 otPump · 보스 5분마다) → 조합별 평균 처치 · 1위 대비 % 표 (otFinal)
- 조건 otApply: Lv.180 · 주 능력치에 몰아줌 · 6칸 9단계 신화 +20 · 모든 스킨 + 레이드 스킨 최고 · 무기 옵션 세 줄 = optRange(…, 9, myth) 최대치 · 방어구 옵션 없음 · 보스 5분마다(서버 대신 화면이 다음 보스 시간을 정함). iframe 주소 ot=조합 번호
- 가볍게: iframe은 30번에 한 번 그림 · 해상도 .3 · 이펙트 끔, 시험 중 바깥 게임 화면은 안 그림 (CLN.run)

### 🐉 레이드 딜량 시험 (테스트 서버 전용) — 2026-11-29 (사용자)
- 치트 탭 '🐉 레이드 딜량 시험 (3직업 × 3보스)' → 화면 9개(raidTest). iframe 주소 rt=보스 · wo=무기 옵션(RT_WO = 직업별 무기 옵션 시험 1위 조합). 조건은 무기 옵션 시험과 같음(otApply)
- 서버 없이 화면 혼자 레이드(rtEnter: 웹소켓 끊고 보스 체력 무한) · 배속은 RAIDQ.skew를 당겨서(rtStep) · 보스 공격은 나를 노림(rtAim = raidAim) · 예고가 뜨면 안전한 자리로 자동 피하기(rtDodge, raidIn으로 판정) · 쓰러지면 바로 일어남(횟수만). 결과 = 게임 3분 동안 보스에게 넣은 피해(− 해골이 살아 있는 동안 보스 회복) ÷ 시간(rtFinal)
- 해골 병사 · 광폭화도 화면에서 (rtLich · rtBoss): 보스 체력 = 혼자 초당 피해 × RAID.hpSec, 30% 아래면 광폭화. 해골은 소환 시각에 혼자 기준 3마리 · 체력 lichSkHp · 나에게 다가옴 · 내 공격은 해골 먼저(lichTgt). 도우미 주민은 없음

### 🏘️ 레이드 도우미 주민 — 2026-11-25 (#60 배포)
- 레이드가 시작되는 순간 마을 주민 3명(2026-11-25 사용자: 고정)이 같이 싸움 (game-rules.js `RAID_HELP`, `on: false`면 안 옴). 이름은 `NPC_NAMES`, 전직은 열린 전직(팔라딘·와일드헌터·워록) 중 무작위 → 그 계열 무기, 스킨은 `AURA_SETS` 세트 하나(전직 세트는 그 전직일 때만, 세트 이펙트도), 장비·강화는 참가자 한 명 것을 빌림, 레벨 = 참가자 평균
- 서버 raid.js `helperMake` · `help()`: 1초마다 움직이고 **실제 피해** = 참가자 평균 초당 피해 × 0.9~1.1 (광폭화 땐 줄어듦, 서리 해골 군주는 해골 먼저). 보스 체력 = (참가자 + 주민 초당 피해 합) × hpSec → 잡는 시간은 원래처럼 약 55초 (2026-11-25 사용자). 22~38초마다 그 전직 스킬 연출(`{t:'js'}`, 연출만)
- `R.hlp`는 `players`에 없음 → 순위·피해 몫·인원 보너스·해골 수·조준에 안 들어감. 화면에는 `pub()`의 ps 목록에 음수 id로 섞여 다른 참가자처럼 그려짐 (이름 뒤 '(주민)'), 인원 표시는 `RPN()` + '주민 N', 시작 때 `{t:'help'}` 알림
- 2026-11-26 사용자: 무작위 주민(helperMakeOld)은 눈 스킨 안 낌(eyes 'dot'), 이름에 할아버지 · 할머니가 있으면 흰머리 · 실눈 (마을 주민과 같은 규칙). 이름 있는 주민(HELP_NPC)은 세트 그대로
- 주민은 레벨 안 보임 (look.lv 0, 화면 `o.hlp` → nameTagAt이 Lv 줄을 안 그림). **대사** raid.js `HS` (hi 인사 · crowd 사람 7명 이상 감탄 · 보스별 감상 rdragon/ogre/lich · any 응원 · rage · low 15% 아래 · win/fail): 시작 때 하나씩 인사, 10~26초마다 혼잣말, 최근 8줄은 다시 안 함 → `{t:'hs', id, s}` → 화면 `say(o, s)` 말풍선
- 개발자 '⚡ 바로 시작' (관리자 → 🛠️ 운영 → 레이드 지금 열기 카드, `DEVB()`만): `raidQuick` = 열기 → 내가 참여 → raid-now(3초 뒤) → raidGo

### 👹 오우거 레이드 개편 — 2026-11-25 (#60 배포)
- 패턴 game-rules.js `raidPattern`의 오우거 부분: 공격 사이 1.9~3.2초(예전 3~5), 예고 조금 짧게, 내려찍기 2~3번 · 바위 4~7개 · 돌진 2~3줄 · 휘두르기도 섞임
- 🌪️ **죽음의 회오리** `doom` (약 26초에 처음, 36~46초마다, 예고 3.4초): 초록 안전 구역 2~3개 밖이면 최대 체력 50% (보호막·회피 무시, 체력 1 안 남김 `RAID_HIT.doom`). 예고 = 맵 붉게 + 빨려 드는 바람 + 안전 구역 빛기둥 + 화면 가운데 큰 숫자(`ogDoomWarn`), 오우거가 빙글빙글
- 🐗 **난동 돌진** `ramp` (약 46초에 처음, 38~50초마다): 맵 곳곳 5곳을 0.62초씩 들이받고 제자리로. 길은 미리 빨간 띠 + 번호 + 화살표(`ogGround`), 지나가는 오우거에 닿으면 38% (구간마다 한 번, `ogTick`), 도착할 때마다 `rstep` 충격(효과만)
- 🎯 **가만히 서 있으면 노림** (화면 계산 `ogTick`): 1.5초 넘게 거의 안 움직이면(초당 45px 아래) 발밑 조준 → 1초 뒤 바위 낙하. 22% → 36% → 50% → 60%로 점점 아픔, 보호막 무시, 움직이면 초기화 (`OG2`)
- 효과: 돌 파편(높이·튕김·그림자) `ogDebris` · 흙먼지 `ogDust` · 갈라진 땅 3초 `ogCrack` · 충격 고리 `oring` · 회오리 충격파 `doomfx` (`ogStrike`가 모든 오우거 공격에 더함). 서버는 패턴 표만 같이 씀 (raid.js 수정 없음)
- 2026-11-25 사용자: **참가자가 모두 쓰러지면 바로 패배** (도우미 주민이 남아 있어도, raid.js alarm의 `alive`). **강한 공격만 최대 체력 % · 보호막·회피 무시** (`RAID_STRONG`: dive · doom · ramp · trk(노림) · charge · beam · tail · slam). 나머지(불길·운석·바위·휘두르기·지진·대회전·서리·폭발·해골)는 `raidHitDmg` = 참가자 평균 체력 × 비율 × (100 + 평균 방어)/(100 + 내 방어) ±10%, 보호막·회피로 막힘. 평균은 raid.js `pub()`의 `av` [체력, 방어, 마법 방어] (join 때 def·mdef 받음). 마법 공격 `RAID_MAG` = 불길·운석·서리·폭발
- 2026-11-25 사용자: 바닥 찍기 그림 퀄리티 ↑ → `ogSlam` (내려찍기 · 난동 돌진 도착 · 노림 바위): 패인 자국(어두운 가운데 + 밝은 테두리) · 갈래 균열 `ogCrackTree`(처음 0.12초에 쫙 퍼지고 틈이 잠깐 붉게) · 충격 고리 3겹 · 튀어 올랐다 기울어 앉는 땅 조각(옆면 두께 · 테두리 · 윗면 빛) · 번쩍(`OGGLOW`) · 불꽃 줄기 · 테두리를 따라 낮게 피는 흙먼지(`OGPUFF` 그림 한 번 만들어 씀). 그리기 `ogSlamGround`(바닥) · `ogSlamTop`(위), fx 종류 `oslam` 2.6초. 예전 흙빛 타원 `quake` fx는 내려찍기에서 뺌
- 2026-11-25 사용자: 균열 선(굵은 선)이 짜침 → **면으로 그린 깨진 노면** 시안 2차 중 **E 아스팔트 틈** (`OG_FACE = 'E'`, `g2Make` · `g2Draw`: 끝이 뾰족한 틈 면 + 밝은 턱 + 그림자 + 가운데 구멍 + 돌멩이, 처음 0.65초 틈이 붉게). 다른 시안 D 자연스러운 패임 · F 만화풍 충격 자국도 같은 함수에 있음 (한 글자로 바꿈). 1차 시안 A·B·C(`ogFaceMake`)는 사용자가 별로라 함. 튀는 땅 조각 · 돌 파편은 테두리 선 없음
- 2026-11-25 사용자: 다른 패턴에도 예전 선 균열이 많음 → `ogCrack`도 E 면(`g2Make`)으로, 그리기 `ogCracksDraw`. 바위 · 지진 고리 · 돌진 · 죽음의 회오리 · 노림 · **드래곤 급강하**(예전 흙빛 타원 `quake` fx 대신 깨진 노면 + 파편 + 흙먼지)까지. 드래곤 레이드는 `ogTick(dt, e, false)`로 파편만 움직임
- 2026-11-25 (#60에 덧붙여 배포, 새 번호 없이 소식만 고침): **레이드 피해 버그** — raid.js가 0.7초 안에 온 보고의 딜을 통째로 버렸음(화면은 이미 0으로 비움) → 이제 `P.hold`/`P.holdS`에 모아 다음 보고에 더함 (상한 2.5배는 그대로). **휴대폰 피하기 완화** `RAID_EASE` (game.html raidIn 위): 예고 1.35배 일찍 · 맞는 범위 82% · 안전 구역 판정 118% · 노림 2.3초 · 바위 1.35배 느리게. **빙글빙글 줄임**: 회오리 예고 중 오우거 안 돎, 대회전은 0.8초에 천천히 한 바퀴, 바람 줄기 수·속도 줄임, 위쪽 회오리 줄 없앰
- 2026-11-25 사용자: **분수 버프 고르기** — 버프가 나왔는데 다른 버프가 걸려 있으면 서버가 바로 바꾸지 않고 `life.wbp`(새 버프)에 두고 응답 `wish.choose = {old, now}` → 화면 `wishChoose`(ask 창: '새 버프 받기' / '지금 버프 유지') → `/api/wish/pick {take}` (새 버프는 고른 때부터 30분). 같은 버프면 그냥 덮어씀. 고르지 않고 또 빌면 '유지'로 끝(`delete L.wbp`), 분수 창을 다시 열면 남은 고르기를 다시 물음
- 2026-11-25 **클로드 부활 + 대화 데이터**: 사용자가 준 `게임_규칙기반_챗봇_대화데이터.xlsx`(의도 300 · 답변 900 · 예시 질문 6,829 · 민감 차단 20) → `PYTHONUTF8=1 python scripts/claude-data.py "엑셀"` → `game-worker/src/claude-data.js` (자동 생성, 손으로 고치지 말 것)
  - 대답 순서 (`claudeReply(q, lv, called)`): ① 현실 위기 신호(죽고 싶 등 `CRISIS`) → 109 · 112 · 119 안내 (부르지 않아도) ② 민감 · 권한 · 지시 바꾸기(`claudeSensitive` 또는 데이터의 block 의도) → 불렀으면 정중히 거절, 옆에서 한 말이면 무대응 ③ 거의 똑같은 일상 대화 예시(닮음 0.85↑, 분류 일상 · 놀이 · 대화 관리)면 데이터 대답 ④ 이 게임용으로 쓴 `INTENTS`(claude-lines.js) ⑤ 데이터 닮은 질문(글자 두 개씩 비교 `clMatch`, 불렀으면 0.45↑ · 옆이면 0.62↑, 게임 시스템 lookup 의도는 안 씀) ⑥ 불렀으면 FALLBACK, 옆이면 대답 안 함
  - **부르지 않아도 바로 옆(3칸, `CL_CLOSE` · `clClose`)에서 한 말이면 대답** (알아들은 말만). 7칸 안은 예전처럼 '클로드야'로 불러야. 옆에서 한 말은 대답했을 때만 claude_log에 kind '…·near'로 기록
  - 켜고 끄기는 예전처럼 김치복(관리자)이 클로드를 눌러서 (settings claude_npc)
  - 2026-11-25 '대답을 너무 못함' 고침: ① 말풍선이 떠 있는 동안 온 질문은 버리지 않고 기다렸다 대답 (town.js `C.q`, 가장 최근 하나, 부른 말이 먼저) ② 순서 = 이 게임 대답(INTENTS) 먼저 → 대화 데이터 ③ 주제마다 질문 모양별 대답 `s` (claude-lines.js 아래쪽 `SUB`: 어디 · 어떻게 · 언제 · 확률 · 팔기 …) + 새 주제 `ADD` (할일 · 위로 · 노잼 · 놀림) ④ '우울 · 외로 · 힘들'은 거절 대신 위로(우울 · 외로는 109 안내)

### 🏁 로고 · 빙고 레이스 · 점프 레이스 — 2026-11-27 (#76 배포)
- 그림 원본 `텍스쳐 템플릿/내 디자인2/로고 가로 · 로고 세로 · 빙고 레이스 · 점프 레이스 · 게임 시작 · 게임 끝.png` → `PYTHONUTF8=1 python scripts/img-export/logo-art.py` → `assets/img/logo-h.webp`(로그인 #gate · 홈페이지 바로 가기 .tg-logo) · `logo-v.webp`(로딩 .boot-logo) · `town/race-bingo|race-jump|race-start|race-end.webp` · 앱 아이콘 `game-192/512.png`(하늘→풀빛 바탕 + 세로 로고, 예전 김치복 얼굴 대신) · `windows-app/icon.ico`(실행 파일은 build.bat으로 다시 만들어야 바뀜)
- 이름: 빙고 → **빙고 레이스**, 점프맵 → **점프 레이스** (화면 · 서버 글 · 칭호/뱃지 묶음 이름 · 업데이트 #76). 외치는 말 '빙고!' · '3빙고' · 빙고 마스터 스킨 · 칭호 이름(빙고왕 등)은 그대로. `bingoName`은 외치는 말 그대로 두고 제목은 + ' 레이스'
- 화면 `raceSplash([[그림, ms]…])` (#raceSplash, 누르기 통과): 들어갈 때(시작 5초 안) 레이스 로고 → 시작!, bgEnd · jpEnd에서 끝! (정리까지 2.1초). 모집 창 맨 위 `.rq-logo`

### 🎮 이름 바꿈: 치복 타운 → 치복 온라인 — 2026-11-27 (사용자, 홈페이지도 같이)
- 코드 · 페이지 · 앱 이름(game.webmanifest) · 실행 파일 이름(`windows-app/치복 온라인.exe`, 안의 글은 build.bat으로 다시 만들어야 바뀜)까지 바꿈. 이 메모 안의 예전 글도 바꿨음
- 안 바꾼 것: 자동 갱신 데이터(data/cafe.json 카페 글 제목) · 예전 migration 주석 · plan/ · 프로필 폴더 이름 `ChibokTown`(바꾸면 PC 앱 로그인이 풀림) · 코드 이름 town · cbt- 저장 키
- 환영 화면(showGuide 목표 탭) 다시 (사용자 시안, CSS `wg-`): 소제목 '오늘도 즐거운 치복 온라인' · '오늘 의뢰 N/4 + 자세히 ›' · 오늘 획득 가능한 골드(남은 보상) 크게 · 한 상자 4줄(아이콘 · 이름 · 얇은 막대 · 진행 · 골드 오른쪽 정렬) · 도장 5칸 / 레벨 목표 같은 높이 두 칸 · 아래 '📘 게임 가이드' 글 버튼 + 큰 시작하기 · 오늘 하루 보지 않기

### 🥬 접속 환영 창 = 소개 — 2026-11-27 (사용자 문구 그대로, #76 배포)
- showGuide 탭 2개 (🗺️ 소개 · 조작, 예전 '놀거리' 탭 없앰). 소개 = 사용자 문구 8줄(`it-list`) + 바로가기 도감 센터(goDex) · 일일 미션(openNews) · 분수(openWish), 방송/핫타임이면 '방송 보너스' 줄에 LIVE 표시. CSS `it-`
- PC ＋ － 확대 버튼 숨김(`.zoom` display none, 휠 · 키는 그대로), 📋 버튼에 '미션' 글자 (`iconbtn lb`)

### 📋 일일 미션 · 주간 미션 — 2026-11-27 (#76 배포)
- game-rules.js `DAILY_MISSIONS` 9개 고정 (cnt 키: kills 100 · raid 1 · wish 3 · cast 10 · crops 10 · job 5 · trees 10 · rocks 10 · cafeClick 1). `DAILY_NEED` 6개 = 주간 미션 +1(그날 한 번, `daily.stamped`) · `STAMP_GOAL` 5 = 주간 보상(`stamp.box`, cnt.weekBox +1)
- 보상 `missionRew(c, 분)` = `awayRate`(버프 뺀 내 사냥 1분 속도) × `MISSION_MIN` (미션 10분 · 주간 30분). 받은 값 `daily.paid` · `stamp.paid`
- `life.daily.v = 2`: 예전 '오늘 의뢰' 기록이면 새로 시작, 그날 이미 도장을 받았으면 주간 미션도 받은 것으로
- 칭호 `wb1 · wb2 · wb4 · wb8 · wb12 … wb40` (묶음 '미션', 조건 cnt.weekBox, 공격력 1 · 1 · 2 · 4 · 4…, `WEEK_TITLE_AT`). 예전 wb1 · wb8(도장 상자)은 같은 id로 이어짐. 매일 의뢰 수 칭호(dq10 · dq100)는 이름만 '일일 미션'
- 팬카페 글 보기: 게시판 글 ▶를 누르면 `/api/cafe/click` (하루 한 번 cnt.cafeClick, life.cafeDay)
- 화면 `dailyInfo` · `msHead`(6개 고리) · `msTile`(3×3) · `msWeek`(주간 5칸 · 보상 · 칭호 진행), CSS `ms-`. 환영 화면도 같은 부품. 시험 scratch mtest.mjs 11개 통과
- 해석: '주간 미션 N회 클리어' = 주간 미션 5개를 다 채운 횟수 (주간 보상 받은 수)

### 📋 오늘 의뢰 보상 = 레벨 비례 골드 + 경험치 — 2026-11-27 (사용자 지시서, #76 배포, #76에 같이) — ⚠️ 위 일일 미션으로 바뀜 (DAILY_REW · dailyRew 없앰)
- 배율은 game-rules.js `DAILY_REW` 하나 (q 의뢰 · stamp 도장 · box 상자, 값 = 레벨 × 배율): 의뢰 1,000 G · 500 EXP / 도장 2,000 G / 상자 20,000 G · 10,000 EXP. `dailyRew(k, lv)` → `dailyGold` · `weekBox`도 이걸 씀
  - 보정: Lv.100 아래 골드는 × (레벨/100)² (`goldRamp`), 단 예전 보상(`DAILY_OLD`)보다 적지 않게. 경험치는 한 번에 그 레벨 필요 경험치의 `expCap`(의뢰 · 도장 25% · 상자 1레벨)까지
  - 근거(진짜 서버 사냥 기록 life.hgr): 분당 골드 Lv.20 약 700 · Lv.60 3,300 · Lv.100 5만 · Lv.167 36만, 분당 경험치 Lv.167 약 420만. 그대로면 Lv.20 하루 의뢰가 사냥 골드 약 3시간 · Lv.10 상자 하나로 10레벨 → 보정. Lv.100 위는 하루 의뢰 = 사냥 몇 분어치라 인플레이션 걱정 없음
- checkDaily: 받을 때의 레벨로 계산, 골드는 c.gold에 · 경험치는 addExp (버프 안 곱함). 받은 값은 `life.daily.paid[i] = [골드, 경험치]` · 상자 `life.stamp.paid` → 화면은 받은 값 그대로(레벨이 올라도 안 바뀜), 남은 의뢰는 지금 레벨 기준 예상
- 화면 `openNews`(CSS `dl-`): 요약(골드 · 경험치 나란히, N/4 완료, 다 하면 '오늘 받은 보상') · 한 상자 4줄(받은 줄은 '획득 완료') · 도장 5개 + 점선 + 상자 · 상자 골드 · 경험치 · 도장 1개 보상 작은 줄. 골드 #b9770e · 경험치 #2f6fb3 (`.bs b.g / b.x`)
- 시험: `plan` 밖 scratch dtest.mjs (Lv.1 · 50 · 100 · 167 · 200 · 250, 중복 지급 · 도장 · 상자 한 번 · 주간 초기화 · 받은 기록 · 버프 무시 모두 통과)

### 🏗️ 오늘 의뢰 · 마을회관 UI 개편 · 기여도 순위 — 2026-11-27 (#76 배포)
- 사용자 지시서 (보상 · 수치 · 로직은 그대로). 화면 game.html `const NEWS =` 블록: `dailyInfo` · `dqCard` · `stampRow` · `openNews`(오늘 의뢰만, bsOpen 틀) · `villageView` · `vPlanSync` · `newsView` · `villageAct`. CSS `/* 2026-11-27 오늘 의뢰 · 마을회관 … (hx-) */`. bsWrap 뿌리에 `data-b="건물 id"` (창마다 CSS)
- 환영 화면(showGuide 목표 탭): 소제목 없음 · 의뢰 2×2 카드 · '나의 목표' = 이번 주 도장 + 다음 10레벨 목표(보상 = 그 사이 레벨 칭호, 없으면 능력치 포인트) · '오늘 의뢰 자세히'
- 공동 건설: 금고 크게(i 설명) · 자원별 'N 부족 / ✓ 충족' · 기부 줄은 부족한 자원만, 10% · 50% · 최대 = min(가진 것, 부족한 양), 입력은 최대를 못 넘음, 아무것도 안 적으면 버튼 꺼짐 · 다 지은 곳은 접힘(영구 효과 합계만). 접기 상태 `S.vk · vAll · vMe · vDone · bcMore · chMore · evMore`
- **기여도 순위** `GET /api/village/rank?k=cur|all` (index.js `villageRank`, 순위표 100명 30초 기억 `VRANK`): 공사별 기부 표 D1 `village_give2` (user_id, lv, wood, stone, gold). 점수는 저장 안 하고 읽을 때 game-rules.js `VILLAGE_SCORE` = 목재 1 · 석재 1.2 · 골드 1/5000 (관리자는 여기만 바꾸면 됨). 화면 `VR`, `vrLoad`: 공동 건설 탭에 들어갈 때 · 기부한 뒤에만 부름 (실패해도 30초 안 다시 부름)
  - 근거: 후반 공사 필요량이 목재 : 석재 : 골드 = 1 : 1 : 5,000 → 같은 비중. 석재는 고용 효율이 낮아 1.2. 예전 골드 500 = 1점은 골드 많은 사람만 압도적이었음
  - migration 0030이 activity 'give' 기록(처음부터 있음)으로 공사별 표를 채우고(그때까지 완공 수 = lv, 계정 초기화 전 기부는 뺌) village_give.score(기부왕 · 랭킹)도 새 계수로 다시 계산. 진짜 서버 기록으로 완공된 6개 공사 필요량이 정확히 맞는 것 확인함
- 기부 동시 처리: 먼저 더해 보고(RETURNING) 넘친 만큼 캐릭터에 돌려준 뒤 필요량으로 자름 → 실제로 들어간 양만 기여도에. 계정 초기화 때 village_give2도 지움
- 마을 소식: 지금/다음 사건 카드(남은 시간) · 방송 보너스 상태(진짜 방송 ×2 · 방송하는 척 ×1.5 · 없음이면 다음 밤 9시까지) + 조건 접기 · 마을 효과 영구(공동 건설) / 지금만(사건 · 방송) · 연대기 최근 5개 + 더 보기(종류별 아이콘, 골드 강조) · 마을 사건 안내 접기

### ⚡ 그리기 부하 줄이기 — 2026-11-26 (#76 배포)
- **측정 표시** `perfTick` (테스트 서버 `TEST_SRV`만, 왼쪽 아래 초록 글씨): 1초 평균 그리기 시간 · fps · 캐릭터 저장 그림 재사용 수 · 이름표 재사용 수
- **서 있는 캐릭터 그림 저장** `drawCharC` (`CHC`): 다른 사람 · 주민 · 왕 주민(KC · SM · BS · ES · CL)이 가만히 있으면 한 번 그린 그림을 0.15초 동안 다시 씀. 걷기 · 점프 · 춤 · 낚시 · 도구 · 공격 · 이모트 중이거나 나 자신이면 예전처럼 바로 그림. 아주 크게 확대했을 때(PC 2.5배 · 휴대폰 1.75배 넘음)도 흐려지지 않게 바로 그림. 새로 캐릭터를 그리는 곳은 `drawCharC`로
- **이름표 저장** `nameTagStatic` (`NTAG`, 최대 400개): 닉네임 · 뱃지 · 이름표 색 · 칭호 · 왕관 · Lv가 바뀔 때만 다시 그림. 말풍선 · 자랑 · 이모트는 매번 (`nameTagAt` 아래쪽). 뱃지 그림을 아직 못 불러왔으면 저장 안 함. 이름표에 새 요소를 넣으면 `nameTagStatic`의 sig에도 넣을 것

### 📘 게임 가이드 전면 개편 — 2026-11-27 (#76 배포)
- game.html `GUIDE()` = [{ id, g(묶음 번호 → `GUIDE_GROUPS`), i, t, d 한 줄, s: [[제목, 내용 HTML]…] }] 16개. 새 가이드는 항목만 추가 (틀은 그대로). 숫자는 game-rules 값을 그대로 읽음 (FIELDS 표 · POTS 표 · AU_KINDS 표 등)
- 화면 `openGuideBook(번호 | id)`: PC = 왼쪽 목차(204px) · 오른쪽 내용, 따로 스크롤, 목차는 다시 그리지 않아 스크롤 유지 / 휴대폰(760px 이하) = 목차 → 내용, '‹ 목차'로 돌아오면 스크롤 복원. 검색은 화면에서만 (제목 + 본문 글자, 누르면 그 항목으로 + 노랗게 잠깐). CSS `gb2-` · `gb-`
- 기본 조작은 키캡(`kbd.gk`)으로 지금 키 설정(`KN`) 그대로
- 게임 내용이 바뀌면 GUIDE() 글도 같이 고칠 것

### 🪞 거울 마녀 레이드 (개발 중) — 2026-11-28 (아직 배포 안 함, 정규 레이드 아님)
- 사용자 지시서대로. **정규 순환(`RAID_BOSSES`)에는 안 넣음** → 테스트 서버에서만: 관리자 → 🛠️ 운영 '🪞 거울 마녀 바로 시작 (개발)' (`TEST_SRV`만 보임, `raidQuick`). 서버 `/api/admin/raid {boss: 'mirror'}`는 localhost가 아니면 403
- 설정 game-rules.js `MIRROR` (맵 범위 ar · 페이즈 ph [.7, .3] · 쿨 cd · 특수 기믹 간격 sp · 패턴마다 숫자 · `hpMul` 2.4 · `drainMul` 2.2 = 저절로 깎이는 속도 ÷2.2) + `RAID_BOSS.mirror` · `RAID_HIT`의 m* · `RAID_MAG`. `raidPattern(…, 'mirror')`는 빈 목록 (패턴은 서버가 그때그때 정함)
- 서버 raid.js: `mirror(R, t)`(1초마다) · `mwPub`(알림의 `mw`, 분신 정답 `R.mw.ans`는 절대 안 보냄) · `mwEnd` · `mwCheck` + 위쪽 함수 `mwNormal`(beam 거울 광선 · shat 산산조각 · refl 저주받은 반영 · leap 거울 속 도약) · `mwSpecial`(self 일그러진 자아 · ray 무한 반사 · jail 거울 감옥, 페이즈 2부터) · `mwUlt`(마지막 거울, 체력 10%에서 멈추고 꼭 나옴) · `mwLookDiff`(분신 하나만 모자·눈·의상·무기 중 한 곳 다름). 한 번에 한 패턴, 같은 패턴 연속 없음, 숨어 있을 때(`M.inv`) 보스 피해 0 · 오답 분신을 때리면 그만큼 보스 회복(`mwh`), 갇힌 사람은 못 때림, 결과 `mwr`, 페이즈 `mwph`
- 화면 game.html "// 레이드 스킬:" 바로 위 mw* 블록: `mwMsg` · `mwUpdate`(피하기 판정) · `mwTgt`/`mwTap`(분신 고르기 · 감옥 · 거울 공격, `lichTgt`가 씀) · `drawMirrorBoss` · `mwGround/mwList/mwTop/mwBanner`(위 가운데 이름 · 안내 · 남은 시간) · `mwResult`(실패 피해). 해골 병사 칸(`RD.mt`·`lichDeal`)을 같이 씀
- 그림 `PYTHONUTF8=1 python scripts/img-export/mirror-art.py` (원본 `내 디자인2/보스 거울마녀 *.png` · `배경 거울 보스방.png`) → `mw-idle/mag1/mag2/atk1/atk2/def/hit/into/mirror/fx1/fx2/circle.webp` · `mirror-bg.webp` (0.42배), 찍히는 발 자리 → game.html `MWP`
- 시험: 서버 없는 시뮬(scratchpad `mwsim.mjs`, raid.js를 시간 흉내로) 1 · 2 · 6 · 10 · 20명 → 페이즈 2 → 3, 10%에서 마지막 거울(거울 6개), 감옥 · 자아 성공/실패, 오답 회복, 분신 외형 2종, 정답 노출 없음, 같은 패턴 연속 0, 끝까지 약 150~210초. 봇으로 실제 서버 시험 `game-worker/scripts/mirror-bots.mjs [인원]` (테스트 서버 켠 뒤, 목격봇 9001~ 사용)
- 아직: 화면 그림 · 판정을 실제로 본 적 없음, 다시 접속 처리, 보상 스킨(`스킨 거울 마녀.png`)·세트, 정규 순환에 넣기
- 2026-11-28 사용자 2차: 일그러진 자아 분신 3배(`MW_CL`) · 분신 4.2칸(`MW_NEAR`) 안이면 저절로 공격(누르면 6초 동안 그 분신 + 걸어감) · 마녀 테두리 5(`mwImg`의 ink) · 거울 그림 2배(`mwMirror` 5.2칸) · **저주받은 반영 · 무한 반사 = 전맵기** (서버 `mwSafe` 안전 구역 2~3곳 `safe`/`sr`, 화면 `mwMapWarn` · `mwSafeIn`) · 최대 체력 % · 회피/방어 무시 = mrefl .45 · mray .07(0.5초마다) · mleap · mshot (`RAID_STRONG`) · 이펙트 다시(`mwGlow/mwDot/mwBeamDraw/mwWarnRect`) · 위 가운데 큰 지시 `mwBanner` + 목표 위 '▼ 공격!/파괴!/?' `mwArrow`
- 2026-11-28 사용자 3차: 분신 4개 네 귀퉁이 `MIRROR.self.pos` (거울 마녀 맵만 y 6.2칸까지 걸어감) · 분신 찾기 남은 시간 소수점 한 자리 · 거울 광선 2번 연달아(`beam.waves`, 줄 5~7개) · 산산조각 v 12 · 두께 1.9 · 저주받은 반영 거울상 6명 · 안전 구역 2곳 · 60% · 도약 맵 끝 → 맞은편 끝(`MIRROR.edge`) · 무한 반사 벽에서 벽으로 10~13번 · 일그러진 자아 5초 뒤 도우미 주민이 진짜 분신 공격(`self.help`, `helpK` .4, raid.js help()) · 마녀 움직임 부드럽게(`RD.mwA`: 자세 섞기 · 숨쉬기 · 흔들림 · 덮치기 · 떠 있기 · 거울 속으로 빨려 듦) · 마법진 `mwCircleAt` (발밑 두 겹 · 등 뒤 · 광선 거울 · 산산조각 · 반영 · 도약 · 무한 반사 · 마지막 거울)
- 2026-11-28 사용자 4차: 거울 감옥 뺌(특수 기믹은 self · ray만) · 산산조각 고리 3개(`shat.n/gap`) 고리마다 14% · 회피/방어 무시 + 0.8초 기절(`RD.stunT`: 이동 · 공격 · 스킬 멈춤) · 무한 반사 안전 구역 2.9칸 · 분신 아래 둘 y 17.6 · 마지막 거울 주민도 가까운 거울 공격(`ult.helpK` .5, raid.js `mwNear`) · 거울 그림 테두리 없앰 · 마법2(mag2)는 테두리 없이 빛 두 겹 · 도약 = 거울 4~5개 사이를 0.32초마다(`leap.pts/hop`, 마디마다 22%, 착지 연출 `mwLeapFx`) · **새 패턴 거울 분할 `split`**: 맵을 세로로 갈라 한쪽 절반 50% · 그동안 이동 좌우 반전(`mwRevOn`/`mwRev`: 화살표 · 끌기 · 누르기)

### 🖥️ 새로 고침해도 전체화면 이어 가기 — 2026-11-30 (아직 배포 안 함)
- 문의: 서버 정상화(업데이트 자동 새로 고침) 뒤 PC · 휴대폰 위아래에 주소창이 보임 → 브라우저는 새로 고침하면 전체화면을 풀고, 다시 켜려면 사용자 동작이 필요함
- game.html: 전체화면 상태를 sessionStorage `cbt-fs`에 기억(떠나는 중 `fsLeaving`엔 안 덮음) → 새로 고친 뒤 첫 누르기 · 키 입력(Esc · F11 빼고)에 저절로 `requestFullscreen`
- `verReload`: 주소에 `?v=`를 붙여 옮기던 것 → 같은 주소에서 `fetch(cache: 'reload')`로 새 파일을 받아 둔 뒤 `location.reload()` (설치한 앱이 다른 주소로 보고 주소창을 띄울 가능성 차단)
- 같은 날 제보: 휴대폰에서 마을 바닥이 사라지고 하늘색(`#5fb3d9` 바탕)만 보임 = 메모리가 모자라 바닥 그림(ImageBitmap)이 비었거나 못 만들어짐 → `imgAlive`(바닥 3곳 픽셀 확인) · `groundCheck`(15초마다 · 화면을 다시 볼 때, 비었으면 해상도를 낮춰 가며 다시 그림). 마을 바닥 배율은 이제 `groundK` (다시 그리면 바뀔 수 있음, 치복동 · 전직의 숲은 그대로 GK)
- 같은 날 제보: 자동 생활 '카페 알바'를 켜 둔 채 직접 나무 · 바위를 캐다가 갑자기 알바가 시작돼 못 캠 → 이 컴퓨터에서 따로 고쳤다가, 사무실에서 먼저 배포된 #94의 `jobStop`(알바 중 움직이면 화면은 바로 알바를 끝내고 서버에 그만두기)이 같은 일을 해서 내 쪽 코드는 뺌. 멈추면 12초 뒤 자동으로 돌아가는 규칙은 그대로 (사용자)
