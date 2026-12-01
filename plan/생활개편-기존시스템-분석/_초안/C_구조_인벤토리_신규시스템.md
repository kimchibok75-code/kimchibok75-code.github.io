# C. 서버 구조 · 인벤토리 · 경매장/제작 검토 (초안)

> 범위: 요청서 2(구조) · 9(인벤토리) · 14(경매장·NPC 시장) · 15(제작·장신구) · 20(성능·운영)
> 조사 방법: 코드 읽기(읽기 전용) + 이 컴퓨터 테스트 DB(로컬 SQLite, 계정 2개 사본)의 칸 크기만 측정. 운영 서버(D1 --remote, workers.dev)에는 접속하지 않음.
> 꼬리표: **[사실]** 코드·설정에서 확인 / **[계산]** 코드 숫자로 계산 / **[측정]** 로컬 테스트 DB에서 잰 값 / **[추정]** 확인 안 된 판단 / **[제안]** 개편용 의견
> 함께 만든 파일: `plan/생활개편-기존시스템-분석/03_전체_아이템_목록.csv` (411행, 생성 스크립트는 game-rules.js를 node로 불러 만듦)

---

## 1. 핵심 요약 (10줄)

1. **[사실]** 서버는 Cloudflare Worker 하나(`game-worker/src/index.js`, 약 2,000줄) + D1(SQLite) + Durable Object 6개(Town·Chzzk·Raid·Quiz·Jack·Jump). 프레임워크 없음, 순수 JS(ES 모듈). 화면은 `game.html` 한 파일(약 14,700줄), 숫자 규칙은 화면·서버가 같이 쓰는 `assets/js/game-rules.js`.
2. **[사실]** 캐릭터 한 명 = `characters` 표 한 줄. 거의 모든 생활 데이터는 **`life` JSON 칸 하나**(물고기 가방·창고, 작물 가방·창고, 장비 가방, 재화, 기록 cnt 등). 서버 처리는 `play()`가 "한 줄 읽기 → 바꾸기 → `ver`가 같을 때만 통째로 쓰기(최대 4번 재시도)"의 **낙관적 잠금**.
3. **[사실]** 지금은 **유저 간 거래·선물·우편이 전혀 없음** (기획서 결정: 친목 우려). 그래서 "두 캐릭터를 한 번에 바꾸는" 원자적 처리 코드가 없음. 유일한 예외가 잭팟 레이드 정산(`jack.js finish`)의 `UPDATE characters SET gold = gold + ?, ver = ver + 1` 묶음.
4. **[사실]** 장비 인스턴스 ID는 `crypto.randomUUID().slice(0, 8)` (16진수 8자리 = 약 43억 가지). **[계산]** 전체 1만 개면 겹칠 확률 약 1.2%, 10만 개면 약 69% → 경매장에서 전역 고유 ID로 쓰기엔 부족.
5. **[사실]** 물고기·작물 개별 데이터는 `{k(캐릭터 안 순번), id, len|g, p(판매가 확정값), at}`. `k`는 캐릭터 안에서만 고유. 가방+창고 합계 물고기 150, 작물 500.
6. **[사실]** 장비 칸 `SLOTS` 6개(sword·bow·staff·hat·armor·shoes)는 여러 곳에 이름으로 박혀 있음(`derive`, `gearFx`, `enhSum`, 랭킹 SQL `ENH_SUM`, 치트 등). **`c.equip`에 `acc`나 `weapon` 키가 생기면 `toChar`가 예전 장비 변환(`oldGear`)을 돌려 장비를 모두 초기화**함 → 장신구 칸 이름으로 `acc`를 쓰면 안 됨.
7. **[사실]** 랜덤 옵션(`rollOpts`·`rollOneOpt`·`OPT_N`·`OPT_G`·`OPT_MAX`·`optVal`)·등급 7종(`GRADES`)·분해 파편(`shardOf`)·옵션 변경권이 이미 있어 장신구 옵션에 재사용 가능. 단, 분해는 골드 0·파편만이라 지금은 골드 차익 루프가 없음.
8. **[사실]** 관리자가 화면에서 바꿀 수 있는 값은 점검·공지·전직 할인 등 몇 개(settings 표)뿐. **가격·확률·상한·레시피는 모두 코드 상수 → 배포 필요.**
9. **[사실]** 백업은 매일 새벽 4시 캐릭터 통째 사본(`char_snap`, 7일) + D1 Time Travel(무료 7일). 사본 되돌리기는 캐릭터 한 줄을 통째로 덮음 → 경매장이 생기면 **판매된 물건이 되살아나는 복제 경로**가 됨.
10. **[사실]** 시장 지표에 쓸 기록은 `activity`(글자 로그, 90일), `life.cnt`의 지출 키(`gachaG` 등, 2026-11-23부터). 골드 생성·소멸을 출처별로 합산한 장부(원장)는 없음.

---

## 2. 프로젝트 · 서버 구조 (요청서 2)

### 2-1. 언어 · 구성 [사실]
| 구분 | 내용 | 근거 |
|---|---|---|
| 화면 | 정적 HTML/JS (GitHub Pages, kimchibok.com). 게임은 `game.html` 한 파일 + `assets/js/game-*.js` 모듈 (rules·map·dong·jobc·fish·crop·icons·sound·vfx·jobfx·updates) | 루트, `.github/workflows/update.yml` |
| 서버 | Cloudflare Worker `kimchibok-game`, 진입 `game-worker/src/index.js` (`fetch` → `route`, `scheduled`) | `wrangler.toml` |
| DB | Cloudflare D1 (SQLite) `kimchibok-game`, 바인딩 `DB`. 표 정의 `game-worker/migrations/0001~0026_*.sql` | `wrangler.toml [[d1_databases]]` |
| 실시간 | Durable Object(SQLite 방식, 무료 요금제): `Town`(마을 채널 3개×50명), `Chzzk`, `Raid`, `Quiz`(빙고), `Jack`(잭팟 레이드), `Jump`(점프맵) | `wrangler.toml [[durable_objects.bindings]]` v1~v6 |
| 배치 | Smart Placement(`[placement] mode="smart"`, 2026-11-24) | `wrangler.toml` |
| 공용 규칙 | `assets/js/game-rules.js` (1,940줄, 470개 export). 서버도 `../../assets/js/game-rules.js`를 import | `index.js`, `hunt.js`, `guard.js` 상단 |

### 2-2. 주요 디렉터리 [사실]
- `game-worker/src/` : index.js(HTTP API 전부), hunt.js(사냥 정산 `settle`), town.js(마을 방), raid.js·quiz.js·jack.js·jump.js(이벤트 방), guard.js(어뷰징 감시·사본), maint.js(점검), chat.js·filter.js·banwords.js(채팅 검사), chzzk.js, claude-npc.js·claude-lines.js
- `game-worker/migrations/` : 표 변경 기록 26개
- `game-worker/scripts/` : 로컬 테스트 DB 복사·SQL 도구(`local-sql.mjs`, `copy-to-local.mjs`)
- `scripts/img-export/` : 그림 가공 파이썬 스크립트 (게임 실행과 무관)

### 2-3. DB 표 · 칸 전체 (migrations 합본) [사실]
| 표 | 칸 | 쓰임 |
|---|---|---|
| users | id, nick, nick_key, pw_hash, pw_salt, pw_iter, rec_hash, fail_count, lock_until, is_admin, banned, nick_changed_at, created_at, last_login, mute_until, nick_at | 계정 |
| sessions | token_hash, user_id, expires_at, created_at | 로그인 토큰(해시) |
| **characters** | user_id, face, body, eyes, hat, intro, title, x, y, lv, exp, gold, s_str, s_dex, s_int, s_luk, points, hp, **equip**(JSON), **bag**(JSON), **hats**(JSON 문자열 목록), **pots**(JSON), pot_at, updated_at, **ver**, hp_at, **hunt**(JSON), bonus_day, job_at, hair, hair_c, cls, **enh**(JSON), **presets**(JSON), preset, **gacha**(JSON), **life**(JSON), suit, **wsk**(JSON), hat_hair | 캐릭터 전부 |
| fishing / farming | 낚시·농사 랭킹 기록 (count, best_price, best_len/best_w …) | 랭킹판 |
| houses | user_id, x, y, roof, at, lv | 치복동 집 위치 |
| village / village_give / chronicle | 공동 건설·기여도·마을 소식. village.fund = 마을 금고 | 마을 |
| fountain / fountain_win | 분수 잭팟 풀·당첨자 | 분수 |
| settings | k, v (JSON 글) | 점검·공지·전직 할인·클로드 NPC·전설 기록·1위 캐릭터 등 |
| activity | id, user_id, kind, detail(글), at | 행동 기록 (90일) |
| access / signups / login_fails / rejects / flags / growth | 어뷰징 감시용 | guard.js |
| char_snap | user_id, day, lv, gold, data(캐릭터 한 줄 JSON), at | 매일 사본 7일 |
| chat_log / warnings / blocks / reports / suggestions / tips / errlog / claude_log / mod_order | 채팅·신고·게시판·오류 등 | |

### 2-4. `life` JSON 안 키 [측정·사실]
로컬 테스트 DB 계정 2개에서 나온 키: `aura, badge, bgGot, bgc, bossF, buff, cafe, cbest, cnt, coins, cpn, daily, earn, enhFs, farm, fbag, fbk, fcAt, fday, fish, fsell, fsh, gatherAt, gdg, gq, hcd, hgr, house, inc, jc, kwb, liveDay, nodes, npc, pAt, raidGot, res, rjoin, rsGift, rsc, rsk, sday, seen, shard, shardBack, sk, skg, skp, st0, stamp, tagc, titles, wbl, wishAt, work` (+ 코드상 `inv, fstore, rrp, toptag, wolf, sv, fcast, jpGot, fsr, lgOnly, lgCrop` 등). 기본값은 `game-rules.js newLife()`, 누락 보정은 `fixLife()`.

### 2-5. 서버 권한 vs 화면 권한 [사실]
- **모든 게임 요청은 `POST /api/...` → `route` → `GAME[경로](c, b, at, out, env, user)`를 `play()` 안에서 실행.** 골드·아이템·확률 결과는 서버가 정함 (화면은 결과만 그림).
- `play()` 흐름(`index.js:422`): ① 캐릭터 한 줄 SELECT → `toChar` ② 마을 전체 값(`world`, 캐시) ③ 체력·사냥 정산(`settle`)·자리 비움·일일 처리 ④ 기능 함수 실행 ⑤ 칭호·의뢰 확인, 번 돈 계산 ⑥ `UPDATE characters SET …(거의 모든 칸) … ver = ver + 1 WHERE user_id = ? AND ver = ?` ⑦ 성공하면 `res.log`(activity), `res.after`(랭킹표 등), 금고 적립, chronicle, 전설 기록 → 응답. 실패(다른 요청이 먼저 씀)면 처음부터 다시(최대 4번) → 그래도 안 되면 409.
- **화면이 정하고 서버가 받아 주는 것(신뢰 경계)**: 사냥 중 화면 처치 보고 `hk`(2026-11-24부터 화면 켠 사냥은 화면 처치 기준, 종류당 요청 1번에 2,000마리까지만 제한, 사용자 결정으로 조작 검사 없음), 화면에서 마신 물약 `pu`, 황금 던전 처치 수(`gdgCap`으로 초당 피해 상한 검사), 레이드 피해(raid.js가 초당 한도), 걸음·점프 등 통계 `st`(`ST_CAP`), 위치(`/api/move`).
- 요청 몸통의 `_`로 시작하는 키는 서버가 지움 (`route`, 분수 `_o` 위조 막기). 서버 내부 메모용은 `b._o`, `b._jp`처럼 `_` 이름.

### 2-6. 서버 시간 [사실]
- 서버 `now()`(ms)가 기준. 화면은 응답 시각으로 차이를 맞춘 `srvNow()`를 씀. 한국 날짜는 `kDay`/`dayKey`(UTC+9).
- 시간으로 결과가 정해지는 것(주민 NPC·마을 사건·물고기 그림자·레이드 보스)은 화면·서버가 같은 함수로 계산 (저장 없음).

### 2-7. 실시간 (Durable Object) [사실]
- `Town`(`town.js`): 채널 `town-1~3`, 채널마다 50명. 웹소켓 Hibernation(`acceptWebSocket`, `serializeAttachment`)으로 사람 정보를 웹소켓에 붙여 둠 → DO가 잠들었다 깨도 접속 유지. 이동·채팅·이모트·낚시 자랑 등 **겉모습·연출만** 다룸, 돈·아이템은 안 건드림.
- `Raid`·`Quiz`·`Jack`·`Jump`: 인스턴스 하나('main'). 상태를 `ctx.storage.put('r', …)`에 저장하고 **알람**으로 진행. 서버가 재시작되면 알람이 사라질 수 있어 요청이 올 때 `wake`가 알람을 다시 걺 (raid.js·jack.js).
- 보상은 대부분 **결과만 DO에 남기고, 캐릭터 지급은 사람이 `/api/.../claim`을 부를 때 `play()`에서** (중복은 `life.raidGot`·`bgGot`·`jpGot`에 시작 시각을 적어 막음). 예외: 잭팟 레이드는 DO가 끝날 때 직접 `UPDATE characters SET gold = gold + ?, ver = ver + 1` (50개씩 batch, 실패 시 `R.payErr`만 남김).

### 2-8. 주기적 작업 (크론) [사실]
- `wrangler.toml [triggers] crons = ["*/5 * * * *"]` → 5분마다 `scheduled`(`index.js:46`):
  - 매번: Chzzk DO 깨우기
  - 매시 정각 뒤 첫 5분: 오래된 기록 삭제(activity 90일 · chronicle 60일 · 만료 세션 · signups 8일 · access 60일 · errlog 14일) + 어뷰징 `scan()`
  - 한국 4시: `snapAll`(캐릭터 사본)
- 레이드 주기(30분), 빙고·잭팟·점프맵 진행은 크론이 아니라 각 DO의 알람.

### 2-9. 재시작 · 복구 [사실/추정]
- Worker는 요청마다 새로 시작될 수 있음 → 메모리 캐시(`WORLD`, `RANK_MEM`, `TOPS`, `MAINT` 등)는 사라져도 DB에서 다시 읽음. **[사실]**
- 처리 중 끊기면: 캐릭터 저장(⑥) 전이면 아무것도 안 바뀜. **저장 뒤 `after`(랭킹표·마을 기부·집 위치)·금고·activity 쓰기 사이에서 끊기면 그 부분만 빠짐** (트랜잭션으로 묶여 있지 않음). **[사실]** 실제로 빠진 사례가 있는지는 **확인 불가**.
- 분수 잭팟(`/api/wish`)은 `jackpot()`이 풀을 먼저 비우고(DB 쓰기) 나서 캐릭터를 저장 → 저장이 4번 다 실패하면 풀은 비었는데 당첨금이 안 들어가는 구멍이 있음. **[사실, 발생 여부 확인 불가]**

### 2-10. 설정값 관리 [사실]
- **코드 상수**: 거의 모든 숫자(가격·확률·상한·경험치·옵션)는 `game-rules.js`·`game-fish.js`·`game-crop.js`. 바꾸려면 커밋 → GitHub Pages(화면) + `wrangler deploy`(서버) 둘 다 배포. 화면은 1분마다 `game-version.txt`로 새 버전을 알아채 10초 뒤 새로 고침.
- **settings 표(실행 중 바꿈)**: `maint`(점검), `notice`(고정 공지), `job_sale`(전직 할인), `claude_npc`, `lg_fish`/`lg_crop`(전설 기록), `first_enh20`, `top_char`/`my_char_*`(테스트용). 읽을 때 15초 등 짧게 메모리에 기억.

### 2-11. 새 아이템 · 건물 · 능력치 추가 절차 [사실, CLAUDE.md + 코드]
- 스킨: `HATS/EYE_SKINS/SUITS/WSKINS`에 한 줄 + 그림(`TSK`, `ART_N`, `SUIT_IMG`, suitParts case) + 필요하면 `KINGS`/`SKIN_THEMES`/`AURA_SETS`/`RAID_FX`.
- 건물: `game-map.js`의 **맨 마지막 번호 단계**에 추가(앞 단계를 바꾸면 나무·돌 번호가 바뀜), `BUILDINGS`, 창은 `bsOpen` 틀, 안내판 `SIGN_INFO`, 바로가기 `PLACES`, 가이드 `GUIDE()`.
- 능력치: `FX_N`(이름·단위) + `derive`에서 쓰는 곳 + 출처별 함수(`gearFx`/`skinFx`/`dexFx`/`titleFx`/`buffFx`) + 세부 표 `deriveSteps`.
- 새 표가 필요하면 `migrations/00NN_*.sql` 추가 → `d1 migrations apply --remote`.

### 2-12. 관리자 기능 (`index.js admin()`, `/api/admin/*`) [사실]
ban · bingo · chat · cheat(테스트 계정·로컬만) · claude · errors · errors/clear · flag-ok · flags · jack · jobsale · jump · jump-now · kick · live · maint · mute · notice · overview · play-back · play-top · raid · raid-end · raid-now · report-done · reports · restore · scan · snap-now · switch · temp-pw · user, + mods-order. 모든 관리자 행동은 `activity`에 `admin-…`로 남음.

### 2-13. 백업 · 마이그레이션 [사실]
- `char_snap`: 매일 4시, 최근 8일 안에 움직인 캐릭터 전 칸을 JSON으로(열 목록을 `pragma_table_info`로 읽어 열이 늘어도 됨). 7일 보관. 관리자 '되돌리기'(`restore`)는 되돌리기 전 모습도 사본으로 남긴 뒤 한 줄을 통째로 덮음.
- D1 Time Travel: 배포 전에 북마크를 적어 두는 운영 습관(CLAUDE.md에 북마크 기록). 되돌리면 그 뒤 **모든** 기록이 사라짐.
- 데이터 이전은 대부분 **읽을 때 고침**(`toChar`/`fixLife`/`jobFix`, 한 번만 하는 표시 `life.kwb`·`rsGift`·`shardBack`). SQL migration은 표·칸 추가 위주.

### 2-14. 트랜잭션 · 동시성 [사실/추정]
- 캐릭터 단위: `ver` 낙관적 잠금. 같은 사람의 동시 요청은 하나만 이기고 나머지는 다시 계산. **[사실]**
- `env.DB.batch([...])`는 여러 문장을 순서대로 한 번에 보냄. Cloudflare 문서상 batch는 트랜잭션으로 실행되어 한 문장이 **오류**를 내면 전체가 되돌려짐. **[추정: 공식 문서 기준, 이 프로젝트에서 시험한 적 없음]** 주의: **조건에 안 맞아 0줄이 바뀐 UPDATE는 오류가 아니라서 batch가 멈추지 않음.**
- 지금 코드에서 batch는 로그 정리·가입·닉네임 변경·마을 기부처럼 "같이 써지면 좋은 것"에 씀. 캐릭터 저장과 다른 표 쓰기를 한 batch로 묶은 곳은 없음.
- 공용 숫자(마을 금고·분수 풀·공동 건설)는 `SET x = x + ?`(SQL 안에서 더하기)로 경합을 피함.

---

## 3. 인벤토리 · 저장 구조 (요청서 9)

### 3-1. 아이템 종류별 저장 [사실]
| 종류 | 저장 위치 | 한 개 모양 | 스택 | 최대 | 근거 |
|---|---|---|---|---|---|
| 착용 장비 | `characters.equip` = {sword,bow,staff,hat,armor,shoes} | `{id, slot, st(1~9), g(등급), o:[[옵션키, 값]…], nm?(이름)}` | 개별 | 칸마다 1 | `makeItem`, `newCharacter` |
| 뽑기 결과 | `characters.bag` (배열) | 장비 같음 | 개별 | 한 번 뽑기 최대 1,000개. 남아 있으면 새로 못 뽑음 | `/api/gacha/pull`, `PULL_NS` |
| 장비 가방 | `life.inv` | 장비 같음 | 개별 | `INV_MAX` 50 | `/api/gacha/keep`, `/api/inv/*` |
| 칸 강화 | `characters.enh` = {칸: 0~20} | 숫자 | - | +20 | 장비가 아니라 **칸**에 붙음 |
| 물고기 가방/창고 | `life.fbag` / `life.fstore` | `{k, id, len, p, at}` | 개별 | 50 / 100 | `fishOnce`, `storeMove` |
| 작물 가방/창고 | `life.farm.bag` / `life.farm.store` | `{k, id, g, p, at}` | 개별 | 200 / 300 | `/api/farm/harvest` |
| 텃밭 칸 | `life.farm.plots[0..8]` | `{at, r(다 자라는 시각), id, g, p}` (화면엔 at·r만) | - | 9 | `lifeOut` |
| 음료 | `characters.pots` = {s,l,xl} | 개수 | 예 | 종류마다 999 | `/api/pots` |
| 골드 | `characters.gold` (INTEGER) | 숫자 | - | 제한 없음 | `spend()` |
| 목재·석재 | `life.res.wood/stone` | 숫자 | 예 | 제한 없음 | `/api/gather` |
| 빙고 코인 | `life.bgc` | 숫자 | 예 | 제한 없음 | |
| 장비 파편 | `life.shard` | 숫자 | 예 | 제한 없음 | |
| 옵션 변경권 | `life.rsc` = {1,2,3} | 숫자 | 예 | 제한 없음 | |
| 황금 던전 티켓 | `life.gdg.n` | 숫자 | 예 | 충전 10 / 그 밖 99 | `gdgTix`, `HUNT_TIX` |
| 스킬 카드 | `life.sk` = {스킬id: 장 수} | 숫자 | 예 | Lv.10(46장) | `SK_NEED` |
| 스킨 | `characters.hats` = 문자열 목록 (`'ribbon'`, `'eye:star'`, `'suit:magic'`, `'wsk:bow:leaf'`) | 문자열 | 아니오(있다/없다) | 1 | `/api/skin`, `kingClaim` |
| 레이드 스킨 레벨 | `life.rsk` = {키: 얻은 개수} | 숫자 | 예(개수로 레벨) | Lv10 | `rskLv` |
| 칭호 | `life.titles` (id 목록), 고른 것 `characters.title` | 문자열 | - | - | `checkTitles` |
| 생활 도구 단계 | `life.fish.rod/bait`, `life.farm.hoe/fert` (0~9) | 숫자 | - | Lv10 | 물건이 아니라 **단계** |
| 버프·쿠폰 | `life.buff`, `life.cpn`, `life.wbl` | 끝나는 시각 | - | - | `buffFx` |

### 3-2. 인스턴스 ID [사실/계산]
- 장비: `newId()` = `crypto.randomUUID().slice(0, 8)` (없으면 시각+순번). 16진수 8자리 = 2³² ≈ 43억. 캐릭터 안 비교(`findBag`, `inv.findIndex`)로만 씀. **[사실]**
- **[계산]** 생일 문제: 전체 장비 n개 중 한 쌍이라도 같은 ID일 확률 ≈ 1 − e^(−n²/2³³). n = 1,000 → 0.01%, 10,000 → 약 1.2%, 100,000 → 약 69%. 뽑기 1,000회가 있어 전역 장비 수는 빠르게 늘 수 있음(대부분은 바로 분해되긴 함).
- 물고기 `k` = `life.fbk` 순번, 작물 `k` = `life.farm.seq` 순번 → **캐릭터 안에서만** 고유. **[사실]**
- **[제안]** 거래되는 모든 인스턴스는 서버가 만드는 전역 ID(예: `crypto.randomUUID()` 전체 36자 또는 D1 `market_items` 표의 AUTOINCREMENT)로. 기존 8자리 장비는 거래 등록 순간 새 전역 ID로 바꿔 주는 방식이 호환에 안전.

### 3-3. 처리 경로 [사실]
| 행동 | 경로 |
|---|---|
| 얻기 | 뽑기 → `c.bag` / 낚시 → `fbag`(가방이 꽉 차거나 자동 판매 등급이면 바로 골드) / 수확 → `farm.bag`(같음) / 왕 세트·레이드·이벤트 → `hats` |
| 이동 | 뽑기 결과→장비 가방(`/api/gacha/keep`), 착용↔가방(`/api/inv/put`, `/api/inv/equip`), 가방↔창고(`storeMove`, 넘치면 통째로 거절) |
| 판매 | 물고기 `/api/fish/sell` · 작물 `/api/farm/sell` (번호 목록 + 확인 창 합계 `want`가 다르면 거절). 장비는 판매 없음 → 분해(파편) |
| 소비 | 음료(사냥 정산·화면 보고 `pu`), 옵션 변경권(`/api/gear/reroll`), 파편(`/api/shard/buy`), 빙고 코인(`/api/event/buy`), 티켓(`/api/gdg/run`) |
| 삭제 | 분해(`/api/gacha/done`, `/api/inv/dismantle`), 계정 초기화(`/api/reset`). 버리기 기능은 없음 |
| 자동 판매 | `life.fsell` / `life.farm.sell` 등급 체크 → 얻는 순간 골드 |
| 보상 수령 | 레이드 `/api/raid/claim`(life.raidGot), 빙고 `/api/bingo/claim`(life.bgGot), 점프 `/api/jump/claim`(life.jpGot), 왕 세트 `kingClaim`(이미 가진 부위 건너뜀), 가이드 `/api/guide/claim`(단계 번호) |
| 잠금 | 아이템 잠금 기능 없음. 대신 상황 잠금: `townOnly`(사냥 중 금지), `notWorking`(알바 중), `gdgLock`(던전 중 직업·프리셋), 화려한 변경권 결과 대기(`life.rrp`가 있으면 그 칸 장비 이동 금지), 뽑기 결과가 남으면 다시 뽑기 금지 |
| 소유권 | 아이템은 그 사람 캐릭터 한 줄 안에만 있으므로 "줄 = 소유자". 다른 사람 줄을 바꾸는 API 없음 |

### 3-4. 중복 지급 · 재시도 방지 [사실]
- 같은 요청 안 재시도: `play()` 재시도 때 `b` 객체가 그대로라 `b._o ||=`(분수 결과), `b._jp ??=`(잭팟)로 같은 결과 유지.
- 보상 1회: `life.raidGot`·`bgGot`·`jpGot` = 그 판 시작 시각. 한 번만 하는 데이터 이전: `life.rsGift`, `shardBack`, `kwb`.
- **없는 것**: 요청 단위 멱등 키(idempotency key). 네트워크 재시도로 같은 POST가 두 번 오면 두 번 처리됨(예: 뽑기는 결과가 남아 있으면 거절되어 우연히 막히지만, 음료 사기·판매 등은 두 번 됨). 판매는 두 번째에 "가방에 없는 물고기"로 거절됨.

### 3-5. 데이터 크기 [측정/계산/추정]
- **[측정]** 로컬 테스트 DB(계정 2개): `life` 6,826자(Lv.152) · 5,548자(Lv.120). `equip` 약 620자(장비 하나 약 100자). 작물 하나 약 48자, `cnt` 키 210개 2,697자.
- **[계산]** 지금 상한을 다 채우면: 장비 가방 50×~110 ≈ 5.5KB, 뽑기 결과 1,000×~110 ≈ 110KB(일시적), 물고기 150×~55 ≈ 8KB, 작물 500×~50 ≈ 25KB → `life` 최대 약 50KB + bag 110KB.
- **[추정]** D1 한 줄 최대 약 2MB(공식 문서 기준)라 여유는 있음. 다만 **모든 요청이 그 줄 전체를 읽고 다시 씀** → 장신구·가구·재료가 수백 개 개별 인스턴스로 `life`에 들어가면 요청마다 읽기/쓰기 바이트가 늘어남(성능 미측정).
- **[제안]** 재료는 스택 `{재료id: 개수}`(작은 맵), 개별 인스턴스(장신구·가구·거래 중 물건)는 **별도 표**(`items` 또는 `market_items`)로 빼는 것을 검토. 최소한 거래 중인 물건은 캐릭터 줄 밖(에스크로 표)에 있어야 함.

### 3-6. 장신구·가구·재료에 재사용할 구조 [제안]
- 장신구 인스턴스: 장비 모양 `{id, slot, st/tier, g/quality, o}` 그대로 + `by`(제작자 user_id·닉), `at`(제작 시각), `src`(제작/구매/보상). `itemStats`·`optText`·`optScore` 재사용 가능.
- 재료 스택: `life.mat = {재료id: 개수}` — `pots`·`res`처럼 숫자 맵. 최대치는 재료마다 상수.
- 물고기·작물을 재료로 쓸 때: 지금은 개별(크기·무게·확정 판매가 p). 요리·장신구 재료로 쓰려면 "등급별 공용 재료"로 바꾸는 변환 버튼(예: 물고기 → 생선살 n개)이 필요. **자동 판매(`fsell`, `farm.sell`)는 얻는 순간 팔아 버리므로 재료 보관과 충돌** → 자동 판매 대상에서 "재료로 보관" 옵션 필요.

---

## 4. 경매장 · NPC 시장 구현 검토 (요청서 14)

### 4-1. 지금 거래가 없는 이유 [사실]
- 기획서(v0.8, CLAUDE.md "웹 게임" 절): "귓속말·친구·선물·거래 없음 (친목 우려)". 코드에 다른 사람 캐릭터의 아이템·골드를 바꾸는 API가 없음. 프로필(`/api/profile`)·랭킹은 읽기만.
- 유일한 '다른 사람에게 돈이 가는' 경로: 잭팟 레이드(당첨자 풀 → 참가자, DO가 직접 SQL 증감).

### 4-2. 재사용 가능한 모듈 [사실]
| 모듈 | 위치 | 경매장에서 쓸 곳 |
|---|---|---|
| `play()` 낙관적 잠금 | index.js:422 | 판매 등록(물건을 캐릭터에서 빼기), 구매(골드 빼기), 수령 |
| `spend(c, n, k)` + `fundAdd` | index.js | 구매 골드 차감 + 마을 금고 1% 자동 적립 + 지출 기록(`cnt[k]`) |
| `SET gold = gold + ?, ver = ver + 1` | jack.js finish | 판매 대금을 판매자에게 **잠금 없이** 더하기 (판매자가 동시에 다른 요청 중이어도 ver가 올라가 그쪽이 다시 계산 → 대금 안 사라짐) |
| Durable Object + 알람 | raid.js·jack.js | 시장 하나를 DO 'main'으로 두어 구매를 한 줄로 세움(직렬화), NPC 주기 처리 |
| settings 표 | maint.js 패턴 | 시장 켜기/끄기, NPC 예산, 수수료 같은 실행 중 조정값 |
| 크론 5분 / 정각 | scheduled | NPC 수요 회복·만료 반환·오래된 거래 기록 정리 |
| activity 로그 | `log()` | 거래 기록(지금은 글자) |
| guard.js `scan`, `access`, `groups` | guard.js | **자전 거래 감시**: 같은 IP·기기 묶음끼리 거래 표시 |
| `rejects` + `bumpReject` | guard.js | 이상한 요청 반복 감시 |
| `char_snap` / `restore` | guard.js | 사고 시 개인 되돌리기 (단, 4-5 위험 참고) |
| `storeMove` | index.js | 가방↔보관함 옮기기 규칙(넘치면 통째로 거절) |
| `want` 합계 확인 | `/api/fish/sell` | 확인 창 가격과 서버 가격이 다르면 거절 = 가격 바뀜 보호 |
| `bsOpen`·`ask`·`itip` | game.html | 시장 창·확인 창·설명 |
| 주민 이름 `NPC_NAMES` | game-rules.js | NPC 거래 내역 표시 이름 |

### 4-3. 새로 개발할 것 [제안]
- D1 표: `market_items`(전역 ID 인스턴스 보관=에스크로), `market_listings`(등록: 판매자, 물건 또는 스택 재료·수량, 정가, 상태 open/sold/canceled/expired, 만료 시각, 요청 키), `market_mail`(받을 물건·골드 우편함: 구매자 물건, 판매자 대금, 만료 반환), `market_trades`(거래 기록: 구매자·판매자·NPC 여부·가격·수수료·시각), `market_npc`(품목별 NPC 수요/공급 상태), `market_stats`(일별 집계).
- API: 등록·취소·목록(검색·필터·페이지)·구매·우편 수령·내 거래 기록·관리자(일시 정지·강제 내림·되돌리기·NPC 설정).
- 서버 로직: 기준 가치 계산(재료 가치 + 제작비 × 품질), 마진 5% 단계 검증, NPC 구매(예산·제한·가중치), NPC 공급(부족 감지·상한), 수수료, 만료 처리.
- 화면: 경매장 건물·창(목록·필터·수량 선택·마진 위아래 키/버튼), 우편함 알림.
- 운영: 시장 지표 집계, 이상 거래 감시 규칙(guard.js에 추가).

### 4-4. 원자성 — 두 캐릭터를 함께 바꾸는 방법 후보 [제안]
지금 구조(캐릭터마다 ver 잠금, 한 줄 통째 쓰기)에서는 "구매자 줄과 판매자 줄을 한 번의 `play()`로 동시에 바꾸기"가 불가능. 그래서 **물건과 돈이 캐릭터 줄 밖의 중간 표를 거치게** 하는 것이 핵심.

**후보 A — 에스크로 표 + 우편함 (추천 바탕)**
1. 등록: 판매자 `play()`에서 물건을 `life`에서 빼고, 같은 처리 안에서 `market_items`/`market_listings`에 넣음. 캐릭터 저장과 등록 INSERT를 **한 batch**로: `[UPDATE characters … WHERE ver = ?, INSERT INTO market_listings … SELECT … WHERE changes() = 1]` 형태로 캐릭터 저장이 성공했을 때만 등록되게. **[추정: `changes()`를 batch 안 다음 문장에서 이렇게 쓸 수 있는지 D1에서 시험 필요]** 대안: 등록 행에 요청 키(UNIQUE)를 두고, 캐릭터 저장 뒤 등록 INSERT가 실패하면 다음 접속 때 `life.mkPend`(보류 목록)를 보고 다시 시도 또는 물건 반환.
2. 구매: 구매자 `play()`에서 `spend`로 골드를 빼고, 같은 batch에서 `UPDATE market_listings SET status='sold', buyer=? WHERE id=? AND status='open'`. 0줄 바뀜(이미 팔림)을 batch가 오류로 보지 않으므로, **(a) 시장 DO 하나가 구매를 한 줄로 세워 먼저 "판매 확정"한 뒤 그 결과로 구매자 play()를 진행**하거나, **(b) 오류를 내는 가드 문장**(예: CHECK 제약이 걸린 가드 표에 `INSERT … SELECT 1 WHERE (SELECT status …) <> 'open'`)으로 batch 전체를 되돌리게 함. (b)는 SQLite 트릭이라 반드시 시험 필요.
3. 정산: 판매 대금은 `market_mail`(우편)에 넣고 판매자가 접속해 `play()`로 받기, 또는 jack.js처럼 `SET gold = gold + ?, ver = ver + 1`로 바로. 물건은 구매자 우편으로 → 수령 시 `life`에 넣음(가방이 꽉 차면 우편에 남김).
4. 만료·취소: 상태를 바꾸는 문장이 `WHERE status='open'` 조건 한 번에 이기는 쪽만 진행 → 그 뒤 우편으로 반환.

**후보 B — 시장 Durable Object 하나로 직렬화**
- 모든 등록·구매·취소를 DO 'market' 한 곳으로 보내 차례로 처리. 같은 물건을 두 사람이 동시에 사는 경합이 원천적으로 사라짐. 상태는 D1에 쓰고(DO storage는 보조), 캐릭터 쪽은 여전히 `play()`로 골드·물건을 넣고 빼야 하므로 A의 우편함과 함께 써야 함.
- 장점: 경합 단순. 단점: DO 한 곳 장애 시 시장 전체 정지, DO 요청 수가 무료 한도에 더해짐(**미측정**).

**후보 C — 캐릭터 줄 대신 아이템을 모두 별도 표로**
- 장기적으로 가장 깔끔하지만 기존 `life` 구조 대이전이 필요 → 초기 범위로는 과함. **[제안: 장신구·재료부터 새 표로 시작하고 기존 물고기·작물·장비는 등록 순간에만 표로 옮기기]**

### 4-5. 위험과 방지책 [제안]
| 위험 | 생기는 경로 | 방지책 |
|---|---|---|
| 복제 | 등록 후 캐릭터 저장 실패인데 등록은 남음 / `restore`로 판매자 줄을 판매 전으로 되돌림 / D1 Time Travel 부분 되돌리기 | 등록·저장을 batch로 묶기, 요청 키 UNIQUE, **`restore` 때 그 사람의 거래 기록을 보여 주고 경매장 물건 ID를 대조**(되돌린 줄에 이미 판 물건이 있으면 제거), 거래 기록을 캐릭터 사본과 별도 보관 |
| 이중 정산 | 같은 구매 요청 두 번, 우편 수령 두 번 | `status` 조건부 UPDATE, 우편 행 `claimed_at` 조건부 UPDATE, 요청 키 |
| 동시 구매 | 두 사람이 같은 물건 | `WHERE status='open'` 한 번만 성공 / 시장 DO 직렬화 |
| 자전 거래(본인 부계정) | 같은 IP·기기 계정끼리 시세 밖 가격 | 자기 물건 구매 금지, guard.js `groups`로 같은 묶음 거래를 flags에 기록, 가격 하한/상한(기준 가치의 몇 % 안) |
| 가격 조작 | 싹쓸이 후 비싸게 재등록 | 1인 등록 수 상한, 같은 품목 하루 구매 상한, 수수료 |
| NPC 차익 | NPC가 사 주는 값 > 만드는 원가 또는 NPC 판매가 < NPC 구매가 | NPC 구매가는 늘 기준 가치 이하, NPC 판매가는 기준 가치 이상, 같은 물건 NPC 재판매 금지, 예산 상한 |
| 제작-분해 반복 | 제작 원가 < 분해 회수 가치(파편·재료) 또는 상점 즉시 판매가 | 분해 회수 = 재료 가치의 일부(예: 30~50%), 즉시 판매가 < 재료 기준 가치 |
| NPC 예산 독점 | 한 사람이 NPC 수요를 다 가져감 | 유저별·품목별 하루 NPC 판매 상한, 예산 회복 주기 |
| 화면 신뢰 | 화면이 보낸 가격·품질 | 서버가 인스턴스 표에서 다시 읽음, `want` 합계 확인 |
| 우편 미수령 | 가방이 꽉 참 | 우편 보관 기간·자동 반환 규칙 |

### 4-6. 원가 추적 [사실/제안]
- 지금 물고기·작물은 얻는 순간 판매가 `p`가 정해져 저장되지만 **얻은 경로(직접/자동 생활/화면 보호기)·드는 비용은 기록 안 함**. 장비는 뽑기 비용이 개별 장비에 안 붙음. **[사실]**
- **[제안]** 원가 대신 "시스템 기준 가치"(재료 표 가격의 합 + 제작비)를 서버 상수로 두고 시장 거래가와 분리. 구매한 재료로 만든 것인지 직접 캔 것인지는 구분하지 않는 편이 단순.

---

## 5. 제작 · 장신구 구현 검토 (요청서 15)

### 5-1. 재사용 가능한 랜덤 옵션 시스템 [사실]
- `OPTS`(16종: 공격·치명·치명피해·공속·필살·보스·흡혈·골드·경험치·체력·방어·마방·회피·회복·물약·이동), 무기용 `W_OPTS` / 방어구용 `A_OPTS`.
- 줄 수 `OPT_N`(빈약 0 ~ 신화 3), 세기 `OPT_G`(0.8~1.85), 값 = `w 범위 × (1 + 0.2×(단계−1)) × OPT_G`, 상한 `OPT_MAX`(치명 10·치명피해 40·필살 5·골드 20·경험치 20·이동 20), `optVal`·`optRange`.
- 한 줄만 다시: `rollOneOpt(slot, st, g, avoid, hi)`(같은 옵션 겹침 방지, hi = 두 번 굴려 큰 쪽), `rerollOpts`.
- 생활 옵션 키(`fishP, fishC, fishZ, farmP, gather, lucky, cafeP`)는 `FX_N`·`derive`에 있지만 **장비 옵션 풀(`W_OPTS/A_OPTS`)에는 없음** → 장신구용 풀(`ACC_OPTS`)을 새로 만들면 됨.

### 5-2. 등급 7개 ↔ 품질 6단계 [제안]
| 품질(기획) | 기존 등급 후보 | OPT_N | OPT_G |
|---|---|---|---|
| 조잡함 | poor | 0 | .8 |
| 보통 | normal | 1 | 1 |
| 우수함 | uncommon | 1 | 1.1 |
| 뛰어남 | rare | 2 | 1.25 |
| 걸작 | epic(또는 legend) | 2(3) | 1.4(1.6) |
| 전설 | myth | 3 | 1.85 |
- 7→6이라 하나가 빠짐. 기존 `GRADES`를 그대로 쓰면 장비와 장신구 색·이름이 섞여 혼란 → **[제안] 장신구는 별도 표 `QUALITY`를 만들고 계산 함수만 공유**.

### 5-3. 17부위 장신구를 붙일 때 충돌 지점 [사실]
| 위치 | 지금 | 충돌 |
|---|---|---|
| `toChar` (index.js:302) | `'weapon' in c.equip \|\| 'acc' in c.equip`면 **`oldGear()` → 장비 전부 초기화** | 장신구를 `c.equip.acc` 같은 키로 두면 큰 사고. 다른 이름 또는 별도 칸(`life.acc` / 새 열 `acc`) 필요 |
| `SLOTS`, `WEAPON_SLOTS`, `ARMOR_SLOTS` | 6칸 | `SLOTS`에 더하면 치트(`Object.keys(SLOTS)` → `maxSt`, `makeItem`), `enhAllMax`(매일 의뢰 '강화'), `ITEM_NAMES` 접근이 깨짐 |
| `derive` | 방어구 3칸 + 지금 클래스 무기만 수치 합산 | 장신구 수치 합산 루프 추가 필요 |
| `gearFx` | 방어구 3 + 클래스 무기의 옵션만 | 장신구 옵션 합산 추가. `pureFx`(던전·레이드)도 gearFx를 쓰므로 같이 들어감 → 의도 확인 필요 |
| `enhSum`, 랭킹 `ENH_SUM`, 강화왕 `KINGS.enh` | 6칸 이름 고정 | 장신구 강화가 생기면 따로 셈 |
| `meOut` | `equip` 통째로 보냄 | 화면 장비창(game.html)에 17칸 새 UI |
| `lookRow`(town.js) | 겉모습만 | 장신구가 겉모습에 안 보이면 영향 없음 |
| 스킨 | `hats` 문자열 목록·`c.hat` 등 | 장신구와 데이터상 충돌 없음 (UI 탭만 겹침) |
| `char_snap` | 열 목록 자동 | 새 열을 만들어도 사본에 자동 포함 |
- **[제안]** 저장: `characters`에 새 JSON 열 `acc`(= {r1..r10, n1, n2, e1, b1..b4} 착용) + 해금 수 `life.accOpen`. 효과는 `accFx(c)`를 만들어 `statFx`/`pureFx`/`deriveSteps`에 한 줄씩. 상한은 기존 `OPT_MAX` 방식(합계에 상한을 두려면 `derive`에서 따로 자름).

### 5-4. 분해 · 차익 루프 [사실/제안]
- **[사실]** 장비 분해 = 골드 0, 파편 `SHARD_ST[단계] × GRADES.d`만. 파편 쓰는 곳 = 옵션 변경권 3종뿐(파편 12만/48만/120만). 판매할 곳이 없어 지금은 **골드로 되돌아가는 루프 없음**.
- **[제안]** 장신구가 경매장·NPC에 팔리면 "분해 → 재료/파편 → 제작 → NPC 판매"가 닫힌 고리가 됨. 분해 회수 가치 < 제작 원가 × (1 − 최소 손실), NPC 구매가 상한 < 제작 기준 가치를 서버 상수로 보장하고, 시험 계산(시뮬)로 확인 필요.

### 5-5. 제작 대기열 · 오프라인 완료 패턴 [사실]
- 텃밭: 심을 때 결과(작물·무게·값)와 `r`(다 자라는 시각)을 미리 저장 → 수확 요청 때 `at >= r`인지 확인. 서버가 따로 깨어 있을 필요 없음 → **제작 대기열에 그대로 쓸 수 있는 패턴**(시작 때 결과 확정, 완료 시각 저장, 받을 때 확인).
- 알바: `workSettle(w, kind, now)` = 마지막 정산 뒤 흐른 시간 × 시간당 생산, 상한 `cap` → 연속 생산형(예: 자동 공방)에 재사용 가능.
- 화면 보호기·자리 비움: `saverLife`, `offlineLife` — 시간으로 기대값 지급.
- **[제안]** 결과를 시작할 때 확정하면 "완료 직전에 취소하고 다시"로 좋은 결과를 고르는 꼼수가 막힘(텃밭과 같음). 화면에는 완료 전까지 품질을 숨기는 `lifeOut` 방식 재사용.

---

## 6. 성능 · 운영 (요청서 20)

### 6-1. 무료 요금제 한도 [사실/추정]
- **[사실, CLAUDE.md]** Cloudflare 무료 한도(하루 요청 10만 번 등)를 넘으면 한국 오전 9시까지 서버가 1027 오류 → 화면 "오늘 서버를 다 썼어요"(`showLimit`). D1 하루 쓰기 한도 초과 오류도 `index.js fetch`에서 잡아 429.
- **[추정, 공식 문서 기준·이 프로젝트 미확인]** D1 무료: 하루 읽은 줄 500만·쓴 줄 10만·저장 5GB. Durable Object 무료 한도도 따로 있음. 경매장 목록 조회는 "읽은 줄"을 크게 늘릴 수 있으므로 목록 캐시(30초~1분, `RANK_MEM` 방식)가 필요.
- **[사실]** 요청 하나당 기본: 캐릭터 SELECT 1 + UPDATE 1 (+ activity INSERT, + 랭킹표 등 after). `tops()`·`world()`는 메모리에 잠깐 기억.

### 6-2. 실측 기록 [사실, CLAUDE.md]
- 2026-11-20 로컬(wrangler dev) 30명 동시 접속 90초: 끊김·오류 0, 핑 중간 0ms·최대 12ms, 저장 응답 중간 8ms·95% 13ms, 한 사람이 받는 메시지 초당 약 61개. **운영 서버 실측이 아님.**
- 2026-11-24 운영 지연: 한국 요청을 미국에서 처리해 클릭 약 2초 → Smart Placement 후 `Cf-Placement: remote-ICN`, 간단 요청 약 0.36초. 게임 버튼 0.4~0.5초는 **예상치**(로그인 필요해 직접 못 잼).
- 경매장·NPC 일괄 처리·인스턴스 증가에 대한 성능은 **측정한 적 없음**.

### 6-3. 크론 · 로그 보관 [사실]
- 크론 5분. 정각 첫 5분에 정리: activity 90일, chronicle 60일, signups 8일, access 60일, errlog 14일, 만료 세션. char_snap 7.5일. claude_log는 90일(별도). 
- NPC 시장 주기 처리(수요 회복 등)는 이 크론에 붙이거나 시장 DO 알람으로 가능.

### 6-4. 관리자 설정 가능 범위 [사실]
- 실행 중 조정: 점검 on/off·문구, 고정 공지, 전직 할인 on/off, 방송 보너스, 레이드·빙고·점프·잭팟 열기/종료, 클로드 NPC on/off.
- 그 밖 가격·확률·품질·예산·상한·레시피: **코드 상수 → 배포 필요**.
- **[제안]** 경매장은 `settings` 키 하나(`market` = {on, fee, npcBudget, npcBuyMul, npcSellMul, listMax, …})를 두고 관리자 운영 탭에서 고치게. 레시피·기준 가치처럼 큰 표는 코드 상수로 두되, 긴급 조정용 배율만 settings로.

### 6-5. 시장 지표에 쓸 기존 기록 [사실]
- `activity`(kind + 글자 detail, 90일): 예) `gacha` "무기 뽑기 100회 -비용 …", `fish-sell` "N마리 골드", `crop-sell`, `shard-buy`, `event-buy`, `gdg`, `raid` 등. 숫자가 글 안에 있어 집계는 파싱 필요.
- `life.cnt`: 지출 `gachaG·skgG·enhG·wishG·potG·skinG`, 수입 `fishG·cropG·cafeG·huntG`, 활동 `fish·crops·wood·stone·trees·rocks·kills…` (지출·수입 키는 2026-11-23부터, 사람마다 `life.st0`부터).
- `life.earn`(번 돈 누적, 랭킹용), `village.fund`(금고), `fishing`·`farming` 표(랭킹 기록).
- **없는 것**: 골드 생성/소멸 원장, 시간대별 경제 집계, 재료 보유량 통계, 시장 거래 기록. → 경매장에는 처음부터 `market_trades` + 일별 `market_stats` 필요.

---

## 7. 재사용 가능한 기존 기능 / 새로 개발할 기능

| 분야 | 재사용 (근거) | 새로 개발 |
|---|---|---|
| 서버 처리 틀 | `play()` ver 잠금, `GAME` 경로 표, `fail()`, `_` 키 제거 | 멱등 요청 키, batch 가드 문장 |
| 골드 | `spend` + `fundAdd` + `cnt` 지출 키, `SET gold = gold + ?, ver = ver + 1`(jack.js) | 수수료 · 골드 원장 |
| 인스턴스 | 장비 모양 `{id,slot,st,g,o}`, `itemStats`, `optText`, `optScore` | 전역 ID, 제작자·품질 칸, 별도 인스턴스 표 |
| 스택 재료 | `pots`·`res`·`rsc` 같은 숫자 맵, `storeMove` | 재료 표·최대치·창고 |
| 랜덤 옵션 | `rollOpts`, `rollOneOpt`, `optVal`, `OPT_MAX`, 변경권 | 장신구 옵션 풀(전투+생활), 품질 표 |
| 시간 정산 | 텃밭 `{at, r}` + `lifeOut`, `workSettle`, `saverLife` | 제작 대기열 |
| 실시간·주기 | DO + 알람(raid/jack), 크론 5분 | 시장 DO(선택), NPC 주기 처리 |
| 감시·운영 | guard.js `scan`·`groups`·`rejects`, activity, char_snap, settings, 관리자 탭 틀 | 자전 거래 규칙, 시장 지표 탭, 시장 일시 정지 |
| 화면 | `bsOpen` 건물 창, `ask`, `itip`, `uik` 키보드 조작, 확인 창 합계(`want`) | 경매장·장신구 17칸·제작·마진 조절 UI |

## 8. 위험 요소와 방지책 (요약)
1. **`c.equip.acc` 키 → 장비 초기화** (`toChar`의 oldGear 조건) → 장신구는 다른 칸/열 이름.
2. **8자리 장비 ID 충돌** → 거래 물건은 전역 ID로.
3. **두 캐릭터 동시 변경 불가** → 에스크로 표 + 우편함 + 조건부 UPDATE, 필요하면 시장 DO 직렬화.
4. **batch에서 0줄 UPDATE는 실패가 아님** → 가드 문장 또는 DO에서 먼저 확정. 반드시 시험.
5. **`after` 단계는 비원자적** → 경매장 핵심 쓰기는 `after`에 두지 말 것.
6. **사본 되돌리기(`restore`)·Time Travel이 판 물건을 되살림** → 되돌릴 때 시장 기록 대조 절차.
7. **멱등 키 없음** → 등록·구매·수령에 요청 키 UNIQUE.
8. **자동 판매가 재료를 팔아 버림** → 재료 보관 선택지.
9. **NPC·분해 차익 루프** → 가격 상하한 불변식 + 시뮬레이션.
10. **조정값이 대부분 코드 상수** → 시장 settings 키와 긴급 배율.
11. **무료 한도** → 목록 캐시, NPC 처리는 정각 한 번 몰아서, 거래 기록 보관 기간.

## 9. 구현 의존관계 순서 제안 [제안]
1. 전역 아이템 ID · 인스턴스 표(또는 거래용 에스크로 표) · 재료 스택 저장(`life.mat`) 설계 확정
2. 생활 레벨·재료 획득(생활 개편) → 재료가 생겨야 제작·시장이 의미 있음
3. 장신구 데이터(칸 `acc` 열, `QUALITY`, `ACC_OPTS`, `accFx`) + 장착 UI (제작 없이 관리자 지급으로 먼저 시험)
4. 제작(레시피 상수, 재료·골드 차감 = `play()` 안, 대기열 = 텃밭 패턴)
5. 경매장 유저 간 거래(등록·구매·우편·만료) + 거래 기록
6. NPC 구매 → NPC 공급 (예산·상하한, 크론/알람)
7. 시장 지표·관리자 탭·자전 거래 감시
8. 가구·하우징·요리 (후속)

## 10. 필요한 관리자 설정값 [제안]
- 시장: 켜기/끄기, 일시 정지(구매만/전체), 판매 수수료 %, 등록 수수료, 1인 등록 상한, 등록 기간, 우편 보관 기간, 가격 하한/상한(기준 가치 대비 %), 마진 단계(5%)·품질별 마진 상한.
- NPC: 하루 전체 예산(금고 연동 여부), 유저별·품목별 하루 판매 상한, 수요 회복 속도, 구매가 배율(기준 가치 대비), 공급 주기·상한·고급품 공급 금지 등급, 유저 매물 우선 규칙.
- 제작: 품질 확률 배율, 생활 레벨 보정 계수, 분해 회수율, 긴급 레시피 끄기.
- 감시: 자전 거래 의심 기준(같은 IP·기기 묶음, 기준 가치 대비 가격 차).

## 11. 검증(테스트) 시나리오 [제안]
1. 같은 물건을 두 계정이 동시에 구매 → 한 명만 성공, 골드 한 번만 빠짐.
2. 같은 구매 요청을 2번 연속 전송(네트워크 재시도) → 한 번만 처리.
3. 등록 직후 판매자가 다른 요청을 연속(ver 충돌) → 물건이 사라지거나 두 개가 되지 않음.
4. 구매 처리 도중 Worker 강제 중단(로컬 wrangler dev 종료) → 다시 켠 뒤 골드·물건 합계 보존.
5. 판매자가 사냥 중·레이드 중·오프라인일 때 판매 → 대금이 우편/잔액에 정확히 들어감, 사냥 정산과 겹쳐도 안 사라짐(jack.js 방식 ver 증가 확인).
6. 구매자 가방 꽉 참 → 우편에 남고 나중에 수령.
7. 등록 취소와 구매가 동시에 → 둘 중 하나만.
8. 만료 반환과 구매가 동시에 → 둘 중 하나만.
9. 관리자 `restore`로 판매자 되돌리기 → 판 물건 복제가 생기지 않는지.
10. 자기 물건 구매 시도 / 같은 IP·기기 계정 간 거래 → 거절 또는 flags 기록.
11. NPC 구매가 기준 가치 초과하지 않음, NPC 판매 후 즉시 NPC에 되팔아 이득 없음.
12. 제작 → 분해 → 재제작 반복의 기대 골드가 음수.
13. 장신구 17칸 착용·해제·판매 시 `derive` 수치가 정확히 늘고 줄어듦, 화면 표시와 서버 계산 일치(`deriveSteps`).
14. 기존 캐릭터(장신구 칸 없음) 읽기 → 장비 초기화가 일어나지 않음(`oldGear` 조건 회귀 시험).
15. 기존 기능 회귀: 뽑기·장비 가방·옵션 변경·물고기/작물 판매·창고·자동 판매·레이드 보상·화면 보호기 정산.
16. 무료 한도: 30명 시뮬로 경매장 목록·구매 요청 수와 D1 읽은 줄 수 측정(로컬).
17. 마이그레이션: 로컬 DB(`테스트 데이터 다시 복사.bat`)에 새 migration 적용 → 기존 계정 정상, 되돌리기(Time Travel 북마크 기록) 절차 확인.

## 12. 확인할 수 없었던 것
- 운영 DB의 실제 장비·물고기·작물 보유 수, 전역 장비 개수(ID 충돌 실제 위험), `life` 최대 크기: 운영 접속 금지로 **확인 불가** (로컬 2계정만 측정).
- D1 batch 안 `changes()` 동작, 0줄 UPDATE 시 batch 동작: **시험 안 함**.
- `after`·잭팟 풀 비우기 사이 실패가 실제로 있었는지: activity/errlog 운영 조회 필요.
- Durable Object·D1 무료 한도의 정확한 현재 수치: Cloudflare 대시보드·공식 문서 확인 필요.
