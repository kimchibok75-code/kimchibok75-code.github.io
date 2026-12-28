// 2026-12-28 공개 전 사냥터 스위치 (assets/js/game-sky.js). `wrangler dev … --var SKY:1`로 켠 테스트 서버에서만 켜짐 — 진짜 서버엔 이 값이 없음
//   index.js가 맨 처음 불러와야 함 (규칙 파일들보다 먼저 정해져야 해서)
import { env } from 'cloudflare:workers';
globalThis.__CBT_SKY = env?.SKY === '1';
