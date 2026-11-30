// 2026-11-29 홈페이지 자동 갱신 (유튜브 · 팬카페 · 창작마당 주간 순위)을 GitHub에서 이 서버로 옮김
//   GitHub가 5분마다 데이터를 커밋하던 자동 실행이 계정 숨김의 원인으로 보여서 → 이제 커밋 없이 KV(STATE)에 저장하고 /data/<이름>.json 으로 내줌
//   계산은 이 컴퓨터의 scripts/update.mjs와 같은 코드 (scripts/lib-core.mjs가 파일 대신 KV를 씀)
import cfg from '../../config/site.json';
import { setConfig, ENV, STORE, steamDetails } from '../../scripts/lib-core.mjs';
import { run } from '../../scripts/update.mjs';

const EVERY = { live: 10, cafe: 10, youtube: 30, workshop: 360, mods: 720 };   // mods = 모드 추천의 스팀 정보 (12시간, 2026-11-29 사용자)   // 몇 분마다
const KEEP = ['live.json', 'youtube.json', 'cafe.json', 'workshop.json', 'state.json', 'translations.json', 'modsteam.json'];
export const PUBLIC = ['live', 'youtube', 'cafe', 'workshop', 'modsteam'];   // 사이트가 읽는 것

export async function dataTick(env, force) {
  const now = Date.now(), last = JSON.parse((await env.STATE.get('data-last')) || '{}');
  const due = force ? Object.keys(EVERY) : Object.keys(EVERY).filter(k => now - (last[k] || 0) >= EVERY[k] * 60e3 - 20e3);
  if (!due.length) return null;
  for (const k of due) last[k] = now;
  await env.STATE.put('data-last', JSON.stringify(last));   // 먼저 적어 둠 → 1분 뒤 크론이 같은 일을 또 하지 않음
  const mem = {}, dirty = new Set();
  await Promise.all(KEEP.map(async n => { mem[n] = await env.STATE.get('d:' + n); }));
  // 2026-11-30 방송 기록(달력의 '방송함')도 여기서: 처음 한 번은 사이트의 예전 data/live.json 기록을 이어받음 (깃허브 자동 실행을 끄면서 빠졌었음)
  if (due.includes('live') && !mem['live.json']) try { const r = await fetch('https://kimchibok.pages.dev/data/live.json?t=' + now); if (r.ok) mem['live.json'] = await r.text(); } catch {}
  STORE.read = n => mem[n] ?? null;
  STORE.write = (n, t) => { mem[n] = t; dirty.add(n); };
  setConfig(cfg);
  Object.assign(ENV, { ONESIGNAL_APP_ID: env.ONESIGNAL_APP_ID, ONESIGNAL_REST_API_KEY: env.ONESIGNAL_REST_API_KEY, STEAM_API_KEY: env.STEAM_API_KEY });
  let failed = await run(due.filter(k => k !== 'mods'));
  if (due.includes('mods')) try { mem['modsteam.json'] = JSON.stringify(await modSteam()); dirty.add('modsteam.json'); } catch (e) { failed++; console.log('mods fail', e.message); }
  await Promise.all([...dirty].filter(n => KEEP.includes(n)).map(n => env.STATE.put('d:' + n, mem[n])));
  console.log('data', due.join(','), 'failed', failed, 'wrote', [...dirty].join(','));
  return { due, failed, wrote: [...dirty] };
}

// 모드 추천의 스팀 정보(썸네일 · 구독자 · 태그)만 따로 저장. 목록 자체(data/mods.json)는 사이트 파일이 원본이라 건드리지 않음
//   → 사이트(app.js)가 목록을 읽은 뒤 이걸 덮어씀. 순서 · 지운 모드는 원래처럼 게임 서버(/api/mods-order)에서 바로 적용
async function modSteam() {
  const db = await (await fetch('https://kimchibok.pages.dev/data/mods.json?t=' + Date.now())).json();
  const s = await steamDetails((db.items || []).map(m => m.steamId));
  if (!Object.keys(s).length) throw new Error('스팀 정보 0개');
  return { updatedAt: Date.now(), s };
}
