// 2026-12-03 게임 요청 중계 (Cloudflare Pages)
// 한국에서 kimchibok-game.…workers.dev로 바로 가면 미국 시애틀을 거쳐 왕복 0.5~0.9초가 걸림.
// kimchibok.pages.dev는 서울에서 받으므로, 여기서 받아 게임 서버(service binding GAME)로 바로 넘김.
// 넘기는 주소는 _routes.json에 적은 것만 (사이트 파일은 이 코드를 안 거침 = 요청 수 안 늘어남).
// 요청을 그대로 넘기므로 접속 IP(CF-Connecting-IP) · Origin · 로그인 머리글이 그대로 감.
const WS = new Set(['/ws', '/raid-ws', '/jack-ws', '/jump-ws', '/battle-ws', '/bingo-ws']);
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if ((u.pathname.startsWith('/api/') || WS.has(u.pathname)) && env.GAME) {
      return env.GAME.fetch(new Request('https://kimchibok-game.kimchibok.workers.dev' + u.pathname + u.search, req));
    }
    return env.ASSETS.fetch(req);
  },
};
