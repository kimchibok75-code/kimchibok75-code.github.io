# 김치복 홈페이지

림월드 유튜버 **김치복** 공식 홈페이지와 **치복 온라인** 게임입니다. 홈페이지는 Cloudflare Pages에서 제공하고, 게임 API와 홈페이지 데이터 갱신은 별도 Cloudflare Workers가 담당합니다.

## 1. 내 컴퓨터에서 테스트

Node.js 20 이상이 필요합니다.

- **홈페이지 미리보기**는 저장소 루트에서 `npm run dev`를 실행하고 http://localhost:5173 을 엽니다.
- **치복 온라인**은 Windows에서 '테스트 서버 켜기.bat'을 실행합니다. http://localhost:5173/game.html 은 기본적으로 같은 PC의 8787번 포트에서 실행 중인 테스트 API에 연결합니다.
- **로컬 DB 초기화 또는 갱신**이 필요하면 `game-worker` 폴더에서 `npx --yes wrangler@4.45.0 d1 migrations apply kimchibok-game --local`을 실행합니다.
- **서버 없이 단위 테스트**는 저장소 루트에서 아래 PowerShell 명령으로 실행합니다.

```powershell
node --test (Get-ChildItem game-worker/test/*unit.mjs).FullName
```

## 2. 배포 및 데이터 갱신

- **사이트**는 `main`의 마지막 커밋을 기준으로 배포합니다. 커밋 후 '사이트 올리기.bat'을 실행하면 Cloudflare Pages의 `kimchibok` 프로젝트에 올라갑니다. 빌드만 확인하려면 `node scripts/deploy-site.mjs --dry`를 실행합니다.
- **게임 서버**는 `game-worker`에서 별도로 배포합니다. 공용 게임 규칙이나 API가 바뀌면 사이트와 게임 서버 양쪽에 같은 커밋의 변경을 반영합니다. 운영 절차는 `CLAUDE.md`를 참고하세요.
- **홈페이지 데이터**는 `worker`의 예약 작업이 갱신합니다. 카페·유튜브·스팀 주간 순위 등은 Cloudflare KV에서 제공하며, 사이트는 요청에 실패하면 저장소의 JSON을 사용합니다. 알림 설정은 `config/site.json`과 Worker의 운영 설정을 참고하세요.

### 경매장 변경 배포

1. 배포 전에 현재 Pages 배포 ID와 게임 Worker 버전 ID를 기록합니다. 게임 서버의 '/api/health'에서 'build'와 'marketProtocol'을 확인할 수 있습니다.
2. 같은 커밋의 게임 Worker를 먼저 배포하고, 이전 화면에서 로그인·진행 저장·경매장 거래를 확인한 뒤 사이트를 배포합니다. 새 화면이 사용하는 경매장 거래 주소는 버전을 포함합니다.
3. 가격·수수료 계산이나 요청 형식이 호환되지 않게 바뀌면 서버와 화면의 경매장 버전을 함께 올립니다. 이전 버전 거래를 유지할 수 없다면 해당 거래를 먼저 중단한 뒤 두 배포를 교체합니다.
4. 배포 후 새 화면에서 로그인·진행 저장·경매장 구매 및 재요청을 확인합니다. 한쪽 배포에 실패하면 기록한 직전 배포를 기준으로 사이트와 Worker의 호환 조합을 복구합니다. Worker를 되돌리기 전에 현재 DB 구조를 지원하는지 확인합니다.

## 3. 내용 수정하기

### 방송 일정 — `data/schedule.json`
```json
{
  "weekly": [{ "days": [5, 6, 0], "time": "21:00", "title": "정기 생방송", "platform": "chzzk" }],
  "events": [{ "date": "2026-12-24", "time": "20:00", "title": "크리스마스 특별 방송", "note": "합방" }],
  "off": ["2026-11-21"]
}
```
`days`: 0=일 1=월 … 6=토. `off` 는 휴방일. 지난 날짜에는 치지직 다시보기 기록이 자동으로 표시됩니다.

### 모드 추가
- **구글 시트**에 추가하면 → 매일 자동 반영 (시트 형식: 이름 / 설명 / 버전 / 링크 열 그대로).
- 시트 말고 사이트에만 넣고 싶으면:
  ```bash
  node scripts/add-mod.mjs "https://steamcommunity.com/sharedfiles/filedetails/?id=1234" "한 줄 설명" 필수
  ```
  카테고리를 생략하면 **추천** 탭에 들어갑니다. 이름 · 썸네일 · 구독자 수 · 지원 버전은 스팀에서 자동으로 가져와요.
  삭제: `node scripts/add-mod.mjs --remove "<링크>"`

### 링크 · 문구 — `config/site.json`
채널 주소, 카페 · 디스코드 링크, 소개 문구 등.

## 파일 구조

```
index.html               페이지
assets/css/style.css     디자인 (글래스모피즘, 다크/라이트)
assets/js/app.js         화면 동작
config/site.json         링크 · 채널 · 알림 설정
data/*.json              자동으로 갱신되는 데이터 (직접 수정은 schedule.json 만)
scripts/update.mjs       데이터 수집 + 알림 발송
game.html                치복 온라인 화면
scripts/add-mod.mjs      모드 직접 추가
game-worker/             치복 온라인 API, D1 마이그레이션, 테스트
worker/                  홈페이지 데이터 갱신 Worker
```

선택: `STEAM_API_KEY` 시크릿을 넣으면 주간 순위를 스팀 공식 API로 가져옵니다(없어도 동작).
