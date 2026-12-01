// §3 운영 서버 경제 현황 (2026-11-30 최신 읽기 전용 자료 plan/경제검증/data/*.json) → 이 폴더의 CSV · 운영현황.md
// 실행 (프로젝트 폴더): node plan/경제검증/E_운영현황/prod-stats.mjs
import fs from 'node:fs';
const D = 'plan/경제검증/data', O = 'plan/경제검증/E_운영현황', rd = f => JSON.parse(fs.readFileSync(`${D}/${f}.json`, 'utf8'));
const chars = rd('chars'), econ = rd('econ_day').map(r => ({ day: r.day, at: r.at, ...JSON.parse(r.data) })), ccu = rd('ccu'), village = rd('village')[0], fountain = rd('fountain')[0];
const NOW = Math.max(...econ.map(e => e.at)), DAY = 864e5, js = v => { try { return typeof v === 'string' ? JSON.parse(v) : v || {}; } catch { return {}; } };
const csv = (name, head, rows) => fs.writeFileSync(`${O}/${name}.csv`, '﻿' + [head, ...rows].map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n'));
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); if (!s.length) return 0; const i = (s.length - 1) * p, lo = Math.floor(i); return s[lo] + (s[Math.min(s.length - 1, lo + 1)] - s[lo]) * (i - lo); };
const sum = a => a.reduce((x, y) => x + y, 0), eok = v => `${(v / 1e8).toFixed(2)}억`, man = v => `${Math.round(v / 1e4).toLocaleString()}만`;
const md = []; const P = s => md.push(s);
const tbl = (h, rows) => { P(`| ${h.join(' | ')} |`); P(`|${h.map(() => '---').join('|')}|`); rows.forEach(r => P(`| ${r.join(' | ')} |`)); P(''); };

// 유저 분류
const U = chars.filter(c => !c.skip).map(c => ({ ...c, cnt: js(c.cnt), hgr: js(c.hgr), res: js(c.res), work: js(c.work), cafe: js(c.cafe), seen: +c.seen || 0 }));
const act7 = U.filter(c => NOW - c.seen < 7 * DAY), act1 = U.filter(c => NOW - c.seen < DAY);
const band = c => (c.lv < 50 ? '1 신규 (Lv.50 미만)' : c.lv < 100 ? '2 일반 (Lv.50~99)' : c.lv < 150 ? '3 중위 (Lv.100~149)' : c.lv < 180 ? '4 상위 (Lv.150~179)' : '5 최상위 (Lv.180+)');
P('# §3 운영 서버 경제 현황 (최신, 읽기 전용 조회)'); P('');
P(`- 조회: ${new Date(NOW + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ')} (한국 시각, econ_day 마지막 기록) · SELECT만 · 닉네임 저장 안 함`);
P(`- 캐릭터 ${chars.length}명 (테스트 · zz · 관리자 ${chars.length - U.length}명 뺌) → 유저 ${U.length}명 · 최근 7일 접속 ${act7.length}명 · 최근 24시간 ${act1.length}명`);
const nc = ccu.map(r => r.n), ccuSpan = (ccu[ccu.length - 1].at - ccu[0].at) / DAY;
P(`- 동시 접속(5분마다, ${ccu.length}회 · ${ccuSpan.toFixed(1)}일): 평균 ${(sum(nc) / nc.length).toFixed(1)} · 중앙 ${q(nc, .5)} · 최대 ${Math.max(...nc)} · 최소 ${Math.min(...nc)}`);
P(`- 마을 금고: ${eok(+village?.fund || econ[econ.length - 1].fund)} · 분수 모인 돈 ${eok(+fountain?.pool || 0)}`); P('');

// 1. 보유 골드 분포
const G = act7.map(c => c.gold).sort((a, b) => b - a), tot = sum(G), share = p => sum(G.slice(0, Math.max(1, Math.round(G.length * p)))) / tot;
P('## 1. 보유 골드 (최근 7일 접속 유저)');
tbl(['항목', '값'], [['전체 보유 골드 (전 유저)', eok(sum(U.map(c => c.gold)))], ['활성 유저 보유 합계', eok(tot)], ['평균', man(tot / G.length)], ['중앙값', man(q(G, .5))], ['상위 1% 점유', `${(share(.01) * 100).toFixed(1)}%`], ['상위 5% 점유', `${(share(.05) * 100).toFixed(1)}%`], ['상위 10% 점유', `${(share(.1) * 100).toFixed(1)}%`], ['상위 20% 점유', `${(share(.2) * 100).toFixed(1)}%`], ['최고 보유', eok(G[0] || 0)], ['p90 / p10', `${man(q(G, .9))} / ${man(q(G, .1))}`]]);
const gini = a => { const s = [...a].sort((x, y) => x - y), n = s.length, m = sum(s) / n; let g = 0; s.forEach((x, i) => { g += (2 * (i + 1) - n - 1) * x; }); return g / (n * n * m); };
P(`- 지니 계수 (보유 골드): ${gini(G).toFixed(3)} · 누적 번 돈(earn) 지니: ${gini(act7.map(c => +c.earn || 0)).toFixed(3)}`); P('');

// 2. 유형별
P('## 2. 유저 유형별 (레벨 구간)');
const bands = [...new Set(act7.map(band))].sort();
const brow = bands.map(b => { const L = act7.filter(c => band(c) === b), hg = L.map(c => (Array.isArray(c.hgr) ? c.hgr[0] : 0) * 60).filter(v => v > 0);
  return [b, L.length, man(sum(L.map(c => c.gold)) / L.length), man(q(L.map(c => c.gold), .5)), hg.length ? man(q(hg, .5)) : '-', hg.length ? man(Math.max(...hg)) : '-', eok(sum(L.map(c => +c.earn || 0)) / L.length)]; });
tbl(['유형', '인원', '보유 평균', '보유 중앙', '사냥 시간당 골드 (최근 기록 중앙, 버프 포함)', '시간당 최고', '누적 번 돈 평균'], brow);
csv('유형별', ['유형', '인원', '보유평균', '보유중앙', '사냥시간당골드중앙', '사냥시간당최고', '누적번돈평균'], bands.map(b => { const L = act7.filter(c => band(c) === b), hg = L.map(c => (Array.isArray(c.hgr) ? c.hgr[0] : 0) * 60).filter(v => v > 0); return [b, L.length, Math.round(sum(L.map(c => c.gold)) / L.length), q(L.map(c => c.gold), .5), hg.length ? Math.round(q(hg, .5)) : '', hg.length ? Math.round(Math.max(...hg)) : '', Math.round(sum(L.map(c => +c.earn || 0)) / L.length)]; }));

// 3. 레벨별 사냥 수익 (hgr: [1분당 골드, 1분당 경험치, 모은 초, 버프 뺀 골드, 버프 뺀 경험치])
P('## 3. 레벨별 시간당 사냥 수익 (각 캐릭터 최근 30분 무게 평균 기록 life.hgr × 60)');
const hrow = act7.filter(c => Array.isArray(c.hgr) && c.hgr[0] > 0).sort((a, b) => a.lv - b.lv).map(c => [c.lv, Math.round(c.hgr[0] * 60), Math.round((c.hgr[3] || 0) * 60), Math.round(c.hgr[1] * 60)]);
csv('레벨별_사냥수익', ['레벨', '시간당골드(버프포함)', '시간당골드(버프뺌)', '시간당경험치'], hrow);
const lb = [[0, 100], [100, 130], [130, 150], [150, 170], [170, 999]];
tbl(['레벨', '인원', '시간당 골드 중앙 (버프 포함)', '버프 뺀 중앙', '최고'], lb.map(([a, b]) => { const L = hrow.filter(r => r[0] >= a && r[0] < b); return [`${a}~${b === 999 ? '' : b - 1}`, L.length, L.length ? man(q(L.map(r => r[1]), .5)) : '-', L.length ? man(q(L.map(r => r[2]), .5)) : '-', L.length ? man(Math.max(...L.map(r => r[1]))) : '-']; }));

// 4. 생성 · 소각 (econ_day 누적 합계의 차이)
const keysIn = { huntG: '사냥', raidG: '레이드', gdgG: '황금 던전', jpG: '분수 잭팟', eventG: '골드 주머니(이벤트)', npcG: '주민 의뢰', dailyG: '일일 미션', loginG: '접속 보상', offG: '자리 비움', svG: '화면 보호기 (낚시 · 작물 판 값 포함, 겹침)', fishG: '낚시 판매', cropG: '작물 판매', cafeG: '카페 알바', rentG: '임대', guideG: '가이드', convG: '예전 코인 환전' };
const keysOut = { gachaG: '장비 뽑기', enhG: '강화', skgG: '스킬 뽑기', wishG: '분수', potG: '물약', skinG: '스킨', giveG: '공동 건설 기부', jobG: '전직', presetG: '프리셋', skpG: '스킨 프리셋', statResetG: '능력치 초기화', fishShopG: '낚시 장비', farmShopG: '농사 장비', incG: '향로', hireG: '알바 고용', houseG: '집' };
const first = econ[0], last = econ[econ.length - 1], days = (last.at - first.at) / DAY;
const d = k => (+last.cnt[k] || 0) - (+first.cnt[k] || 0);
P(`## 4. 골드 생성 · 소각 (econ_day 하루 기록 ${econ.length}개 = ${days.toFixed(1)}일 사이 누적 차이, 모든 캐릭터 합계, 테스트 · zz 뺌)`);
P('> 이 기간 값 → 하루 평균 → 7일 · 30일은 같은 속도로 늘린 **추정**. 소각 = 상점 · 뽑기 등으로 사라진 골드 (마을 금고 1%는 소각이 아니라 금고로 이동)');
const rin = Object.entries(keysIn).map(([k, n]) => [n, k, d(k)]).filter(r => r[2] > 0).sort((a, b) => b[2] - a[2]), rout = Object.entries(keysOut).map(([k, n]) => [n, k, d(k)]).filter(r => r[2] > 0).sort((a, b) => b[2] - a[2]);
const inSum = sum(rin.filter(r => r[1] !== 'svG').map(r => r[2])), outSum = sum(rout.map(r => r[2]));
tbl(['들어온 골드', '키', `${days.toFixed(1)}일`, '하루', '7일 추정', '30일 추정', '비율'], rin.map(r => [r[0], r[1], eok(r[2]), eok(r[2] / days), eok(r[2] / days * 7), eok(r[2] / days * 30), r[1] === 'svG' ? '(겹침)' : `${(r[2] / inSum * 100).toFixed(1)}%`]));
tbl(['나간 골드 (소각)', '키', `${days.toFixed(1)}일`, '하루', '7일 추정', '30일 추정', '비율'], rout.map(r => [r[0], r[1], eok(r[2]), eok(r[2] / days), eok(r[2] / days * 7), eok(r[2] / days * 30), `${(r[2] / outSum * 100).toFixed(1)}%`]));
P(`- 합계: 생성 ${eok(inSum)} · 소각 ${eok(outSum)} (기록된 키만) · 순증 ${eok(inSum - outSum)} / 보유 골드 변화 ${eok(last.gold - first.gold)} (${first.day} ${eok(first.gold)} → ${last.day} ${eok(last.gold)}) · 마을 금고 ${eok(last.fund - first.fund)} 늘어남`);
P(`- 누적 번 돈(earn) 증가 ${eok(d('earn'))} (하루 ${eok(d('earn') / days)})`); P('');
csv('생성소각_기간차이', ['구분', '항목', '키', '기간합계', '하루', '7일추정', '30일추정'], [...rin.map(r => ['생성', ...r, r[2] / days, r[2] / days * 7, r[2] / days * 30]), ...rout.map(r => ['소각', ...r, r[2] / days, r[2] / days * 7, r[2] / days * 30])]);
csv('econ_day_요약', ['날짜', '캐릭터', '보유골드', '금고', ...Object.keys(keysIn), ...Object.keys(keysOut)], econ.map(e => [e.day, e.n, e.gold, Math.round(e.fund), ...Object.keys(keysIn).map(k => e.cnt[k] || 0), ...Object.keys(keysOut).map(k => e.cnt[k] || 0)]));

// 5. 생활 현황
P('## 5. 생활 장비 · 재료 · 생활 수입 (최근 7일 접속 유저)');
const dist = k => { const m = {}; for (const c of act7) { const v = c[k] == null ? '-' : +c[k] + 1; m[v] = (m[v] || 0) + 1; } return Object.entries(m).sort((a, b) => a[0] - b[0]).map(([a, b]) => `Lv${a}:${b}`).join(' '); };
tbl(['장비', '단계 분포 (Lv: 인원)'], [['낚싯대', dist('rod')], ['미끼', dist('bait')], ['호미', dist('hoe')], ['비료', dist('fert')]]);
const wk = (c, k) => +(c.work?.[k]?.n || 0);
tbl(['항목', '합계', '평균', '최대'], [['보유 목재', ...[sum(act7.map(c => +c.res?.wood || 0)), Math.round(sum(act7.map(c => +c.res?.wood || 0)) / act7.length), Math.max(...act7.map(c => +c.res?.wood || 0))].map(v => v.toLocaleString())],
  ['보유 석재', ...[sum(act7.map(c => +c.res?.stone || 0)), Math.round(sum(act7.map(c => +c.res?.stone || 0)) / act7.length), Math.max(...act7.map(c => +c.res?.stone || 0))].map(v => v.toLocaleString())],
  ['벌목소 알바 수', ...[sum(act7.map(c => wk(c, 'lumber'))), (sum(act7.map(c => wk(c, 'lumber'))) / act7.length).toFixed(1), Math.max(...act7.map(c => wk(c, 'lumber')))].map(String)],
  ['채석장 알바 수', ...[sum(act7.map(c => wk(c, 'quarry'))), (sum(act7.map(c => wk(c, 'quarry'))) / act7.length).toFixed(1), Math.max(...act7.map(c => wk(c, 'quarry')))].map(String)],
  ['집 단계 (0~7)', '-', (sum(act7.map(c => +c.house || 0)) / act7.length).toFixed(1), String(Math.max(...act7.map(c => +c.house || 0)))],
  ['물고기 가방 (마리 / 값)', `${sum(act7.map(c => +c.fbagN || 0)).toLocaleString()} / ${eok(sum(act7.map(c => +c.fbagV || 0)))}`, '-', '-'],
  ['작물 가방 (개 / 값)', `${sum(act7.map(c => +c.cbagN || 0)).toLocaleString()} / ${eok(sum(act7.map(c => +c.cbagV || 0)))}`, '-', '-']]);
P(`- 기간 중 행동 (전체 합계 차이): 낚시 던짐 ${d('cast').toLocaleString()} · 낚은 물고기 ${d('fish').toLocaleString()} · 수확 ${d('crops').toLocaleString()} · 손으로 벤 나무 ${d('trees').toLocaleString()} · 캔 바위 ${d('rocks').toLocaleString()} · 알바가 모은 목재 ${d('w_wood').toLocaleString()} · 석재 ${d('w_stone').toLocaleString()} · 카페 알바 ${d('job').toLocaleString()}번`);
P(`- 기간 중 생활 수입: 낚시 ${eok(d('fishG'))} · 작물 ${eok(d('cropG'))} · 카페 ${eok(d('cafeG'))} · 임대 ${eok(d('rentG'))} → 사냥 ${eok(d('huntG'))}의 ${((d('fishG') + d('cropG') + d('cafeG') + d('rentG')) / Math.max(1, d('huntG')) * 100).toFixed(1)}%`); P('');

// 6. 플레이 시간
P('## 6. 플레이 · 자리 비움 시간');
const hs = d('huntSec') / 3600, cc = sum(nc) / nc.length;
P(`- 화면 켜고 사냥한 시간 합계 ${hs.toFixed(0)}시간 (${days.toFixed(1)}일) → 하루 ${(hs / days).toFixed(0)}시간 · 활성 유저 1명당 하루 ${(hs / days / act7.length).toFixed(1)}시간`);
P(`- 동시 접속 평균 ${cc.toFixed(1)}명 × 24시간 = 하루 접속 시간 약 ${(cc * 24).toFixed(0)}시간 → 그중 사냥 ${(hs / days / (cc * 24) * 100).toFixed(0)}%`);
P(`- 자리 비움 수입 ${eok(d('offG'))} · 화면 보호기 ${eok(d('svG'))} (기간 합계)`);
P(`- 시간대별 동시 접속 (한국 시각, 평균): ` + Array.from({ length: 24 }, (_, h) => { const L = ccu.filter(r => new Date(r.at + 9 * 3600e3).getUTCHours() === h).map(r => r.n); return `${h}시 ${L.length ? (sum(L) / L.length).toFixed(0) : '-'}`; }).join(' · ')); P('');
P('## 7. 한계'); P('- econ_day는 하루 1번 모든 캐릭터 합계라 콘텐츠별 시간당 값은 기간 평균. 캐릭터별 기간 증감은 없음 (지금 값만). 경매장 · 제작 · 장신구 · 가구 · 전설 요리는 운영 서버에 아직 없음 (생활 개편 브랜치 테스트 서버에만).');
fs.writeFileSync(`${O}/운영현황.md`, md.join('\n')); console.log('ok', md.length);
