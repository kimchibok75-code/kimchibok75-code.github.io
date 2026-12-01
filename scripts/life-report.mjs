// 🌱 생활 전체 정리 (경제 재검토용, 2026-11-30 사용자): 지금 코드의 숫자를 그대로 읽어 표로 → plan/생활개편-진행/30_생활_전체_정리.md
// 실행 (프로젝트 폴더): node scripts/life-report.mjs
import fs from 'node:fs';
const R = await import('../assets/js/game-rules.js'), L = await import('../assets/js/game-life.js'), C = await import('../assets/js/game-craft.js');
const H = await import('../assets/js/game-house.js'), G = await import('../assets/js/game-legend.js'), M = await import('../assets/js/game-market.js');
const out = [], P = s => out.push(s), n = v => (v == null ? '-' : typeof v === 'number' ? (Math.abs(v) < 10 && v % 1 ? +v.toFixed(3) : Math.round(v)).toLocaleString() : String(v));
const tbl = (head, rows) => { P(`| ${head.join(' | ')} |`); P(`|${head.map(() => '---').join('|')}|`); for (const r of rows) P(`| ${r.map(x => String(x ?? '').replace(/\|/g, '/')).join(' | ')} |`); P(''); };
const hrs = v => (v < 1 ? `${Math.round(v * 60)}분` : `${v.toFixed(1)}시간`);
const T = L.LXP_TOTAL, EA = R.LIFE_XP_EACH, BK = L.LIFE_BUCKET, CAP = BK.max * 3600e3 / BK.ms / BK.max;   // 시간당 기본 경험치

P('# 치복 온라인 생활 콘텐츠 전체 정리 (2026-11-30, 코드 숫자 그대로)');
P('');
P('> 이 문서는 `node scripts/life-report.mjs`가 지금 코드(assets/js/game-*.js)의 숫자를 읽어 자동으로 만든 것. 게임 이름: 치복 온라인 (팬 게임, 사냥 + 생활). 생활 콘텐츠는 아직 테스트 서버에만 있고, 본 서버에는 낚시 · 농사 · 벌목/채광(기초) · 카페 알바만 있음.');
P('> 화폐는 골드 하나. 사냥이 주 수입원이고 생활은 보조 수입 + 제작 재료 + 영구 성장(미식 스펙 등).');
P('');

// 1. 생활 레벨
P('## 1. 생활 레벨 (분야 7개 · 각 Lv.100)');
P(`- 분야: ${L.LIFE_SK.map(k => `${L.LIFE_INFO[k].i} ${L.LIFE_INFO[k].n}(${k})`).join(' · ')} / 레벨 합계 최대 ${L.LIFE_SUM_MAX}`);
P(`- 시간당 기본 경험치 상한 (모든 분야 같음, 분야마다 따로): ${BK.max} (토큰 통 최대 ${BK.max}, ${BK.ms / 1000}초에 1개). 상한을 넘는 기본 경험치는 버림 (골드 · 재료는 그대로). 2026-11-30부터 제작 분야도 상한 있음`);
P(`- 한 번에 주는 기본 경험치: 낚시 1마리 ${EA.fish} · 농사 수확 1칸 ${EA.farm} · 벌목 1번 ${EA.wood} · 채광 1번 ${EA.mine} (보통 손으로 1시간에 낚시 약 230마리 · 수확 약 220칸 · 벌목 약 300번 · 채광 약 260번 → 모두 약 ${BK.max}/시간에 맞춤)`);
P(`- 제작 경험치 (완성품 받을 때): 원가^0.4 × 분야 배율 ${JSON.stringify(C.CRAFT_LV.xp)} · 전설 요리 1개 ${C.CRAFT_LV.ldXp}`);
P(`- 경험치 보너스 % = 예전 경험치 효과(expP: 칭호 · 스킨 · 도감 · 장비 옵션 · 마을 · 분수 버프 · 축복) + 생활 전용 효과(도구 스킨 · 장신구 · 가구 · 요리, 합계 상한 ${L.LIFE_BONUS_NEW_CAP}%). 지금 얻을 수 있는 최대 약 +210% (영구 90 + 황금기 · 축복 70 + 생활 50)`);
P('');
P('### 레벨별 누적 경험치 · 걸리는 최소 시간 (시간당 상한 기준)');
const lvRows = [1, 2, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(lv => [lv, n(T[lv]), n(T[lv] - T[lv - 1]), hrs(T[lv] / BK.max), hrs(T[lv] / BK.max / 3.1)]);
tbl(['Lv', '누적 경험치', '이 레벨 경험치', '최소 시간 (효과 없음)', '최소 시간 (효과 +210%)'], lvRows);
P('(채집 · 제작 모두 시간당 기본 경험치 상한이 같아서 최소 시간은 분야와 상관없이 같음. 실제로는 상한보다 느리게 할 수 있어서 더 걸림)');
P('');
P('### 레벨까지 필요한 행동 수 (효과 없음 / 효과 +210%)');
tbl(['분야 (한 번 경험치)', 'Lv.10', 'Lv.50', 'Lv.100'], [['fish', '🎣 낚시 1마리'], ['farm', '🌾 수확 1칸'], ['wood', '🪓 벌목 1번'], ['mine', '⛏️ 채광 1번']].map(([k, t]) => [`${t} (${EA[k]})`, ...[10, 50, 100].map(lv => `${n(Math.ceil(T[lv] / EA[k]))} / ${n(Math.ceil(T[lv] / EA[k] / 3.1))}`)]));

P('### 제작 분야: 레벨까지 만드는 수 · 순수 제작 시간 (그 레벨에서 경험치가 가장 큰 제작법만 ~ 가장 작은 것만, 효과 없음 · 시간당 상한 무시)');
{ const rows = [];
  for (const [sk, nm] of [['cook', '🍳 요리'], ['furn', '🪑 가구'], ['acc', '💍 장신구']]) {
    const rec = C.RECIPES.filter(r => C.recSk(r) === sk && !r.ld).map(r => ({ min: r.min || 0, xp: C.craftXp(r), sec: r.sec }));
    const run = pick => { const o = {}; let lv = 0, cnt = 0, sec = 0, xp = 0; for (const tgt of [10, 50, 100]) { while (lv < tgt) { const r = pick(rec.filter(q => q.min <= lv)), k = Math.ceil((T[lv + 1] - xp) / r.xp); cnt += k; sec += k * r.sec; xp += k * r.xp; while (lv < 100 && xp >= T[lv + 1]) lv++; } o[tgt] = [cnt, sec / 3600]; } return o; };
    const F = run(l => l.reduce((a, b) => (b.xp > a.xp ? b : a))), S = run(l => l.reduce((a, b) => (b.xp < a.xp ? b : a)));
    rows.push([nm, ...[10, 50, 100].map(lv => `${n(F[lv][0])}~${n(S[lv][0])}개 (${hrs(F[lv][1])}~${hrs(S[lv][1])})`)]); }
  tbl(['분야', 'Lv.10', 'Lv.50', 'Lv.100'], rows);
  P(`→ 실제로는 시간당 상한(기본 ${BK.max})에 막혀서 위의 '최소 시간' 표보다 빨리 못 오름`); P(''); }
// 2. 채집 · 도구
P('## 2. 채집 (나무 · 바위)');
P(`- 노드: ${JSON.stringify(R.GATHER)}`);
P(`- 캘 수 있는 나무 · 바위 수: ${(await import('../assets/js/game-map.js')).NODES.filter(x => !x.off).length}개 (마을 지도, 사람마다 따로 다시 자람)`);
P('- 도구 (도끼 · 곡괭이 같은 표, 단계마다 채집 속도 · 희귀 노드 확률)');
for (const k of ['axe', 'pick']) { P(`- ${k === 'axe' ? '도끼' : '곡괭이'} (2026-11-30 지시서 33: 도구마다 따로)`); tbl(['Lv', '필요 생활 Lv', '골드', '재료', '채집 속도 +%', '희귀 +%'], (L.toolsOf ? L.toolsOf(k) : L.TOOLS).map(t => [t.tier, t.min, n(t.gold), L.toolMatTxt ? L.toolMatTxt(t, ' · ') : JSON.stringify(t.mats || {}), t.spd, t.rare])); }
try { P('- 희귀 노드 확률 (생활 Lv · 도구 희귀%에 따라): 예 Lv.1 도구 1 → ' + JSON.stringify(L.nodeOdds('tree', 1, 0)) + ' / Lv.50 도구 6 → ' + JSON.stringify(L.nodeOdds('tree', 50, L.TOOLS[5]?.rare || 0))); } catch {}
P(`- 노드 이름: ${JSON.stringify(L.NODE_NAME)}`);
P('');

// 3. 알바
P('## 3. 벌목소 · 채석장 알바 (자리에 없어도 쌓임)');
tbl(['건물', '1명 1시간', '숙련(6번째부터) 배율', '쌓이는 최대 시간', '최대 인원', '5명 1시간', '10명 1시간'], Object.values(R.WORK).map(W => [W.n, W.rate, R.WORK_PRO.mul, W.cap, W.max, R.workRate(W === R.WORK.lumber ? 'lumber' : 'quarry', 5), R.workRate(W === R.WORK.lumber ? 'lumber' : 'quarry', 10)]));
tbl(['고용 번호', '골드', '목재 (벌목소)', '석재 (채석장)'], Array.from({ length: 10 }, (_, i) => [i + 1, n(R.WORK.lumber.hire(i + 1).gold), n(R.WORK.lumber.hire(i + 1).wood), n(R.WORK.quarry.hire(i + 1).stone)]));

// 4. 낚시
P('## 4. 낚시');
P(`- 시간: 입질 ${R.FISHING.waitMin / 1000}~${R.FISHING.waitMax / 1000}초 · 쿨타임 ${R.FISHING.cooldown / 1000}초 (한 번 약 11~12초) · 가방 ${R.FISH_BAG}칸`);
P(`- 물고기 ${R.FISH_LIST.length}종: ` + R.FG_KEYS.map(g => `${g} ${R.FISH_LIST.filter(f => f.grade === g).length}`).join(' · ') + ` · 값 상한 ${n(R.FISH_PRICE_MAX)} · 전설 최소 ${n(R.FISH_LEGEND_MIN)}`);
P(`- 장비 단계 값 배율 (일반 · 희귀, 낚싯대+미끼 단계 평균): FISH_TV = ${JSON.stringify(R.FISH_TV)} / 농사 CROP_TV = ${JSON.stringify(R.CROP_TV)}`);
P(`- 장비 캐릭터 레벨 제한 GEAR_LV = ${JSON.stringify(R.GEAR_LV)} · 생활 레벨 조건 GEAR_LLV = ${JSON.stringify(R.GEAR_LLV)}`);
tbl(['Lv', '낚싯대', '최대 크기', '낚을 확률', '미끼', '일반', '희귀', '전설', '값 (낚싯대 / 미끼)', '필요 낚시 횟수'], R.RODS.map((r, i) => { const b = R.BAITS[i]; return [i + 1, r[0], r[1], r[2], b[0], b[1], b[2], b[3], i ? `${n(R.FISH_SHOP.rod.cost[i - 1])} / ${n(R.FISH_SHOP.bait.cost[i - 1])}` : '-', i ? `${n(R.FISH_SHOP.rod.need[i - 1])} / ${n(R.FISH_SHOP.bait.need[i - 1])}` : '-']; }));
tbl(['물고기', '물', '등급', '크기(cm)', '기본가', '최소 낚싯대'], R.FISH_LIST.map(f => [f.n, f.sea ? '바다' : '민물', f.grade, `${f.min}~${f.max}`, n(f.base), f.rod]));

// 5. 농사
P('## 5. 농사');
P(`- 씨앗 무료 · 자라는 시간 ${R.FARM.growMin}초 × (1 − 호미 줄임) · 밭 6~${R.FARM.maxPlots}칸 · 가방 ${R.FARM.bag} · 값 상한 ${n(R.FARM.priceMax)}`);
tbl(['Lv', '호미', '최대 무게(g)', '밭', '시간 줄임', '호미 값', '비료', '일반%', '희귀%', '전설%', '비료 값', '필요 수확'], R.HOES.map((h, i) => { const f = R.FERTS[i]; return [i + 1, h[0], n(h[1]), h[2], h[3], n(h[4]), f[0], f[1], f[2], f[3], n(f[4]), n(h[5])]; }));
tbl(['작물', '등급', '무게(g)', '기본가', '최소 호미'], R.CROP_LIST.map(x => [x.n, x.grade, `${x.min}~${x.max}`, n(x.base), x.hoe]));

// 6. 값 효과
P('## 6. 물고기 · 작물 값에 붙는 효과 (2026-11-30 모두 × ' + R.LIFE_PRICE_K + ')');
P(`- 운: 1당 +${R.LUK_VAL.k}% (최대 +${R.LUK_VAL.max}%) · 스킨 · 칭호 · 도감 · 테마 · 마을 사건(황금 물때 물고기 +32%, 풍년 잔치 작물 +20%) · 공동 건설 · 분수(골드 버프 · 황금기 물고기 · 작물 +12~20%) · 가구 · 요리 · 미식 스펙. 값은 낚는 순간(물고기) · 수확하는 순간(작물)에 정해져서 가방에 저장됨`);
P('');

// 7. 카페
P('## 7. 카페 알바');
P(`- 1번 ${R.JOB.sec}초 · 알바비 = JOB.pay(알바 레벨) · 손님 ${R.JOB_GUEST.slots.length}토막 × ${R.JOB_GUEST.chance} 확률 · VIP ${R.JOB_GUEST.vip} (팁 ×${R.JOB_GUEST.vipMul}) · 알바 레벨 최대 ${R.CAFE.max}`);
tbl(['알바 레벨', '알바비', '손님 팁 (보통)'], [1, 5, 10, 20, 30].map(l => [l, n(R.JOB.pay(l)), n(R.JOB_GUEST.tip(l))]));

// 8. 재료
P('## 8. 재료 · 가공품 (기준 가치 v = 경매장 평가 기준)');
tbl(['id', '이름', '종류', '단계', '가치'], Object.values(L.MAT_BY).map(m => [m.id, m.n, m.type, L.ECON_OF?.[m.id] || '', n(m.v)]));

// 9. 제작
P('## 9. 제작 (공방 · 세공소 · 레스토랑, 건물마다 대기열 · 시작 칸 ' + C.CRAFT.queue + '칸)');
P(`- 제작 레벨 혜택: 시간 −${C.CRAFT_LV.time * 100}% (Lv.100) · 요리 하나 더 ${C.CRAFT_LV.cookMore * 100}% · 품질 = 제작 Lv ${C.CRAFT_LV.qual * 100}% + 재료 쪽 생활 Lv`);
tbl(['제작법', '건물', '분야', '최소 Lv', '재료', '수수료', '초', '나오는 것 × 수', '원가 B (지금 재료 값)', '평가 가치 (보통 · 전설)', '경험치'], C.RECIPES.filter(r => !r.ld).map(r => [r.n, r.bld, C.recSk(r), r.min || 0, Object.entries(r.in).map(([id, q]) => `${L.MAT_BY[id]?.n || id} ${q}`).join(' · '), n(r.fee), r.sec, `${r.out} × ${r.qty}`, n(C.recB(r)), r.uniq ? `${n(C.evalOf(r.out, { q: 'normal' }))} · ${n(C.evalOf(r.out, { q: 'legend', o: [{ z: 1 }] }))}` : n((L.MAT_BY[r.out]?.v || 0) * r.qty), C.craftXp(r)]));   // 2026-11-30 지시서 32 (P3): 옛 std 대신 지금 원가 recB · evalOf

// 10. 장신구
P('## 10. 장신구');
P(`- 칸: ${JSON.stringify(R.ACC_SLOTS)} ([기본, 최대]) · 사용 기간 ${R.WEAR.accDays}일 (산 직후 / 직접 만든 것은 처음 낄 때부터) · 한 번 끼면 귀속 (경매장 판매 불가) · 분해 = 재료 ${C.CRAFT.salvage * 100}%`);
tbl(['옵션', '이름', '그룹', '범위', '상한'], Object.values(R.ACC_OPT).map(o => [o.id, o.n, o.group, `${o.min}~${o.max}${o.unit || ''}`, o.cap]));
tbl(['품질', '배율', '옵션 수'], C.QUALS.map(q => [q.n, q.mul, q.opts]));

// 11. 가구 · 집
P('## 11. 가구 · 집');
P('- 가구 효과는 만들 때 10가지 중 하나 랜덤 (값 = 원래 가구 세기 ±20%), 품질 배율 ' + JSON.stringify(H.FURN_QMUL) + ', 같은 종류는 가장 센 하나만, 효과 종류마다 상한:');
tbl(['효과', '이름', '상한'], Object.entries(H.FURN_FX).map(([k, d]) => [k, d[1], `${d[3]}${d[2]}`]));
tbl(['가구', '크기', '자리', '원래 효과', '세기', '가치'], H.FURNS.map(f => [f.n, `${f.w}×${f.h}`, f.layer, f.fx, f.val, n(f.v)]));
tbl(['집 단계', '골드', '목재', '석재', '재료', '임대 수입/시간'], R.HOUSE_TIERS.map(h => [h.n, n(h.cost?.gold), n(h.cost?.wood), n(h.cost?.stone), JSON.stringify(h.mats || {}), n(h.inc)]));

// 12. 요리
P('## 12. 요리 (레스토랑)');
P(`- 효과 칸 ${R.FOOD_SLOTS}개 · 섭취 기한 ${R.WEAR.foodDays}일 · 같은 요리 자동으로 다시 먹기(선택, 기본 꺼짐)`);
tbl(['요리', '효과', '값', '효과2', '값2', '분', '가치'], R.FOOD_LIST.map(f => [f.n, f.fx, f.val, f.fx2 || '', f.val2 || '', R.foodMin(f), n(f.v)]));
P(`- 손질: 물고기 · 작물 → 식재료 (PREP_FISH · PREP_CROP). 특수 미끼 · 비료 (체크해 두면 쓸 때마다 소모): ${Object.entries(R.LURES).map(([id, x]) => `${x.n} ${x.uses}번(${x.d})`).join(' / ')}`);
P('');

// 13. 전설 요리
P('## 13. 🌟 전설 요리 · 미식 스펙');
P(`- 전설 물고기 1 + 전설 작물 1 (통째로) → 조합 78가지 중 숨겨진 레시피 ${G.LDISH.length}개 (도감), 나머지는 「${G.LD_MEH.n}」(좋은 옵션 확률 낮음: 점수 × ${G.LD_MEH_K}). 요리 Lv.${C.REC_BY.make_ldish.min}부터 · 1개 ${C.LD_SEC / 60}분`);
P('- 재료 점수 s = 두 재료 값(60만 → 0, 5,000만 → 1, 로그) 평균. 옵션 1개 · 값 = 범위 안에서 rand^(1/(1+3s)). 먹으면 미식 스펙에 영구로 쌓임 (상한 없음)');
tbl(['미식 옵션', '한 번 범위'], Object.entries(G.GOURMET).map(([k, g]) => [k, `${g.lo} ~ ${g.hi}`]));
tbl(['숨겨진 레시피', '재료'], G.LDISH.map(d => [d.n, `${G.LD_ING[d.a]} + ${G.LD_ING[d.b]}`]));
P(`- 경매장에 하나씩 거래 가능 (기준 가치 = 2 × 60만 × (5,000만/60만)^s, NPC는 안 삼)`);
P('');

// 14. 경매장
P('## 14. 경매장');
P(`- 즉시 구매형 · 수수료 ${M.MK.fee * 100}% (그중 ${M.MK.fund * 100}% 마을 금고, 나머지 소각) · 등록 ${M.MK.hours}시간 · 마진 5% 단위, 할인 최대 −${M.MK_DISC}% · 상한: 재료 단계별 ${JSON.stringify(M.MK_TIER_MARGIN)} / 제작품 품질별 ${JSON.stringify(M.MK_Q_MARGIN)} / 요리 ${M.MK_FOOD_MARGIN}`);
P(`- 동시 등록 수: ${JSON.stringify(M.MK.slots)} (통합 생활 레벨 → 칸)`);
P(`- NPC 구매 · 공급: ${JSON.stringify({ every: M.NPC_MK.every, p0: M.NPC_MK.p0, npcMaxM: M.NPC_MK.npcMaxM, instWait: M.NPC_MK.instWait, userMax: M.NPC_MK.userMax, userPct: M.NPC_MK.userPct, supplyEvery: M.NPC_MK.supplyEvery })} (운영 예산 0 = 꺼짐, 테스트 서버만)`);
P('');

// 15. 화면 보호기 · 자리 비움
P('## 15. 화면 보호기 · 자리 비움 (생활)');
P(`- 화면 보호기 1시간 행동 수 SAVER.life = ${JSON.stringify(R.SAVER.life)} · 골라서 하는 일 SAVER_PICK = ${JSON.stringify(R.SAVER_PICK)}`);
P(`- 자리 비움(완전히 끈 시간)은 사냥 속도 50%만 (생활 보상 없음, 2026-11-25)`);
P('');

// 16. 생활 도구 스킨
P('## 16. 생활 도구 스킨');
P(`- ${Object.keys(L.LSKINS || {}).length}세트 · 등급 확률 ${JSON.stringify(L.LSK_GRADE || {})} · 얻는 곳 ${JSON.stringify(L.LSK_SRC || {})}`);
P('');
P('## 17. 칭호 (생활 · 제작 · 요리)');
tbl(['칭호', '묶음', '조건', '효과'], R.TITLES.filter(t => ['생활', '제작 · 요리', '낚시', '텃밭', '채집', '전설 요리'].includes(t.g)).map(t => [t.n, t.g, t.d, R.fxText ? R.fxText(t.fx) : JSON.stringify(t.fx)]));

fs.mkdirSync('plan/생활개편-진행', { recursive: true });
fs.writeFileSync('plan/생활개편-진행/30_생활_전체_정리.md', out.join('\n'));
console.log('plan/생활개편-진행/30_생활_전체_정리.md', out.length, '줄');
