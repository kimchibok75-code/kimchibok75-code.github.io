// 사이트 올리기 (2026-11-29, GitHub Pages 대신 Cloudflare Pages)
//   node scripts/deploy-site.mjs        → 마지막 커밋(HEAD) 그대로 만들어서 Cloudflare Pages(kimchibok)에 올림
//   node scripts/deploy-site.mjs --dry  → 만들기만 (올리지 않음)
//   node scripts/deploy-site.mjs --site → 홈페이지만 (2026-12-07): 게임 파일(game.html · game-*.js · game-version.txt)은 지금 올라가 있는 것을 그대로 받아 씀
//                                         → 게임 지문이 안 바뀌어 게임 접속자가 새로 고침되지 않고, 아직 안 올린 게임 수정도 안 나감
// 예전 .github/workflows/update.yml이 하던 준비를 똑같이 함: 게임 파일 지문(game-version.txt · __GAMEV__), __BUILD__, 사이트에 안 올릴 폴더 빼기
// 커밋하지 않은 수정은 올라가지 않음 (꼭 커밋한 뒤에)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEP = path.join(os.tmpdir(), 'kimchibok-deploy'), OUT = path.join(DEP, 'site');   // 2026-12-03 DEP/wrangler.toml = 게임 서버 연결(GAME) 설정, DEP/site = 올릴 파일
const DRY = process.argv.includes('--dry'), SITE = process.argv.includes('--site');
const LIVE = 'https://kimchibok.pages.dev/';
const sh = (cmd, args, o = {}) => execFileSync(cmd, args, { cwd: ROOT, encoding: 'utf8', ...o });

// 1) 커밋 안 한 사이트 파일이 있으면 알려 줌
const dirty = sh('git', ['status', '--porcelain']).split('\n').filter(l => l && !l.startsWith('??') && !/windows-app\//.test(l));
if (dirty.length) console.log(`⚠️ 커밋하지 않은 수정 ${dirty.length}개는 올라가지 않아요:\n` + dirty.slice(0, 10).join('\n'));

// 2) 마지막 커밋 파일만 꺼냄 (git archive)
fs.rmSync(DEP, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
// 2026-12-03 게임 요청 중계(_worker.js · _routes.json)가 게임 서버를 부르는 연결. 이 설정으로 올리면 Pages 대시보드 설정 대신 이게 쓰임
fs.writeFileSync(path.join(DEP, 'wrangler.toml'), [
  'name = "kimchibok"', 'pages_build_output_dir = "site"', 'compatibility_date = "2026-11-28"', '',
  '[[services]]', 'binding = "GAME"', 'service = "kimchibok-game"', '',
].join('\n'));
const SKIP = ['plan', 'worker', 'game-worker', 'scripts', 'CLAUDE.md', '텍스쳐 템플릿', 'windows-app', '사무실에서 이어서 하기.md', '.github', '.gitignore', 'package.json', 'package-lock.json', 'README.md', '*.bat'];   // 사이트에 안 올리는 것 (처음부터 안 꺼냄: 큰 폴더를 지우다 node가 멈춘 적 있음)
const archiveArgs = ['HEAD', '--', '.', ...SKIP.map(x => ':(exclude,glob)' + (x.includes('*') ? x : x + (x.includes('.') ? '' : '/**')))];
const windows = process.platform === 'win32';
const archive = path.join(os.tmpdir(), windows ? 'kimchibok-site.zip' : 'kimchibok-site.tar');
try {
  sh('git', ['-c', 'core.quotepath=false', 'archive', windows ? '--format=zip' : '--format=tar', '-o', archive, ...archiveArgs]);
  if (windows) {
    // Windows tar can fail to restore UTF-8 file names under the active code page.
    sh('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command',
      '$ErrorActionPreference = "Stop"; Add-Type -AssemblyName System.IO.Compression.FileSystem; [IO.Compression.ZipFile]::ExtractToDirectory($env:KIMCHIBOK_ARCHIVE, $env:KIMCHIBOK_SITE_OUT)'],
      { env: { ...process.env, KIMCHIBOK_ARCHIVE: archive, KIMCHIBOK_SITE_OUT: OUT } });
  } else {
    sh('tar', ['-xf', archive, '-C', OUT]);
  }
} finally {
  fs.rmSync(archive, { force: true });
}
const B = sh('git', ['rev-parse', '--short=8', 'HEAD']).trim();

// 2-1) 공개 전 사냥터 (2026-12-28, game-sky.js의 SKY_OPEN): 꺼져 있으면 규칙 · 이펙트 파일을 빈 파일로 바꾸고 그림 · 소리도 뺌 → 사이트 파일을 뜯어봐도 안 나옴
for (const [id, V] of [['sky', 'SKY'], ['sea', 'SEA']]) {
  const SK = path.join(OUT, `assets/js/game-${id}.js`), src = fs.existsSync(SK) ? fs.readFileSync(SK, 'utf8') : '';
  if (src && !new RegExp(`const ${V}_OPEN = true;`).test(src)) {
    fs.writeFileSync(SK, `export const ${V} = null;\n`); fs.writeFileSync(path.join(OUT, `assets/js/game-${id}fx.js`), `export const ${id}Fx = null;\n`);
    let cut = 0; for (const [d, re] of [['assets/img/town', new RegExp(`^(mon-${id}|hbg-${id}|fi-${id}|item-(drop|boss)_${id}|fx-${id}-)`)], ['assets/audio/sfx', new RegExp(`^${id}-`)], ['assets/audio', new RegExp(`^hunt-${id}`)]]) for (const f of fs.readdirSync(path.join(OUT, d))) if (re.test(f)) { fs.rmSync(path.join(OUT, d, f)); cut++; }
    console.log(`🔒 공개 전 사냥터 빼기 (${id}, 파일 ${cut}개)`);
  }
}

// 3) 게임 파일 지문: 게임이 바뀌었을 때만 달라짐 → 접속 중인 사람 자동 새로 고침
const P = f => path.join(OUT, f);
const js = fs.readdirSync(P('assets/js')).filter(f => /^game-.*\.js$/.test(f)).sort().map(f => 'assets/js/' + f);
let GV;
if (SITE) {
  // 홈페이지만: 지금 서버의 게임 파일을 그대로 (이미 __GAMEV__ · __BUILD__가 바뀐 파일이라 아래에서 다시 안 바뀜)
  const live = async f => { const r = await fetch(LIVE + f + '?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error(`${f} 못 받음 (${r.status})`); return Buffer.from(await r.arrayBuffer()); };
  GV = (await live('game-version.txt')).toString().trim();
  if (!/^[0-9a-f]{8}$/.test(GV)) throw new Error('지금 게임 지문을 못 읽었어요: ' + GV);
  // 2026-12-07 사고: 예전(캐시된) 게임 파일을 받아 그대로 올려서 가방 리뉴얼 · 미니 게임 센터가 사라졌음
  //   → 받은 파일이 지금 지문 · 같은 빌드인지 꼭 확인하고, 하나라도 다르면 올리지 않고 멈춤
  const html = await live('game.html'), htmlS = html.toString();
  if (!htmlS.includes(GV)) throw new Error(`받은 game.html이 지금 게임(지문 ${GV})이 아니에요 (예전 캐시?) → 올리지 않고 멈춰요`);
  const LB = (htmlS.match(/game-rules\.js\?v=([0-9a-f]{8})/) || [])[1]; if (!LB) throw new Error('받은 game.html의 빌드 번호를 못 읽었어요 → 멈춰요');
  fs.writeFileSync(P('game.html'), html);
  let kept = 0;
  for (const f of js) {
    let buf; try { buf = await live(f); } catch { fs.rmSync(P(f), { force: true }); continue; }   // 서버에 아직 없는 새 게임 파일은 빼기
    const vs = [...buf.toString().matchAll(/\.js\?v=([0-9a-f]{8})/g)].map(m => m[1]);
    if (vs.some(v => v !== LB)) throw new Error(`받은 ${f}가 지금 게임과 빌드가 달라요 (${[...new Set(vs)].join(',')} ≠ ${LB}) → 올리지 않고 멈춰요`);
    fs.writeFileSync(P(f), buf); kept++;
  }
  console.log(`🎮 게임 파일은 지금 서버 것 그대로 (지문 ${GV} · js ${kept}개) → 게임 새로 고침 없음`);
} else GV = crypto.createHash('sha1').update(Buffer.concat(['game.html', ...js].map(f => fs.readFileSync(P(f))))).digest('hex').slice(0, 8);
fs.writeFileSync(P('game-version.txt'), GV + '\n');
for (const f of ['index.html', 'mods.html', 'weekly.html', 'schedule.html', 'community.html', 'read.html', 'post.html', 'pack.html', 'game.html']) {
  if (!fs.existsSync(P(f))) continue;
  fs.writeFileSync(P(f), fs.readFileSync(P(f), 'utf8').replaceAll('__GAMEV__', GV).replaceAll('__BUILD__', B));
}

// 2026-12-01: 게임 js끼리 불러오는 줄(from './game-life.js')에도 같은 ?v=를 붙임. game.html은 ?v=를 붙여 부르고 js끼리는 안 붙여서
//   같은 파일이 두 번(서로 다른 주소로) 불러와져 값이 둘로 갈라졌음 (경매장 가격이 화면 · 서버 2배 차이, 새 곡물이 안 보임 — kimchibok.com은 js를 4시간 기억)
for (const f of fs.readdirSync(P('assets/js')).filter(f => f.endsWith('.js'))) {
  const src = fs.readFileSync(P('assets/js/' + f), 'utf8'), out = src.replaceAll('__BUILD__', B).replace(/((?:from\s*|import\s*\(\s*)(['"])\.\/[\w.-]+\.js)\2/g, (m, a, q) => `${a}?v=${B}${q}`);
  if (out !== src) fs.writeFileSync(P('assets/js/' + f), out);
}
const count = (d => { let n = 0; const w = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) e.isDirectory() ? w(path.join(p, e.name)) : n++; }; w(d); return n; })(OUT);
console.log(`📦 만든 파일 ${count}개 · 커밋 ${B} · 게임 지문 ${GV} → ${OUT}`);
if (DRY) process.exit(0);

// 5) Cloudflare Pages에 올림 (게임 서버와 같은 Cloudflare 로그인)
try { execFileSync('npx', ['--yes', 'wrangler@4.45.0', 'pages', 'deploy', '--project-name', 'kimchibok', '--branch', 'main', '--commit-dirty=true', '--commit-message', B], { cwd: DEP, stdio: 'inherit', shell: true }); }
catch (e) { if (e.status !== 3221226505) throw e; }   // 윈도우에서 wrangler가 끝날 때 이 번호로 꺼지는 일이 있음 (올리기는 이미 끝남)
console.log('✅ 사이트를 올렸어요: https://kimchibok.pages.dev (kimchibok.com을 연결했으면 거기도)');
