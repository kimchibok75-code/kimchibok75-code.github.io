// 캐릭터 전후 비교 (생활 대개편 회귀 시험): 장비 · 강화 · 뽑기 · 골드 · 레벨 · 스킨 · 칭호 · 도감 · 집 · 생활 재고가 바뀌었는지
// 찍기: node scripts/life-snap.mjs save 이름.json [sqlite]
// 비교: node scripts/life-snap.mjs diff 앞.json 뒤.json   (바뀌면 안 되는 칸만 보여 줌, 생활 레벨 칸 life.lx는 뺌)
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync } from 'node:fs';
import { localDbPath } from './local-sql.mjs';

const jp = s => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
export function snap(path = localDbPath()) {
  const db = new DatabaseSync(path, { readOnly: true }), out = {};
  for (const r of db.prepare('SELECT c.*, u.nick FROM characters c JOIN users u ON u.id = c.user_id').all()) {
    const L = jp(r.life) || {}, cnt = L.cnt || {};
    out[r.user_id] = {
      nick: r.nick, lv: r.lv, exp: r.exp, gold: r.gold, cls: r.cls, stats: [r.s_str, r.s_dex, r.s_int, r.s_luk, r.points],
      equip: jp(r.equip), enh: jp(r.enh), gacha: jp(r.gacha), bag: jp(r.bag), hats: jp(r.hats), look: [r.hat, r.eyes, r.suit, r.wsk, r.hair],
      titles: L.titles, badge: L.badge, house: L.house, res: L.res, work: L.work, shard: L.shard, inv: L.inv, rsc: L.rsc,
      fish: L.fish, fbag: L.fbag?.length ?? 0, fstore: L.fstore?.length ?? 0, farm: L.farm && { hoe: L.farm.hoe, fert: L.farm.fert, bag: L.farm.bag?.length ?? 0, store: L.farm.store?.length ?? 0 },
      dex: Object.keys(cnt).filter(k => /^(fc_|cc_|mk_)/.test(k)).length, jc: L.jc, sk: L.sk, rsk: L.rsk, cafe: L.cafe,
    };
  }
  db.close(); return out;
}
// 같은 칸인데 값이 다르면 줄로 (exp · gold는 요청 사이에 자연스럽게 바뀌므로 따로 표시)
export function diff(a, b, soft = ['exp', 'gold', 'lv']) {
  const lines = [];
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[id], y = b[id];
    if (!x || !y) { lines.push(`${id}: ${x ? '사라짐' : '새로 생김'}`); continue; }
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
      const s1 = JSON.stringify(x[k]), s2 = JSON.stringify(y[k]);
      if (s1 !== s2) lines.push(`${soft.includes(k) ? '(참고) ' : '❗ '}${x.nick} ${k}: ${s1?.slice(0, 120)} → ${s2?.slice(0, 120)}`);
    }
  }
  return lines;
}

const [cmd, f1, f2] = process.argv.slice(2);
if (cmd === 'save') { writeFileSync(f1, JSON.stringify(snap(f2), null, 1)); console.log('📸 저장', f1); }
if (cmd === 'diff') { const L = diff(JSON.parse(readFileSync(f1, 'utf8')), JSON.parse(readFileSync(f2, 'utf8'))); console.log(L.length ? L.join('\n') : '✅ 바뀐 것 없음'); if (L.some(l => l.startsWith('❗'))) process.exitCode = 1; }
