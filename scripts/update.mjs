// 자동 데이터 갱신 — 2026-11-29부터 Cloudflare 서버(worker/의 kimchibok-live)가 주기적으로 run()을 부름 (GitHub 자동 실행은 끔)
//   이 컴퓨터에서 직접: node scripts/update.mjs              → 전부
//                       node scripts/update.mjs mods         → 일부만 (data/ 파일에 씀)
// 새 영상 / 방송 시작을 감지하면 OneSignal 푸시를 보냅니다.
import { config, ENV, get, readJson, writeJson, decodeXml, steamDetails, sendPush } from './lib-core.mjs';
import { koreanSummaries } from './translate.mjs';

let want = () => true, state = null, firstRun = false;
const NEW_VIDEO_WINDOW = 1000 * 60 * 60 * 48; // 48시간 이내 업로드만 알림

// ───────────────────────────── 유튜브 ─────────────────────────────
async function feed(playlistId) {
  const xml = await get(`https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`);
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const pick = re => decodeXml((e.match(re) || [])[1]);
    const id = pick(/<yt:videoId>([^<]+)/);
    return {
      id,
      title: pick(/<media:title>([\s\S]*?)<\/media:title>/),
      published: pick(/<published>([^<]+)/),
      views: Number(pick(/views="(\d+)"/) || 0),
      likes: Number(pick(/starRating count="(\d+)"/) || 0),
      thumb: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      url: pick(/<link rel="alternate" href="([^"]+)"/) || `https://www.youtube.com/watch?v=${id}`,
      short: /\/shorts\//.test(e),
    };
  });
}

async function channelMeta(ch) {
  try {
    const html = await get(`https://www.youtube.com/channel/${ch.channelId}`, { headers: { 'accept-language': 'ko-KR,ko;q=0.9' } });
    // 2026-12-21 유튜브 머리 칸이 '구독자 5만명 및 동영상 359개'(accessibilityLabel)로 바뀜. 예전 방식은 아래 추천 채널 숫자를 읽었음
    const subs = (html.match(/"accessibilityLabel":"(구독자 [^"]+?) 및 동영상/) || html.match(/"metadataParts":\[\{"text":\{"content":"(구독자 [^"]+)"/) || [])[1] || null;
    const avatar = (html.match(/<meta property="og:image" content="([^"]+)"/) || [])[1] || null;
    const title = decodeXml((html.match(/<meta property="og:title" content="([^"]+)"/) || [])[1] || ch.name);
    return { subs, avatar, title };
  } catch { return {}; }
}

// 유튜브 커뮤니티(게시물) 탭 — 공식 API가 없어서 채널 페이지 안의 데이터(ytInitialData)를 읽음
// 날짜는 "3주 전"처럼만 와서, 처음 본 때 대략 시각으로 바꾸고 그 뒤로는 처음 값을 그대로 씀
const AGO = { 초: 1e3, 분: 6e4, 시간: 36e5, 일: 864e5, 주: 6048e5, 개월: 2592e6, 년: 31536e6 };
function agoToTime(text) {
  const m = String(text || '').match(/(\d+)\s*(초|분|시간|일|주|개월|년)/);
  return m ? Date.now() - Number(m[1]) * AGO[m[2]] : Date.now();
}
async function channelPosts(ch, oldPosts = []) {
  const html = await get(`https://www.youtube.com/channel/${ch.channelId}/posts`, { headers: { 'accept-language': 'ko-KR,ko;q=0.9' } });
  const m = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!m) throw new Error('ytInitialData 없음');
  const raw = [];
  JSON.stringify(JSON.parse(m[1]), (k, v) => { if (k === 'backstagePostRenderer') raw.push(v); return v; });
  const text = r => (r?.runs || []).map(x => x.text).join('') || r?.simpleText || '';
  const big = t => { const l = t?.thumbnails || []; return (l.find(x => x.width >= 600) || l[l.length - 1])?.url || null; };
  const seen = new Set();
  return raw.filter(p => p.postId && !seen.has(p.postId) && seen.add(p.postId)).slice(0, 12).map(p => {
    const a = p.backstageAttachment || {};
    const images = [
      ...(a.postMultiImageRenderer?.images || []).map(i => big(i.backstageImageRenderer?.image)),
      big(a.backstageImageRenderer?.image),
    ].filter(Boolean).map(u => (u.startsWith('//') ? 'https:' + u : u));
    const vid = a.videoRenderer?.videoId || null;
    const poll = a.pollRenderer ? (a.pollRenderer.choices || []).map(c => text(c.text)).filter(Boolean) : null;
    const old = oldPosts.find(o => o.id === p.postId);
    return {
      id: p.postId,
      text: text(p.contentText).trim(),
      images: images.slice(0, 4),
      video: vid ? { id: vid, title: text(a.videoRenderer.title) } : null,
      poll,
      likes: Number(String(p.voteCount?.simpleText || '0').replace(/[^\d.]/g, '')) * (/만/.test(p.voteCount?.simpleText) ? 1e4 : /천/.test(p.voteCount?.simpleText) ? 1e3 : 1) || 0,
      time: old?.time || agoToTime(text(p.publishedTimeText)),
      members: !!p.sponsorsOnlyBadge,
      url: `https://www.youtube.com/post/${p.postId}`,
    };
  });
}

async function updateYoutube() {
  const prev = readJson('youtube.json', { channels: [] });
  const channels = [];
  const fresh = [];
  for (const ch of config.youtube) {
    const suffix = ch.channelId.slice(2);
    const safe = p => feed(p + suffix).catch(e => { if (/HTTP 404/.test(e.message)) return []; console.warn(`[youtube] ${ch.name} ${p} 실패: ${e.message}`); return null; });
    const [videos, shorts, popular, lives] = await Promise.all([safe('UULF'), safe('UUSH'), safe('UULP'), safe('UULV')]);
    const old = prev.channels.find(c => c.key === ch.key) || {};
    const meta = await channelMeta(ch);
    let posts = old.posts || [];
    try {
      const got = await channelPosts(ch, posts);
      if (got.length) posts = got;
    } catch (e) { console.warn(`[youtube] ${ch.name} 커뮤니티 글 실패: ${e.message}`); }
    // 유튜브 목록이 가끔 몇 시간씩 비어서(또는 404로) 옴 → 빈 목록이면 기존 영상 유지
    const keep = (list, prevList) => (list?.length ? list : prevList?.length ? prevList : list || []);
    if (old.videos?.length && !videos?.length) console.warn(`[youtube] ${ch.name} 영상 목록이 비어서 와서 기존 목록 유지`);
    const c = {
      key: ch.key, name: ch.name, url: ch.url, title: meta.title || old.title || ch.name,
      subs: meta.subs || old.subs || null, avatar: meta.avatar || old.avatar || null,
      videos: keep(videos, old.videos), shorts: keep(shorts, old.shorts),
      popular: [...keep(popular, old.popular)].sort((a, b) => b.views - a.views),
      lives: keep(lives, old.lives),
      posts,
    };
    channels.push(c);
    for (const v of [...c.videos, ...c.shorts]) {
      if (!state.seenVideos.includes(v.id)) {
        state.seenVideos.push(v.id);
        if (!firstRun && Date.now() - new Date(v.published) < NEW_VIDEO_WINDOW) fresh.push({ ...v, channel: c.name });
      }
    }
    console.log(`[youtube] ${c.name}: 영상 ${c.videos.length} / 쇼츠 ${c.shorts.length} / 인기 ${c.popular.length} / 라이브 ${c.lives.length} / 글 ${c.posts.length} / ${c.subs || '-'}`);
  }
  state.seenVideos = state.seenVideos.slice(-600);
  writeJson('youtube.json', { updatedAt: Date.now(), channels });
  for (const v of fresh.slice(0, 3)) {
    await sendPush({ tag: 'video', title: `🎬 ${v.channel} 새 ${v.short ? '쇼츠' : '영상'}`, body: v.title, url: v.url, image: `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg` });
  }
}

// ───────────────────────────── 치지직 생방송 ─────────────────────────────
async function updateLive() {
  const id = config.chzzk.channelId;
  const base = 'https://api.chzzk.naver.com/service';
  const [ch, detail, replays] = await Promise.all([
    get(`${base}/v1/channels/${id}`, { type: 'json' }),
    get(`${base}/v3/channels/${id}/live-detail`, { type: 'json' }).catch(() => null),
    get(`${base}/v1/channels/${id}/videos?sortType=LATEST&pagingType=PAGE&page=0&size=50&videoType=REPLAY`, { type: 'json' }).catch(() => null),
  ]);
  const c = ch.content || {};
  const d = detail?.content || {};
  const open = !!c.openLive || d.status === 'OPEN';
  const prev = readJson('live.json', { history: [] });
  // 다시보기 목록 → 실제 방송 기록 (캘린더용)
  const kst = s => new Date(s.replace(' ', 'T') + '+09:00').getTime();
  const fromReplays = (replays?.content?.data || []).map(v => {
    const end = kst(v.publishDate);
    return { id: v.videoNo, title: v.videoTitle, start: end - v.duration * 1000, end, category: v.videoCategoryValue, thumb: v.thumbnailImageUrl, url: `https://chzzk.naver.com/video/${v.videoNo}` };
  });
  // 2026-12-14 다시 보기를 안 남기는 방송도 기록: 방송 상태(live-detail)의 시작 · 끝 시각으로 (다시 보기가 있으면 그쪽이 먼저)
  const fromDetail = !open && d.openDate && d.closeDate
    ? [{ id: 'L' + (d.liveId ?? ''), title: d.liveTitle || '생방송', start: kst(d.openDate), end: kst(d.closeDate), category: d.liveCategoryValue || null, thumb: null, url: config.chzzk.url }]
    : [];
  const history = [...fromReplays, ...fromDetail, ...(prev.history || [])]
    .filter((v, i, a) => a.findIndex(x => Math.abs(x.start - v.start) < 30 * 60 * 1000) === i)
    .sort((a, b) => b.start - a.start).slice(0, 200);

  const live = {
    updatedAt: Date.now(),
    open,
    channelName: c.channelName,
    channelImage: c.channelImageUrl,
    description: c.channelDescription,
    followers: c.followerCount,
    url: config.chzzk.url,
    title: d.liveTitle || null,
    viewers: open ? d.concurrentUserCount ?? null : null,
    category: d.liveCategoryValue || null,
    tags: d.tags || [],
    openDate: d.openDate ? kst(d.openDate) : null,
    closeDate: d.closeDate ? kst(d.closeDate) : null,
    thumb: d.liveImageUrl ? d.liveImageUrl.replace('{type}', '720') : null,
    history,
  };
  // 시청자 수는 매번 바뀌므로, 방송 중이 아닐 땐 값이 고정되도록 위에서 null 처리
  writeJson('live.json', live);
  console.log(`[live] ${open ? '🔴 방송 중' : '오프라인'} · ${live.title || ''} · 기록 ${history.length}개`);

  // 방송 시작 알림은 Cloudflare 서버(worker/)가 1분마다 확인해서 보냄. liveApi가 없을 때만 여기서 보냄
  if (!config.chzzk.liveApi && open && (!state.live.open || state.live.liveId !== d.liveId)) {
    await sendPush({ tag: 'live', title: `🔴 ${c.channelName || '김치복'} 생방송 시작!`, body: d.liveTitle || '지금 치지직에서 방송 중', url: config.chzzk.url, image: live.thumb || undefined });
  }
  state.live = { open, liveId: d.liveId ?? state.live.liveId };
}

// ───────────────────────────── 스팀 창작마당 주간 TOP ─────────────────────────────
async function weeklyIds() {
  const { appId, count } = config.workshop;
  if (ENV.STEAM_API_KEY) { // 키가 있으면 공식 API 사용
    const q = new URLSearchParams({ key: ENV.STEAM_API_KEY, query_type: '3', days: '7', appid: String(appId), numperpage: String(count), include_recent_votes_only: 'false', 'requiredtags[0]': 'Mod', return_short_description: 'true' });
    const j = await get(`https://api.steampowered.com/IPublishedFileService/QueryFiles/v1/?${q}`, { type: 'json' });
    const ids = (j.response?.publishedfiledetails || []).map(d => d.publishedfileid);
    if (ids.length) return ids;
  }
  const html = await get(`https://steamcommunity.com/workshop/browse/?appid=${appId}&browsesort=trend&section=readytouseitems&actualsort=trend&days=7&p=1`);
  const at = html.indexOf('\\"results\\":[');
  if (at < 0) throw new Error('창작마당 페이지 구조가 바뀜');
  const ids = [...html.slice(at).matchAll(/\\"publishedfileid\\":\\"(\d+)\\"/g)].map(m => m[1]);
  // 결과 객체 안의 children 등에도 publishedfileid가 있을 수 있어, 상위 결과만 쓰도록 중복 제거
  return [...new Set(ids)].slice(0, count);
}

async function updateWorkshop() {
  const ids = await weeklyIds();
  const det = await steamDetails(ids);
  const items = ids.filter(id => det[id]).map((id, i) => ({ rank: i + 1, id, url: `https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`, ...det[id] }));
  if (items.length < 5) throw new Error(`창작마당 항목이 ${items.length}개뿐`);
  const prev = readJson('workshop.json', { items: [] });
  const prevRank = Object.fromEntries((prev.items || []).map(m => [m.id, m.rank]));
  for (const m of items) m.prevRank = prevRank[m.id] ?? m.prevRank ?? null;
  // 설명 한국어 한 줄 요약 (실패해도 순위 갱신은 계속)
  try {
    const ko = await koreanSummaries(items.map(m => ({ id: m.id, rawDescription: det[m.id].raw })));
    for (const m of items) if (ko[m.id]) m.ko = ko[m.id];
  } catch (e) { console.warn('[translate] 건너뜀:', e.message); }
  writeJson('workshop.json', { updatedAt: Date.now(), source: config.workshop.url, items });
  console.log(`[workshop] TOP ${items.length}: ${items.slice(0, 3).map(m => m.title).join(' / ')}`);
}

// ───────────────────────────── 모드 저장소 ─────────────────────────────
// data/mods.json이 원본 (구글 시트와 연동하지 않음). 목록 추가·삭제는 add-mod.mjs로.
// 여기서는 스팀 정보(썸네일·구독자·태그)만 새로 가져와 붙임
async function updateMods() {
  const db = readJson('mods.json', { categories: [], items: [] });
  // 김치복이 사이트에서 드래그로 바꾼 순서(게임 서버에 저장됨)를 파일에도 옮겨 적음. 목록에 없는 모드는 그 대분류 맨 뒤로
  try {
    const o = await get('https://kimchibok-game.kimchibok.workers.dev/api/mods-order', { type: 'json' });
    for (const [cat, ids] of Object.entries(o?.cats || {})) {
      const v = Array.isArray(ids) ? { g: Array.isArray(ids[0]) ? ids : [[null, ids]], del: {} } : ids;   // 예전 형식 [id…] / [[소분류, [id…]], …]도 읽음
      if (!Array.isArray(v?.g)) continue;
      const groups = v.g, del = v.del || {};
      const gone = m => Object.hasOwn(del, m.id) && (m.addedAt || 0) <= del[m.id];   // 사이트에서 지운 모드 (지운 뒤 다시 추가한 건 살림)
      const before = db.items.length;
      db.items = db.items.filter(m => m.category !== cat || !gone(m));
      if (db.items.length !== before) console.log(`[mods] 사이트에서 지운 모드 ${before - db.items.length}개 뺌 (${cat})`);
      const pos = new Map(), sec = new Map(); let n = 0;
      for (const [s, list] of groups) for (const id of list || []) { pos.set(id, n++); if (s) sec.set(id, s); }
      const key = m => (pos.has(m.id) ? pos.get(m.id) : 1e6 + m.order);
      db.items.filter(m => m.category === cat).sort((a, b) => key(a) - key(b)).forEach((m, i) => { m.order = i; if (sec.has(m.id)) m.section = sec.get(m.id); });
    }
  } catch (e) { console.warn('[mods] 사이트에서 바꾼 순서 못 읽음:', e.message); }
  const details = await steamDetails(db.items.map(m => m.steamId));
  for (const m of db.items) if (m.steamId && details[m.steamId]) m.steam = details[m.steamId];
  const changed = writeJson('mods.json', { ...db, updatedAt: Date.now() });
  console.log(`[mods] ${db.items.length}개 (${changed ? '변경됨' : '변경 없음'})`);
}

// ───────────────────────────── 팬카페 최신글 ─────────────────────────────
// 네이버 카페 공개 게시판의 최신글 목록 (로그인 불필요, 비공개 게시판 글은 원래 안 나옴)
async function updateCafe() {
  const slug = new URL(config.cafe.url).pathname.replace(/\//g, '');
  const gate = await get(`https://apis.naver.com/cafe-web/cafe2/CafeGateInfo.json?cluburl=${slug}`, { type: 'json' });
  const cafeId = gate?.message?.result?.cafeInfoView?.cafeId || gate?.message?.result?.cafeId || config.cafe.id;
  if (!cafeId) throw new Error('카페 번호를 못 찾음');
  const j = await get(`https://apis.naver.com/cafe-web/cafe-boardlist-api/v1/cafes/${cafeId}/menus/0/articles?page=1&pageSize=20&sortBy=TIME&viewType=L`, { type: 'json' });
  const items = (j?.result?.articleList || []).filter(a => a.type === 'ARTICLE' && !a.item?.blindArticle).map(({ item: a }) => ({
    id: a.articleId,
    title: a.subject,
    board: (a.menuName || '').trim(),
    head: a.headName || null,
    author: a.writerInfo?.nickName || '',
    time: a.writeDateTimestamp,
    comments: a.commentCount || 0,
    views: a.readCount || 0,
    likes: a.likeCount || 0,
    image: !!a.hasImage,
    thumb: a.representImage || null,
    url: `${config.cafe.url.replace(/\/$/, '')}/${a.articleId}`,
  })).filter(a => a.title);
  if (!items.length) throw new Error('글 목록이 비어 있음');
  // 조회수는 자주 바뀌어서 매번 커밋되지 않도록 저장하지 않음
  for (const a of items) delete a.views;
  writeJson('cafe.json', { updatedAt: Date.now(), cafeId, url: config.cafe.url, items });
  console.log(`[cafe] 최신글 ${items.length}개: ${items.slice(0, 3).map(a => a.title).join(' / ')}`);
}

// ───────────────────────────── 실행 ─────────────────────────────
const jobs = { youtube: updateYoutube, live: updateLive, workshop: updateWorkshop, mods: updateMods, cafe: updateCafe };
export async function run(tasks = []) {
  want = t => !tasks.length || tasks.includes(t);
  state = readJson('state.json', { seenVideos: [], live: { open: false, liveId: null } });
  firstRun = !state.seenVideos.length;
  let failed = 0;
  for (const [name, fn] of Object.entries(jobs)) {
    if (!want(name)) continue;
    try { await fn(); } catch (e) { failed++; console.error(`[${name}] 실패:`, e.message); }
  }
  writeJson('state.json', state);
  return failed;
}
// 이 컴퓨터에서 node scripts/update.mjs 로 직접 실행했을 때만 (Cloudflare 서버에서는 run()만 부름)
if (globalThis.process?.argv?.[1] && /update\.mjs$/.test(process.argv[1]) && !globalThis.navigator?.userAgent?.includes('Cloudflare')) {
  await import(new URL('./lib.mjs', import.meta.url).href);   // 주소로 불러서 Cloudflare 서버로 묶을 때 node 전용 파일이 안 들어감
  if (await run(process.argv.slice(2))) process.exitCode = 1;
}
