// §4 4.6일 차이 대사: '보유 골드 변화'와 '기록된 생성 − 소각'의 차이를 새로 찾은 흐름으로 얼마나 설명하는지
// 실행 (프로젝트 폴더): node plan/경제검증/F_재검증/금고장기/r4_recon.mjs
// 자료: plan/경제검증/data/econ_day.json (하루 합계 6개) · heist_act.json (도둑 사건 activity 기록, 닉네임은 읽지도 출력하지도 않음 — 사건 id · 금액만)
// 출력: r4_기간대사.csv · r4_일별대사.csv · r4_도둑사건_집계.csv · r4_결과.json
import { rd, econ, csv, json, sum, E8, DAY, KEYS_IN, KEYS_OUT } from './lib.mjs';
const E = econ(), t0 = E[0].at, t1 = E[E.length - 1].at, days = (t1 - t0) / DAY;
const H = rd('data/heist_act.json')[0].results;
const num = s => +String(s).replace(/,/g, '');
const idOf = d => (d.match(/\((h[0-9a-z-]+)/) || [])[1] || '';
// 1) 사건 기록 → 금액 흐름 (지급 시각 기준). 닉네임이 들어간 글은 숫자만 뽑고 버림
const ev = [];   // {at, id, k, g}
for (const r of H) {
  const d = r.detail, id = idOf(d); let m;
  if ((m = d.match(/^잭팟 ([\d,]+)/))) ev.push({ at: r.at, id, k: 'open', g: num(m[1]) });
  else if ((m = d.match(/^도주 성공.*\+([\d,]+)/))) ev.push({ at: r.at, id, k: 'escape', g: num(m[1]) });
  else if ((m = d.match(/^출소 · \+([\d,]+)/))) { ev.push({ at: r.at, id, k: 'release', g: num(m[1]) }); const a = d.match(/공범 .*\+([\d,]+)/); if (a) ev.push({ at: r.at, id, k: 'acc', g: num(a[1]) }); }
  else if ((m = d.match(/^매수 · 목격자 (\d+)명 × ([\d,]+) · 본인 \+([\d,]+)/))) { ev.push({ at: r.at, id, k: 'bribeMe', g: num(m[3]) }); ev.push({ at: r.at, id, k: 'bribeWit', g: num(m[1]) * num(m[2]), n: num(m[1]) }); }
  else if ((m = d.match(/^정직하게 살기.*기부 ([\d,]+)/))) ev.push({ at: r.at, id, k: 'honest', g: num(m[1]) });
  else if (/^체포/.test(d)) ev.push({ at: r.at, id, k: 'arrest', g: 0 });
  else if (/^감옥 보내기 실패|^관리자 감옥/.test(d)) ev.push({ at: r.at, id, k: 'admin', g: 0 });
}
const PAY = ['escape', 'release', 'acc', 'bribeMe', 'bribeWit'];   // 유저에게 들어간 골드 (기록 키 없음 → 지금 코드는 jpHsG)
const KN = { open: '잭팟 열림(사건 시작 금액)', escape: '도주 성공 → 범인 지급', release: '출소 → 범인 지급', acc: '출소 → 공범 지급', bribeMe: '매수 → 범인 지급', bribeWit: '매수 → 목격자 지급', honest: '정직 → 범인 골드 10%를 분수로 (유저 골드 나감)', arrest: '체포 (금액 없음)', admin: '관리자 감옥 (금액 없음)' };
const inW = (e, a = t0, b = t1) => e.at > a && e.at <= b;
const sumK = (k, a, b) => sum(ev.filter(e => e.k === k && inW(e, a, b)).map(e => e.g));
// 사건별 결과 (열린 금액이 어디로 갔는지)
const cases = {}; for (const e of ev) { const c = cases[e.id] ||= { open: 0, at: 0, out: '' }; if (e.k === 'open') { c.open = e.g; c.at = e.at; } if (['escape', 'release', 'bribeMe', 'honest'].includes(e.k)) c.out = e.k; if (e.k === 'honest') c.don = e.g; }
const opened = Object.values(cases).filter(c => c.at > t0 && c.at <= t1);
const byOut = k => sum(opened.filter(c => c.out === k).map(c => c.open));
const pending = sum(opened.filter(c => !c.out).map(c => c.open));
// 2) 기간 전체 대사
const d = k => (E[E.length - 1].cnt[k] || 0) - (E[0].cnt[k] || 0);
const recIn = sum(KEYS_IN.map(d)), recOut = sum(KEYS_OUT.map(d)), dGold = E[E.length - 1].gold - E[0].gold;
const pay = sum(PAY.map(k => sumK(k))), hon = sumK('honest');
// 쓰러짐 손해 (운영엔 기록 키 없음): 쓰러진 횟수 × 그 사냥에서 번 골드의 10%. 사냥 한 번 길이를 모르니 범위로
const died = d('died'), huntH = d('huntSec') / 3600, perH = d('huntG') / Math.max(1, huntH);
const lostLo = died * .1 * perH * .5, lostMid = died * .1 * perH * 1.5, lostHi = died * .1 * 64544940 * 4;   // 0.5시간 · 1.5시간 평균 사냥 / 최상위 시간당 × 4시간
const nNew = E[E.length - 1].n - E[0].n;
const gap = dGold - (recIn - recOut), explained = pay - hon;   // 쓰러짐 손해는 크기를 모르므로 따로 (넣으면 그만큼 다른 불명 유입이 있어야 맞음)
const rows = [
  ['보유 골드 변화 (기말 − 기초, 모든 캐릭터)', E8(dGold), '기록', `${E[0].day} → ${E[E.length - 1].day} (${days.toFixed(2)}일)`],
  ['기록된 생성 (운영 키 15개)', E8(recIn), '기록', 'svG는 fishG · cropG와 겹쳐 뺌'],
  ['기록된 소각 (운영 키 16개)', E8(recOut), '기록', '금고 1%는 소각 금액에 이미 들어 있음 (유저 부담 그대로, 금고는 따로 세는 숫자)'],
  ['기록 순증 (생성 − 소각)', E8(recIn - recOut), '계산', ''],
  ['차이 = 보유 변화 − 기록 순증 (설명이 필요한 몫)', E8(gap), '계산', ''],
  ['+ 도둑 사건 지급 합계 (지금 코드: jpHsG)', E8(pay), '사건 기록', `도주 ${E8(sumK('escape'))} · 출소 ${E8(sumK('release'))} · 공범 ${E8(sumK('acc'))} · 매수 본인 ${E8(sumK('bribeMe'))} · 매수 목격자 ${E8(sumK('bribeWit'))}`],
  ['− 정직 기부 (유저 → 분수, 지금 코드: hsOutG)', E8(-hon), '사건 기록', `${opened.filter(c => c.out === 'honest').length}건`],
  ['(따로) 쓰러짐 손해 추정 (지금 코드: lostG)', E8(-lostMid), '추정', `쓰러짐 ${died}번 · 범위 ${E8(lostLo)}~${E8(lostHi)}억 (사냥 0.5시간 평균 ~ 최상위 4시간)`],
  ['+ 새 캐릭터 시작 골드', 0, '추정', `캐릭터 ${nNew}명 늘어남, 시작 골드는 거의 0`],
  ['설명된 합계 (도둑 지급 − 정직 기부)', E8(explained), '계산', ''],
  ['남은 불명 (쓰러짐 손해 0이라면)', E8(gap - explained), '계산', '하루씩 봐도 매일 0.00억 근처'],
  ['남은 불명 (쓰러짐 손해를 넣으면)', `${E8(gap - explained + lostLo)}~${E8(gap - explained + lostHi)}`, '추정', `중간값 ${E8(gap - explained + lostMid)}억 = 쓰러짐으로 사라진 만큼 어딘가에서 기록 없이 더 들어왔어야 함 (불명)`],
  ['설명 비율 %', Math.round(explained / gap * 1000) / 10, '계산', ''],
  ['참고: 잭팟으로 열린 금액 (주 보고서 42.13억)', E8(sum(opened.map(c => c.open))), '사건 기록', `열린 사건 ${opened.length}건 = 실제 지급 ${E8(byOut('escape') + byOut('release') + byOut('bribeMe'))} + 정직(지급 안 됨) ${E8(byOut('honest'))} + 기간 끝에 아직 진행 중 ${E8(pending)}`],
  ['참고: 마을 금고 증가', E8(E[E.length - 1].fund - E[0].fund), '기록', `기록 소각(기부 뺌)의 1% = ${E8((recOut - d('giveG')) * .01)}억 (거의 같음)`],
];
csv('r4_기간대사.csv', ['항목', '억', '근거', '설명'], rows);
// 3) 하루씩
const drows = [];
for (let i = 1; i < E.length; i++) {
  const a = E[i - 1], b = E[i], dd = k => (b.cnt[k] || 0) - (a.cnt[k] || 0);
  const ri = sum(KEYS_IN.map(dd)), ro = sum(KEYS_OUT.map(dd)), dg = b.gold - a.gold;
  const p = sum(PAY.map(k => sumK(k, a.at, b.at))), h = sumK('honest', a.at, b.at), lm = dd('died') * .1 * perH * 1.5;
  drows.push([`${a.day}→${b.day}`, E8(dg), E8(ri), E8(ro), E8(ri - ro), E8(dg - (ri - ro)), E8(p), E8(-h), E8(dg - (ri - ro) - (p - h)), dd('died'), E8(-lm), E8(b.fund - a.fund)]);
}
csv('r4_일별대사.csv', ['구간', '보유변화', '기록생성', '기록소각', '기록순증', '차이', '+도둑지급', '-정직기부', '남은불명(쓰러짐 0)', '쓰러짐수', '쓰러짐손해추정(중간)', '금고증가'], drows);
// 4) 사건 종류별 집계 (기간 안 / 밖)
const krows = Object.keys(KN).map(k => [KN[k], ev.filter(e => e.k === k && inW(e)).length, E8(sumK(k)), ev.filter(e => e.k === k && !inW(e)).length, E8(sum(ev.filter(e => e.k === k && !inW(e)).map(e => e.g)))]);
csv('r4_도둑사건_집계.csv', ['종류', '기간 안 건수', '기간 안 억', '기간 밖 건수', '기간 밖 억'], krows);
json('r4_결과.json', { days, dGold, recIn, recOut, gap, pay, hon, lost: { lo: lostLo, mid: lostMid, hi: lostHi, died }, explained, unknown: gap - explained, unknownWithLost: [gap - explained + lostLo, gap - explained + lostHi], opened: sum(opened.map(c => c.open)), pending, perDay: { pay: pay / days, hon: hon / days, lost: lostMid / days } });
console.log('차이', E8(gap), '억 · 도둑 지급', E8(pay), '· 정직', E8(hon), '→ 남은 불명', E8(gap - explained), '억 (설명', (explained / gap * 100).toFixed(2) + '%) · 쓰러짐 넣으면', E8(gap - explained + lostLo), '~', E8(gap - explained + lostHi));
