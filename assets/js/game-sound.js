// 치복 온라인 소리: 효과음과 배경 음악을 코드(Web Audio)로 만들어 냄. 마을 배경 음악만 파일 (assets/audio/town.mp3, 2026-11-20)
// sfx('coin') → 효과음, bgm('town' | 'hunt' | 'raid' | null) → 배경 음악
// 설정은 이 기기에만 저장 (localStorage cbt-snd = { sfx, bgm, mute })

import { SKY } from './game-sky.js'; import { SEA } from './game-sea.js';
let A = null, master = null, sfxBus = null, bgmBus = null, noiseBuf = null;
const live = new Map(); let total = 0;   // 동시에 나는 소리 수 (너무 많이 겹치지 않게)
// mix (2026-11-22 건의: 휴대폰에서 게임을 켜면 유튜브 창 모드가 멈춤): 켜면 배경 음악 파일을 <audio>가 아니라 Web Audio 버퍼로 틀어서
//   안드로이드가 '소리 차지(오디오 포커스)'를 게임에 넘기지 않음 → 다른 앱 소리가 안 멈춤. 아이폰은 audioSession 'ambient'(섞어 듣기, 무음 스위치를 따름)
//   버퍼는 메모리를 아끼려고 24kHz 한 채널로 줄여 두고 지금 곡(+마을 곡)만 기억. 휴대폰은 기본 켬, PC는 기본 끔
const TOUCH = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export const SND = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem('cbt-snd')) || {}; } catch {} return { sfx: o.sfx ?? .7, bgm: o.bgm ?? .4, mute: !!o.mute, mix: o.mix ?? TOUCH }; })();
const sessSync = () => { try { if (navigator.audioSession) navigator.audioSession.type = SND.mix ? 'ambient' : 'auto'; } catch {} };
sessSync();
export function sndMix(on) {
  SND.mix = !!on; sessSync(); try { localStorage.setItem('cbt-snd', JSON.stringify(SND)); } catch {}
  for (const k in FA) FA[k].el.pause(); bufStop(); M.mode = undefined; M.load = null; musicKick();
}
export function sndSave() {
  try { localStorage.setItem('cbt-snd', JSON.stringify(SND)); } catch {}
  if (!A) return;
  const t = A.currentTime;
  master.gain.setTargetAtTime(SND.mute ? 0 : 1, t, .03);
  sfxBus.gain.setTargetAtTime(SND.sfx, t, .03);
  bgmBus.gain.setTargetAtTime(SND.bgm * .55, t, .05);
  if (SND.bgm > 0 && !SND.mute) musicKick();
}

function init() {
  if (A) return A;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  A = new AC();
  master = A.createGain(); master.connect(A.destination);
  const comp = A.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(master);
  sfxBus = A.createGain(); sfxBus.connect(comp);
  bgmBus = A.createGain(); bgmBus.connect(comp);
  noiseBuf = A.createBuffer(1, A.sampleRate, A.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  sndSave();
  return A;
}
// 휴대폰·브라우저는 처음 화면을 누른 뒤에야 소리가 남
export function sndUnlock() {
  const go = () => { if (!init()) return; if (A.state === 'suspended') A.resume(); musicKick(); };
  for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, go, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!A) return; if (document.hidden) { A.suspend(); for (const k in FA) FA[k].el.pause(); } else A.resume().then(musicKick); });
}

// ───── 소리 재료 ─────
// tone: 음 하나 (f → f2로 미끄러짐). at = 몇 초 뒤, t = 길이, v = 크기, a = 처음 커지는 시간
function tone(o, bus = sfxBus) {
  const t0 = A.currentTime + (o.at || 0), t = o.t || .1, v = (o.v ?? .3);
  const os = A.createOscillator(), g = A.createGain();
  os.type = o.type || 'sine'; os.frequency.setValueAtTime(o.f, t0);
  if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + t);
  if (o.det) os.detune.value = o.det;
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + (o.a ?? .005));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
  let out = g;
  if (o.lp) { const fl = A.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; g.connect(fl); out = fl; }
  os.connect(g); out.connect(bus); os.start(t0); os.stop(t0 + t + .02);
}
// noise: 쉬익·탁 소리 (필터로 높낮이)
function noise(o, bus = sfxBus) {
  const t0 = A.currentTime + (o.at || 0), t = o.t || .1, v = (o.v ?? .3);
  const s = A.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const fl = A.createBiquadFilter(); fl.type = o.ft || 'bandpass'; fl.Q.value = o.q ?? 1;
  fl.frequency.setValueAtTime(o.f || 1000, t0); if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t0 + t);
  const g = A.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + (o.a ?? .004)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
  s.connect(fl); fl.connect(g); g.connect(bus); s.start(t0, Math.random() * .5); s.stop(t0 + t + .02);
}
const N = n => 440 * Math.pow(2, (n - 69) / 12);   // 음 번호 → 주파수 (60 = 가운데 도)
const arp = (notes, step, o = {}) => notes.forEach((n, i) => tone({ type: 'triangle', t: .16, v: .22, ...o, f: N(n), at: (o.at || 0) + i * step }));
// 2026-11-25 전직 스킬 소리 재료
const bell = (f, t, v, at = 0) => { tone({ type: 'sine', f, t, v, at }); tone({ type: 'sine', f: f * 2.76, t: t * .55, v: v * .45, at }); tone({ type: 'sine', f: f * 5.4, t: t * .3, v: v * .25, at }); };
const choir = (notes, t, v, at = 0) => notes.forEach((n, i) => { tone({ type: 'sine', f: N(n), t, v, a: t * .6, at: at + i * .02 }); tone({ type: 'triangle', f: N(n), t, v: v * .5, a: t * .6, at: at + i * .02, det: 9 }); });
const clink = (r, at = 0) => { tone({ type: 'square', f: 2300 * r, f2: 1900 * r, t: .06, v: .05, lp: 7000, at }); tone({ type: 'triangle', f: 3400 * r, t: .1, v: .04, at }); noise({ ft: 'highpass', f: 4500, t: .04, v: .12, at }); };
const howl = (f, at = 0, v = 1) => { tone({ type: 'sine', f: f * .8, f2: f * 1.25, t: .45, v: .13 * v, a: .2, at }); tone({ type: 'sine', f: f * 1.25, f2: f * .95, t: .8, v: .12 * v, a: .05, at: at + .42 }); tone({ type: 'triangle', f: f * 2.5, f2: f * 1.9, t: .8, v: .02 * v, at: at + .42 }); noise({ ft: 'bandpass', f: f * 2, q: 3, t: 1.1, v: .05 * v, a: .3, at }); };

// ───── 효과음 목록 ─────  r = 높낮이를 살짝 흔드는 값 (같은 소리가 똑같이 안 들리게)
// 녹음한 효과음 (2026-12-27, 스트랭스): assets/audio/sfx/st-*.mp3 = Freesound의 CC0 녹음 + 코드로 만든 바위 소리를 섞은 것. 그 직업으로 사냥터 · 레이드에 들어갈 때만 받음 (sfxWarm), 아직 못 받았으면 예전 소리
const SMP = {}, SMV = { qup: .45, qhit: .32, qpop: .3, qdrop: .3, jump: .36, swing: .45, land: .28, throw: .42, thit: .32, catch: .32,
  rpshot: .4, rpopen: .55, rpgust: .36, rpfade: .5, rpstorm: .42, rpvol: .26, rphit: .22, rpsuck: .48, rpburst: .36, rpcharge: .34, rprapid: .32, rplast: .36,
  mohf: .32, mohr: .32, mohm: .3, mohg: .32, mohp: .3, mohi: .32, mocrit: .34, mokf: .42, mokr: .42, mokm: .4, mokg: .42, mokp: .4, moki: .42, moboss: .7, mobossk: .7, mohurt: .32, mowarn: .4, moact: .34, mojump: .38, moboom: .5, mospit: .36, mosonic: .34, moflame: .45, mogear: .42, moice: .42, moquake: .5, mowind: .45, mogears: .5 },   /* mo… = 몬스터 (2026-12-27 사용자: 뿅뿅 전자음 → 진짜 타격음, ChibokSound/mon/mix.py). h 맞음 · k 쓰러짐 + 재질 f 살 r 돌 m 쇠 g 끈적 p 종이 i 얼음 */
    /* rp… = 래피드슈터 전직 스킬 (2026-12-27, ChibokSound/rp/mix.py) */
  SMO = { ...Object.fromEntries(['mohf', 'mohr', 'mohm', 'mohg', 'mohp', 'mohi', 'mocrit', 'mokf', 'mokr', 'mokm', 'mokg', 'mokp', 'moki', 'mohurt', 'moact', 'mospit'].map(k => [k, 'hit0'])), moboss: 'roar0', mobossk: 'boom', moboom: 'boom', moquake: 'boom', moflame: 'fire', qup: 'warp', qhit: 'boom', qpop: 'hit', qdrop: 'hit', jump: 'warp', land: 'boom', throw: 'crit', thit: 'boom', catch: 'hit', rpshot: 'arrow', rpgust: 'warp', rpvol: 'arrow', rphit: 'hit', rpburst: 'boom', rprapid: 'jVolley', rplast: 'boom' };
for (const X of [SKY, SEA]) if (X) Object.assign(SMV, X.snd);
const SGRP = k => (k.startsWith('rp') ? 'rp' : k.startsWith('mo') ? 'mo' : SKY && k in SKY.snd ? 'sky' : SEA && k in SEA.snd ? 'sea' : 'st'), SMF = k => (SGRP(k) === 'st' ? 'st-' + k : SGRP(k) + '-' + k.slice(SGRP(k).length));
export function sfxWarm(w = 'st') {   // w: 'st' 스트랭스 · 'rp' 래피드슈터 · 'mo' 몬스터 (모두)
  if (!A || SND.sfx <= 0) return; const v = new URL(import.meta.url).search;
  for (const k in SMV) if (!SMP[k] && SGRP(k) === w) { SMP[k] = 1; fetch(`assets/audio/sfx/${SMF(k)}.mp3${v}`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject())).then(b => new Promise((ok, no) => { const p = A.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); })).then(b => { SMP[k] = b; }).catch(() => { SMP[k] = 0; }); }
}
function smp(k, r, v = 1) {
  const b = SMP[k]; if (!b || b === 1) { if (!b) sfxWarm(SGRP(k)); return SMO[k] && FX[SMO[k]](r); }
  const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = 1 + (r - 1) * .6; g.gain.value = SMV[k] * v; s.connect(g); g.connect(sfxBus); s.start();
}
const FX = {
  stQup: (r, v) => smp('qup', r, v), stQhit: (r, v) => smp('qhit', r, v), stQpop: (r, v) => smp('qpop', r, v), stQdrop: (r, v) => smp('qdrop', r, v),   // 대지 진동
  stJump: (r, v) => smp('jump', r, v), stSwing: (r, v) => smp('swing', r, v), stLand: (r, v) => smp('land', r, v),   // 낙하 강타
  rpShot: (r, v) => smp('rpshot', r, v), rpOpen: (r, v) => smp('rpopen', 1, v), rpGust: (r, v) => smp('rpgust', r, v), rpFade: (r, v) => smp('rpfade', 1, v),   // 윈드 가디스
  rpStorm: (r, v) => smp('rpstorm', r, v), rpVol: (r, v) => smp('rpvol', r, v), rpHit: (r, v) => smp('rphit', r, v), rpSuck: (r, v) => smp('rpsuck', 1, v), rpBurst: (r, v) => smp('rpburst', r, v),   // 애로우 템페스트
  rpCharge: (r, v) => smp('rpcharge', r, v), rpRapid: (r, v) => smp('rprapid', 1, v), rpLast: (r, v) => smp('rplast', r, v),   // 리미트 브레이크
  moHit: (r, k) => smp(k === 'c' ? 'skyhc' : 'moh' + (k || 'f'), r), moKill: (r, k) => smp(k === 'c' ? 'skykc' : 'mok' + (k || 'f'), r), moBossK: r => smp('mobossk', r), moWarn: r => smp('mowarn', r), moAct: r => smp('moact', r), moJump: r => smp('mojump', r), moBoom: r => smp('moboom', r), moSpit: r => smp('mospit', r), moSonic: r => smp('mosonic', r), moFlame: r => smp('moflame', r), moGear: r => smp('mogear', r), moIce: r => smp('moice', r), moQuake: r => smp('moquake', r), moWind: r => smp('mowind', r), moGears: r => smp('mogears', r),   // 몬스터
  ...Object.fromEntries([SKY, SEA].filter(Boolean).flatMap(X => Object.keys(X.snd).map(k => [k.slice(0, 3) + k[3].toUpperCase() + k.slice(4), (r, v) => smp(k, r, v)]))),
  stThrow: (r, v) => smp('throw', r, v), stThit: (r, v) => smp('thit', r, v), stCatch: (r, v) => smp('catch', 1, v),   // 지팡이 투척
  click: r => tone({ type: 'triangle', f: 720 * r, f2: 540 * r, t: .05, v: .16 }),
  open: r => { tone({ f: 520 * r, t: .07, v: .14 }); tone({ f: 780 * r, t: .1, v: .14, at: .05 }); },
  close: r => { tone({ f: 700 * r, t: .06, v: .12 }); tone({ f: 470 * r, t: .09, v: .12, at: .04 }); },
  error: () => { tone({ type: 'square', f: 220, f2: 160, t: .16, v: .07, lp: 1400 }); tone({ type: 'square', f: 180, f2: 130, t: .18, v: .07, lp: 1400, at: .09 }); },
  coin: r => { tone({ type: 'square', f: 988 * r, t: .07, v: .08, lp: 5000 }); tone({ type: 'square', f: 1319 * r, t: .22, v: .08, lp: 5000, at: .06 }); },
  buy: r => { FX.coin(r); tone({ type: 'triangle', f: 1568 * r, t: .25, v: .12, at: .14 }); },
  levelup: () => { arp([72, 76, 79, 84], .08, { v: .2, t: .22 }); arp([79, 84, 88], .06, { type: 'sine', v: .12, at: .36, t: .4 }); noise({ ft: 'highpass', f: 6000, t: .5, v: .05, at: .3 }); },
  gacha: () => { for (let i = 0; i < 7; i++) tone({ type: 'triangle', f: N(64 + i * 2), t: .07, v: .12, at: i * .055 }); noise({ ft: 'highpass', f: 3000, f2: 9000, t: .4, v: .04 }); },
  // 뽑기 결과: g = 등급 번호 (0 빈약 ~ 6 신화) → 좋을수록 화려하게
  reveal: (r, g = 0) => { const top = [60, 64, 67, 72, 76, 79, 84].slice(0, 2 + Math.min(5, g)); arp(top, .07, { v: .16 + g * .015 }); if (g >= 4) { noise({ ft: 'highpass', f: 5000, t: .7, v: .06, at: .1 }); tone({ type: 'sine', f: N(96), t: .6, v: .06, at: .2 }); } },
  hit: r => smp('mohf', r), hit0: r => { noise({ f: 1400 * r, q: .8, t: .06, v: .3 }); tone({ type: 'triangle', f: 170 * r, f2: 80, t: .09, v: .3 }); },
  crit: r => smp('mocrit', r),
  magic: r => { tone({ f: 620 * r, f2: 1400 * r, t: .16, v: .12 }); tone({ type: 'triangle', f: 930 * r, f2: 2100 * r, t: .14, v: .06, at: .02 }); },
  arrow: r => { noise({ ft: 'highpass', f: 2500 * r, f2: 5000, t: .12, v: .12 }); tone({ type: 'triangle', f: 500 * r, f2: 300, t: .05, v: .08 }); },
  hurt: r => smp('mohurt', r),
  kill: r => smp('mokf', r),
  die: () => { tone({ type: 'triangle', f: 440, f2: 110, t: .7, v: .2 }); tone({ type: 'triangle', f: 330, f2: 82, t: .8, v: .14, at: .15 }); },
  skill: r => { tone({ type: 'sawtooth', f: 300 * r, f2: 900 * r, t: .22, v: .06, lp: 2500 }); noise({ ft: 'highpass', f: 2000, f2: 7000, t: .25, v: .07 }); },
  chop: r => { noise({ ft: 'lowpass', f: 900 * r, q: 1.5, t: .08, v: .4 }); tone({ type: 'triangle', f: 210 * r, f2: 120, t: .08, v: .25 }); },
  mine: r => { tone({ type: 'square', f: 1500 * r, t: .05, v: .06, lp: 6000 }); tone({ f: 2300 * r, t: .16, v: .07, at: .005 }); noise({ ft: 'highpass', f: 3500, t: .05, v: .16 }); },
  splash: r => { noise({ ft: 'lowpass', f: 2600 * r, f2: 350, t: .4, v: .3 }); noise({ ft: 'highpass', f: 4000, t: .15, v: .06, at: .02 }); },
  cast: r => { noise({ ft: 'highpass', f: 1500 * r, f2: 4000, t: .2, v: .1 }); FX.splash(r * 1.2); },
  bite: r => { tone({ f: 900 * r, t: .05, v: .14 }); tone({ f: 900 * r, t: .05, v: .14, at: .09 }); },
  catch: () => { FX.splash(1.1); arp([67, 72, 76, 79], .07, { v: .17, at: .1 }); },
  plant: r => { noise({ ft: 'lowpass', f: 700 * r, t: .12, v: .22 }); tone({ f: 330 * r, f2: 420 * r, t: .1, v: .1, at: .05 }); },
  sizzle: () => { noise({ ft: 'highpass', f: 2600, f2: 5200, t: 1.3, v: .22, a: .02 }); noise({ ft: 'bandpass', f: 4200, q: 1.2, t: .9, v: .12, at: .05 }); noise({ ft: 'lowpass', f: 900, f2: 300, t: .5, v: .1 }); },   // 2026-11-28 사우나 물 붓기 (취이익)
  glass: () => { noise({ ft: 'highpass', f: 3200, f2: 7000, t: .5, v: .22 }); for (let i = 0; i < 7; i++) clink(.8 + Math.random() * .7, .02 + i * .045 + Math.random() * .03); bell(1600, .7, .05, .03); },   // 2026-12-04 거울 마녀: 유리 깨지는 소리
  water: r => { for (let i = 0; i < 4; i++) noise({ f: 2600 * r + i * 300, q: 4, t: .08, v: .1, at: i * .06 }); },
  harvest: r => { tone({ f: 500 * r, f2: 900 * r, t: .08, v: .15 }); FX.coin(r * .9); },
  hammer: r => { tone({ type: 'square', f: 1900 * r, t: .03, v: .07, lp: 7000 }); tone({ f: 2800 * r, t: .25, v: .06 }); noise({ ft: 'highpass', f: 4000, t: .05, v: .2 }); },
  enhOk: () => { arp([72, 76, 79, 84, 88], .06, { v: .17 }); noise({ ft: 'highpass', f: 6000, t: .5, v: .05, at: .2 }); },
  enhFail: () => { tone({ type: 'triangle', f: 392, t: .18, v: .17 }); tone({ type: 'triangle', f: 311, t: .3, v: .17, at: .16 }); },
  pop: r => tone({ f: 420 * r, f2: 980 * r, t: .08, v: .12 }),
  chat: r => tone({ f: 1250 * r, t: .04, v: .05 }),
  door: r => { noise({ ft: 'lowpass', f: 500, t: .1, v: .2 }); tone({ type: 'triangle', f: 160 * r, f2: 110, t: .12, v: .15 }); },
  build: r => { FX.hammer(r); FX.hammer(r * .95); setTimeout(() => FX.hammer(r * 1.05), 160); setTimeout(() => FX.enhOk(), 380); },
  warp: r => { tone({ f: 200 * r, f2: 1200 * r, t: .3, v: .1 }); noise({ ft: 'bandpass', f: 600, f2: 3000, t: .3, v: .08 }); },
  alarm: () => { for (let i = 0; i < 2; i++) { tone({ type: 'sawtooth', f: N(57), t: .35, v: .07, lp: 1800, at: i * .42, a: .03 }); tone({ type: 'sawtooth', f: N(64), t: .35, v: .06, lp: 1800, at: i * .42, a: .03 }); } },
  roar: r => smp('moboss', r), roar0: () => { noise({ ft: 'lowpass', f: 600, f2: 180, t: 1.1, v: .45, a: .08 }); tone({ type: 'sawtooth', f: 95, f2: 55, t: 1.1, v: .14, lp: 700, a: .08 }); },
  fire: r => noise({ ft: 'lowpass', f: 1800 * r, f2: 300, t: .7, v: .3, a: .05 }),
  boom: r => { noise({ ft: 'lowpass', f: 900 * r, f2: 120, t: .6, v: .45 }); tone({ f: 90 * r, f2: 40, t: .5, v: .3 }); },
  // 2026-11-23 전직 연출 (3.2초에 쾅): 점점 차오르는 상승음 + 빨라지는 북소리 + 반짝임 → 쾅 + 승리 화음
  jobUp: () => {
    const B = 3.2;
    tone({ type: 'sawtooth', f: N(36), f2: N(72), t: B, v: .07, a: B * .97, lp: 2200 });         // 낮은 곳에서 끌어올리는 소리
    tone({ type: 'sawtooth', f: N(43), f2: N(79), t: B, v: .05, a: B * .97, lp: 2600, det: 12 });
    tone({ type: 'sine', f: N(48), f2: N(84), t: B, v: .06, a: B * .97 });
    noise({ ft: 'bandpass', f: 300, f2: 7000, q: 1.2, t: B, v: .16, a: B * .97 });                 // 쉬이이익 차오름
    let at = .15, gap = .5; while (at < B - .1) { tone({ f: 110, f2: 45, t: .18, v: .32 * (.5 + at / B * .7) , at }); noise({ ft: 'lowpass', f: 400, t: .08, v: .18 * (at / B), at }); at += gap; gap = Math.max(.09, gap * .8); }   // 두근 → 점점 빨라짐
    for (let i = 0; i < 10; i++) tone({ type: 'triangle', f: N(84 + (i % 5) * 2), t: .12, v: .03 + i * .006, at: 1.2 + i * .19 });   // 반짝반짝
    tone({ type: 'sine', f: N(96), t: .25, v: .05, at: B - .25, a: .24 });                         // 터지기 직전 숨 멈춤
    // 쾅!
    noise({ ft: 'lowpass', f: 1200, f2: 90, t: 1.4, v: .55, at: B });
    tone({ f: 80, f2: 32, t: 1.2, v: .42, at: B });
    noise({ ft: 'highpass', f: 5000, t: 1.6, v: .08, at: B + .05 });
    [[60, 64, 67, 72], [65, 69, 72, 77], [67, 71, 74, 79], [72, 76, 79, 84]].forEach((c, k) => c.forEach(n => tone({ type: 'triangle', f: N(n), t: k === 3 ? 1.8 : .32, v: .1, at: B + .15 + k * .2 })));   // 빰 빰 빰 빠~
    arp([84, 88, 91, 96], .07, { type: 'sine', v: .07, at: B + .8, t: .6 });
  },
  // ───── 2026-11-25 전직 스킬 전용 소리 (사용자: 괜찮은 스킬에는 괜찮은 소리 · 팔라딘 광역이 레벨업 소리와 같아 흠칫함) ─────
  // bell: 종소리 (배음 3개가 천천히 사라짐). choir: 사인파 화음이 부드럽게 차오름
  // 팔라딘 성역 전개: 하늘에서 성가대 화음이 차오르며 대검이 떨어지는 바람 소리
  jSanct: r => { choir([69, 73, 76, 81], .7, .05, .1); noise({ ft: 'highpass', f: 7000 * r, f2: 700, t: .45, v: .14, a: .3 }); tone({ type: 'sine', f: N(93), f2: N(81), t: .42, v: .04, a: .35 }); },
  // 대검이 꽂힘: 묵직한 쿵 + 길게 울리는 성스러운 종
  jSanctHit: r => { noise({ ft: 'lowpass', f: 700 * r, f2: 80, t: .7, v: .5 }); tone({ f: 70 * r, f2: 34, t: .6, v: .38 }); bell(N(64) * r, 1.8, .13); bell(N(76) * r, 1.4, .06, .04); noise({ ft: 'highpass', f: 6000, t: 1.1, v: .05, at: .05 }); },
  // 심판의 빛: 높은 종 두 번 + 위로 솟는 빛 소리 (레벨업 아르페지오와 다르게)
  jJudge: r => { bell(N(81) * r, 1.6, .1); bell(N(88) * r, 1.3, .07, .22); choir([76, 81, 85, 88], .9, .04, .05); noise({ ft: 'bandpass', f: 1500, f2: 9000, q: 2, t: .8, v: .08, a: .5 }); },
  // 빛 기둥 한 번: 찌잉 + 작은 종
  jJudgeHit: r => { tone({ type: 'sine', f: 2400 * r, f2: 700, t: .18, v: .1 }); noise({ ft: 'highpass', f: 5000 * r, t: .14, v: .1 }); bell(N(84) * r, .5, .04); tone({ f: 140 * r, f2: 60, t: .16, v: .18 }); },
  // 워록 죽음의 손아귀: 낮게 웅웅 차오르는 어둠 + 귓속말 같은 바람
  jGrasp: r => { tone({ type: 'sawtooth', f: 55 * r, f2: 41, t: 1, v: .1, lp: 380, a: .35 }); tone({ type: 'sawtooth', f: 58 * r, f2: 43, t: 1, v: .08, lp: 380, a: .35, det: 25 }); noise({ ft: 'bandpass', f: 1300, f2: 500, q: 7, t: .9, v: .12, a: .45 }); noise({ ft: 'lowpass', f: 300, f2: 900, t: .4, v: .2, a: .38 }); },
  // 구체가 열림: 둔탁한 쿵 + 낮게 갈라지는 소리
  jGraspHit: r => { noise({ ft: 'lowpass', f: 500 * r, f2: 60, t: .9, v: .5 }); tone({ type: 'sawtooth', f: 90 * r, f2: 38, t: .8, v: .16, lp: 600 }); tone({ type: 'sine', f: 62 * r, f2: 30, t: .9, v: .3 }); },
  // 죽음의 저주: 불길한 불협화음 + 사슬이 철컹철컹
  jCurse: r => { tone({ type: 'sawtooth', f: N(45) * r, t: 1.1, v: .07, lp: 900, a: .2 }); tone({ type: 'sawtooth', f: N(51) * r, t: 1.1, v: .06, lp: 900, a: .2 }); tone({ type: 'sine', f: N(33) * r, t: 1.2, v: .2, a: .15 }); [.1, .22, .3, .45, .52].forEach(at => clink(r * (.9 + Math.random() * .3), at)); },
  // 저주 한 번: 사슬 한 번 + 낮은 맥박
  jCurseHit: r => { clink(r); tone({ type: 'sine', f: 75 * r, f2: 45, t: .2, v: .2 }); },
  // 와일드헌터 늑대 몰이: 늑대 울음 두 마리
  jHowl: r => { howl(N(62) * r, 0); howl(N(66) * r, .28, .7); noise({ ft: 'lowpass', f: 600, t: .3, v: .12 }); },
  // 늑대 질풍: 거센 바람 + 짧은 울음
  jGust: r => { noise({ ft: 'bandpass', f: 300 * r, f2: 2600, q: .8, t: .7, v: .3, a: .15 }); noise({ ft: 'bandpass', f: 2600, f2: 500, q: .8, t: .6, v: .2, at: .55 }); howl(N(67) * r, .1, .6); },
  // 늑대가 물어뜯음: 딱 + 으르렁
  jBite: r => { noise({ ft: 'highpass', f: 3000 * r, t: .04, v: .22 }); tone({ type: 'triangle', f: 700 * r, f2: 180, t: .07, v: .18 }); tone({ type: 'sawtooth', f: 110 * r, f2: 80, t: .16, v: .07, lp: 500, at: .03 }); },
  // Lv.120 회전 베기: 칼바람이 휘익 두 바퀴 + 쇳소리
  jSpin: r => { noise({ ft: 'bandpass', f: 600 * r, f2: 3500, q: 1.5, t: .18, v: .3 }); noise({ ft: 'bandpass', f: 3500, f2: 600, q: 1.5, t: .18, v: .26, at: .17 }); tone({ type: 'triangle', f: 1900 * r, f2: 1500, t: .35, v: .06, at: .05 }); tone({ type: 'triangle', f: 180 * r, f2: 80, t: .12, v: .25, at: .3 }); },
  // Lv.120 강화 연속 사격: 화살 한 발 (팽! 슉)
  jVolley: r => { tone({ type: 'triangle', f: 260 * r, f2: 140, t: .06, v: .14 }); noise({ ft: 'highpass', f: 3500 * r, f2: 7000, t: .16, v: .16, at: .01 }); tone({ type: 'sine', f: 1700 * r, f2: 900, t: .12, v: .05, at: .02 }); },
  // Lv.120 폭발하는 불덩이: 날아감(후웅) / 터짐(콰광 + 타닥타닥)
  jFireCast: r => { noise({ ft: 'lowpass', f: 500 * r, f2: 2400, t: .3, v: .22, a: .08 }); tone({ type: 'sawtooth', f: 120 * r, f2: 260, t: .25, v: .05, lp: 1200 }); },
  jFireBoom: r => { noise({ ft: 'lowpass', f: 1400 * r, f2: 100, t: .8, v: .55 }); tone({ f: 85 * r, f2: 32, t: .6, v: .36 }); for (let i = 0; i < 7; i++) noise({ ft: 'highpass', f: 2500 + Math.random() * 3000, t: .03, v: .14, at: .12 + Math.random() * .5 }); },
  // 2026-12-19 역전! 가위바위보: 심장 박동(두근) · 기 모으기(우우웅) · 역전 팡! · 실패(쿵… 내려앉음) · 가위바위보 손 내밀기
  rpsBeat: r => { tone({ f: 62 * r, f2: 40, t: .16, v: .42 }); tone({ f: 58 * r, f2: 36, t: .2, v: .32, at: .17 }); },
  rpsCharge: r => { tone({ type: 'sawtooth', f: 90 * r, f2: 420, t: 1.9, v: .05, a: 1.6, lp: 1600 }); noise({ ft: 'bandpass', f: 300, f2: 2600, q: 2, t: 1.9, v: .08, a: 1.7 }); },
  rpsBang: r => { noise({ ft: 'lowpass', f: 2600 * r, f2: 120, t: .5, v: .6 }); tone({ type: 'square', f: 180 * r, f2: 50, t: .3, v: .22, lp: 1400 }); tone({ f: 70 * r, f2: 30, t: .45, v: .4 }); noise({ ft: 'highpass', f: 5000, t: .06, v: .3 }); arp([76, 83], .05, { type: 'triangle', v: .14, t: .25, at: .04 }); },
  rpsFail: r => { tone({ f: 110 * r, f2: 38, t: .7, v: .42 }); noise({ ft: 'lowpass', f: 500, f2: 80, t: .5, v: .3 }); tone({ type: 'triangle', f: 330 * r, f2: 150, t: .6, v: .1, at: .08 }); },
  // 2026-12-19 사용자: 역전 시도 = 긴장감 (2초 동안 차오르는 소리) · 역전 성공 = 개쩌는 한 방 · 실패 = 아쉬운 소리
  rpsTense: r => {
    tone({ type: 'sawtooth', f: 55 * r, f2: 130 * r, t: 2, v: .08, a: 1.7, lp: 900 });               // 낮게 깔리며 올라가는 소리
    tone({ type: 'sawtooth', f: 56 * r, f2: 132 * r, t: 2, v: .06, a: 1.7, lp: 700, det: 14 });
    tone({ type: 'sine', f: 380 * r, f2: 2200 * r, t: 2, v: .05, a: 1.9 });                           // 높이 끌려 올라가는 소리
    tone({ type: 'triangle', f: 760 * r, f2: 3300 * r, t: 1.95, v: .025, a: 1.9 });
    noise({ ft: 'highpass', f: 400, f2: 5200, q: .7, t: 2, v: .12, a: 1.9 });                         // 바람 소리 (점점 세게)
    for (let i = 0; i < 12; i++) { const at = 2 * (1 - Math.pow(1 - i / 12, 1.7)); tone({ type: 'square', f: 1100 * r, t: .025, v: .03 + i * .004, lp: 3000, at }); }   // 째깍째깍 (점점 빠르게)
    noise({ ft: 'bandpass', f: 1800, f2: 6000, q: 1.2, t: .32, v: .2, a: .3, at: 1.62 });             // 마지막 숨 들이마시기
  },
  rpsEpic: r => {
    tone({ f: 130 * r, f2: 28, t: 1.1, v: .397 });                                                      // 쿵 (낮게 떨어짐)
    tone({ type: 'square', f: 90 * r, f2: 40, t: .35, v: .128, lp: 900 });
    noise({ ft: 'lowpass', f: 7000, f2: 150, t: 1.3, v: .352 });                                        // 와장창
    noise({ ft: 'highpass', f: 6000, t: .09, v: .256 });                                                  // 팡!
    [60, 64, 67, 72].forEach(n => tone({ type: 'sawtooth', f: N(n) * r, t: .5, v: .045, lp: 2600, at: .02 }));   // 한 방 화음
    arp([72, 76, 79, 84], .07, { type: 'sawtooth', v: .045, t: .32, lp: 3200, at: .16 });              // 빠라밤!
    [72, 76, 79, 84].forEach(n => tone({ type: 'sawtooth', f: N(n) * r, t: 1.1, v: .029, lp: 3000, a: .02, at: .46 }));
    [88, 91, 96].forEach((n, i) => bell(N(n), .9, .038, .5 + i * .06));                                 // 반짝
    noise({ ft: 'bandpass', f: 800, f2: 7000, q: .8, t: .5, v: .09, a: .05, at: .05 });               // 휘익 위로
  },
  rpsEpic2: r => { choir([60, 67, 72, 76, 79], 1.4, .049, .12); tone({ f: 65 * r, f2: 30, t: 1.4, v: .245, at: .05 }); },   // 3번째 역전부터 더 웅장하게
  rpsSad: r => {
    tone({ f: 95 * r, f2: 40, t: .5, v: .72 }); noise({ ft: 'lowpass', f: 600, f2: 90, t: .4, v: .448 });   // 툭
    [[62, .3], [61, .3], [60, .3]].forEach(([n, d], i) => { const at = .3 + i * .34; tone({ type: 'sawtooth', f: N(n) * r * .5, f2: N(n) * r * .49, t: d, v: .16, a: .03, lp: 950, at }); tone({ type: 'triangle', f: N(n) * r, t: d, v: .08, a: .03, at }); });
    for (let k = 0; k < 6; k++) tone({ type: 'sawtooth', f: N(59) * r * .5 * (k % 2 ? 1.012 : .988), f2: N(57) * r * .5, t: .2, v: .144, a: .02, lp: 900, at: 1.32 + k * .13 });   // 와아앙~ (떨리며 내려감)
    tone({ type: 'triangle', f: N(59) * r, f2: N(55) * r, t: .95, v: .08, a: .05, at: 1.32 });
  },
  rpsClap: r => {   // 2026-12-19 사용자: 매 판 이긴 사람에게 박수 (짝짝짝 + 와~)
    for (let i = 0; i < 34; i++) { const at = Math.pow(Math.random(), .8) * 1.9, f = 900 + Math.random() * 1100; noise({ ft: 'bandpass', f: f * r, q: 1.4, t: .045 + Math.random() * .03, v: (.1 + Math.random() * .12) * (1 - at / 2.6), at }); noise({ ft: 'highpass', f: 2500, t: .02, v: .05, at }); }
    noise({ ft: 'bandpass', f: 520, f2: 900, q: 1.8, t: 1.7, v: .07, a: .25, at: .05 }); noise({ ft: 'bandpass', f: 1300, f2: 1700, q: 2.5, t: 1.4, v: .04, a: .3, at: .1 });   // 와~
  },
  rpsShoot: r => { noise({ ft: 'lowpass', f: 1400 * r, f2: 300, t: .18, v: .4 }); tone({ type: 'square', f: 240 * r, f2: 90, t: .12, v: .14, lp: 1600 }); },
  // 2026-12-26 사용자: 전설 물고기 · 작물이 나왔을 때 전용 소리 (예전엔 레벨업 소리)
  // 전설 물고기: 깊은 물에서 솟구침(쿠우우 → 촤아) → 하프가 물결처럼 올라감 → 반짝이는 큰 화음
  lgFish: () => {
    tone({ f: 55, f2: 150, t: .5, v: .3, a: .3 }); noise({ ft: 'lowpass', f: 250, f2: 3200, t: .5, v: .26, a: .4 });
    noise({ ft: 'lowpass', f: 4200, f2: 350, t: .9, v: .34, at: .45 }); noise({ ft: 'highpass', f: 5000, t: .5, v: .06, at: .47 }); tone({ f: 105, f2: 42, t: .6, v: .32, at: .45 });
    arp([62, 66, 69, 74, 78, 81, 86, 90], .062, { type: 'triangle', v: .13, t: .5, at: .6 });
    [50, 62, 69, 74, 78].forEach(n => tone({ type: 'triangle', f: N(n), t: 1.9, v: .085, a: .02, at: 1.12 })); choir([74, 78, 81], 1.5, .035, 1.1);
    bell(N(86), 1.6, .08, 1.14); [93, 90, 98].forEach((n, i) => bell(N(n), 1, .035, 1.42 + i * .15));
  },
  // 전설 작물: 흙이 들썩들썩 → 쑤욱 뽑힘(뽁!) → 따뜻한 나무 실로폰 빠밤 → 황금빛 종
  lgCrop: () => {
    [0, .13, .25].forEach((at, i) => { noise({ ft: 'lowpass', f: 420 + i * 120, t: .11, v: .28 + i * .05, at }); tone({ f: 95 + i * 14, f2: 62, t: .1, v: .2, at }); });
    noise({ ft: 'bandpass', f: 1800, f2: 4200, q: .9, t: .3, v: .1, a: .1, at: .22 }); tone({ f: 190, f2: 980, t: .17, v: .24, at: .38 }); noise({ ft: 'lowpass', f: 1600, f2: 300, t: .22, v: .26, at: .53 });
    [[67, .62], [71, .74], [74, .86], [79, 1.02], [76, 1.18], [79, 1.3]].forEach(([n, at]) => { tone({ type: 'sine', f: N(n), t: .42, v: .19, at }); tone({ type: 'triangle', f: N(n + 12), t: .16, v: .07, at }); tone({ f: N(n) * 3.9, t: .05, v: .05, at }); });
    [43, 55, 67, 71, 74, 83].forEach(n => tone({ type: 'triangle', f: N(n), t: 1.7, v: .08, a: .02, at: 1.5 })); choir([67, 71, 74], 1.3, .03, 1.48);
    bell(N(91), 1.4, .07, 1.52); arp([83, 86, 91, 95], .08, { type: 'sine', v: .055, t: .6, at: 1.62 });
  },
  win: () => { arp([67, 72, 76, 79, 84], .09, { v: .2, t: .3 }); arp([72, 76, 79], 0, { type: 'sine', v: .1, at: .5, t: .9 }); },
};
const LIMIT = { chat: 2, hit: 4, coin: 3, moHit: 4, moKill: 4 };
// 2026-12-08 사용자: 미니 게임(치복 서바이버즈) 중에는 뒤에서 도는 마을 소리(채집 구역 낚시 등)를 끔. 미니 게임 소리는 force로
export const SFXG = { mute: false };
// 효과음 내기. 같은 소리는 동시에 3개까지, 모두 합쳐 14개까지
export function sfx(k, arg, force) {
  if ((SFXG.mute || SFXG.sv) && !force) return;   // 2026-12-15 사용자: 화면 보호기 중엔 효과음 끔 (배경 음악은 그대로)
  if (SND.mute || SND.sfx <= 0 || !FX[k] || !A || A.state !== 'running') return;
  const n = live.get(k) || 0; if (n >= (LIMIT[k] || 3) || total >= 14) return;
  live.set(k, n + 1); total++;
  setTimeout(() => { live.set(k, Math.max(0, (live.get(k) || 1) - 1)); total = Math.max(0, total - 1); }, 140);
  try { FX[k](0.92 + Math.random() * .16, arg); } catch {}
}

// ───── 배경 음악: 8마디짜리 노래를 코드로 반복 (마을 / 사냥터 / 레이드) ─────
const SONGS = {
  town: { bpm: 92, root: 60, prog: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], scale: [0, 2, 4, 7, 9, 12, 14, 16], lead: 'triangle', rest: .35, bass: 'sine', pad: .045, seed: 7 },
  hunt: { bpm: 118, root: 57, prog: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]], scale: [0, 2, 3, 5, 7, 10, 12, 15], lead: 'square', rest: .3, bass: 'triangle', pad: .03, seed: 3, drum: 1 },
  // 2026-11-24 사용자: 용암 지대부터 마도서관까지 사냥터마다 따로 (코드 노래)
  'hunt-volcano': { bpm: 128, root: 50, prog: [[0, 3, 7], [1, 5, 8], [-2, 2, 5], [0, 3, 7]], scale: [0, 1, 3, 5, 7, 8, 12, 13], lead: 'sawtooth', rest: .28, bass: 'sawtooth', pad: .028, seed: 21, drum: 2 },   // 화산: 낮고 무거운 프리지안, 몰아치는 북
  'hunt-snow': { bpm: 92, root: 64, prog: [[0, 3, 7], [-4, 0, 3], [-7, -3, 0], [-2, 2, 5]], scale: [0, 2, 3, 7, 9, 12, 14, 15], lead: 'triangle', rest: .42, bass: 'sine', pad: .055, seed: 33, drum: 1 },   // 설원: 높고 차가운 종소리, 느릿하게
  'hunt-clock': { bpm: 120, root: 55, prog: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], scale: [0, 2, 4, 5, 7, 9, 11, 12], lead: 'square', rest: .12, bass: 'triangle', pad: .03, seed: 45, drum: 2 },   // 성채: 째깍째깍 촘촘한 박자, 밝은 장조
  'hunt-library': { bpm: 80, root: 52, prog: [[0, 3, 7], [-4, 0, 3], [-1, 2, 5], [0, 3, 7]], scale: [0, 2, 3, 5, 7, 8, 11, 12], lead: 'triangle', rest: .45, bass: 'sine', pad: .065, seed: 57, drum: 0 },   // 마도서관: 신비로운 화성 단음계, 북 없이 잔잔하게
  // 2026-12-24 사용자: 미로 = 미스테리하게, 단 무섭지 않게 (mys: 메아리치는 오르골 + 통통 튀는 저음 + 포근한 화음). 크리스마스엔 밝은 징글벨 + 썰매 방울
  maze: { mys: 1, bpm: 92, root: 62, prog: [[0, 3, 7], [5, 9, 12], [-2, 2, 5], [0, 3, 7]], scale: [0, 2, 3, 5, 7, 9, 10, 12], lead: 'triangle', rest: .42, seed: 73 },
  'maze-xmas': { mys: 1, xmas: 1, bpm: 108, root: 60, prog: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [7, 11, 14]], scale: [0, 2, 4, 5, 7, 9, 11, 12], lead: 'triangle', rest: .4, seed: 91 },
  raid: { bpm: 136, root: 50, prog: [[0, 3, 7], [1, 5, 8], [0, 3, 7], [-2, 2, 5]], scale: [0, 1, 3, 5, 7, 8, 12, 13], lead: 'sawtooth', rest: .25, bass: 'sawtooth', pad: .025, seed: 11, drum: 2 },
};
for (const X of [SKY, SEA]) if (X) SONGS['hunt-' + X.field.id] = X.song;
const M = { mode: null, want: null, timer: null, next: 0, step: 0 };
const rnd = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
function noteAt(song, bar, i) {   // 정해진 규칙으로 멜로디를 만듦 (같은 노래는 늘 같게)
  const r = rnd(song.seed * 1000 + (bar % 8) * 31 + i * 7 + 1); r();
  if (r() < song.rest && i % 2) return null;
  const ch = song.prog[Math.floor(bar / 2) % song.prog.length];
  return song.root + 12 + (i % 4 === 0 ? ch[Math.floor(r() * 3)] : song.scale[Math.floor(r() * song.scale.length)]);
}
// 미로 노래 한 박 (8분음표). box = 오르골 (메아리 두 번)
const MZ_JB = { 0: [4, null, 4, null, 4, null, null, null], 1: [4, null, 4, null, 4, null, null, null], 2: [4, null, 7, null, 0, null, null, 2], 3: [4, null, null, null, null, null, null, null], 4: [5, null, 5, null, 5, null, null, 5], 5: [5, null, 4, null, 4, null, 4, 4], 6: [4, null, 2, null, 2, null, 4, null], 7: [2, null, null, null, 7, null, null, null] };   // 징글벨 (1857)
const MZ_JC = [[0, 4, 7], [0, 4, 7], [0, 4, 7], [0, 4, 7], [5, 9, 12], [0, 4, 7], [2, 5, 9], [7, 11, 14]];
function mysBeat(s, at, bar, i, ch, e) {
  const box = (n, v, t = 1) => { for (const [d, k] of [[0, 1], [e * 1.5, .3], [e * 3, .1]]) { tone({ at: at + d, type: 'triangle', f: N(n), t, v: v * k * 1.7, a: .004, lp: 3600 }, bgmBus); tone({ at: at + d, type: 'sine', f: N(n + 12), t: t * .5, v: v * k * .6, a: .002 }, bgmBus); } };
  const jb = s.xmas && bar % 16 < 8 ? bar % 8 : -1; if (jb >= 0) ch = MZ_JC[jb];
  if (i === 0) for (const c of ch) tone({ at, type: 'sine', f: N(s.root + c), t: e * 9, v: .05, a: .35 }, bgmBus);   // 포근한 화음
  if (i % 4 === 0) tone({ at, type: 'sine', f: N(s.root - 12 + ch[i ? 2 : 0]), t: e * 1.8, v: .21, a: .006 }, bgmBus);   // 통통 저음
  if (i % 4 === 2) for (const c of ch) tone({ at, type: 'triangle', f: N(s.root + c), t: .16, v: .045, lp: 1800 }, bgmBus);   // 톡톡 튕기는 소리
  if (jb >= 0) { const n = MZ_JB[jb][i]; if (n != null) box(s.root + 12 + n, .1); }
  else { const n = noteAt(s, bar, i); if (n != null) box(n, i % 4 ? .06 : .085); }
  if (!s.xmas && bar % 8 === 7 && i === 4) [12, 15, 19, 24].forEach((n, k) => tone({ at: at + k * e * .5, type: 'triangle', f: N(s.root + n), t: .8, v: .045, lp: 3600 }, bgmBus));   // 또르르 올라가는 소리 (뭔가 찾은 느낌)
  if (i % 2 === 0) noise({ at, ft: 'bandpass', f: i % 4 ? 2200 : 2800, q: 5, t: .025, v: .025 }, bgmBus);
  if (s.xmas && i % 2 === 0) for (const d of [0, .045]) noise({ at: at + d, ft: 'highpass', f: 8200, t: .05, v: i % 4 ? .016 : .028 }, bgmBus);   // 썰매 방울
}
function schedule() {
  const s = SONGS[M.mode]; if (!s || !A) return;
  const eighth = 60 / s.bpm / 2;
  while (M.next < A.currentTime + .4) {
    const at = M.next - A.currentTime, bar = Math.floor(M.step / 8), i = M.step % 8, ch = s.prog[Math.floor(bar / 2) % s.prog.length];
    const o = { at: Math.max(0, at) };
    if (s.mys) { mysBeat(s, o.at, bar, i, ch, eighth); M.next += eighth; M.step++; continue; }
    // 멜로디
    const n = noteAt(s, bar, i); if (n != null) tone({ ...o, type: s.lead, f: N(n), t: eighth * 1.6, v: s.lead === 'triangle' ? .09 : .035, lp: 2600, a: .01 }, bgmBus);
    // 베이스 (1·3박)
    if (i % 4 === 0) tone({ ...o, type: s.bass, f: N(s.root - 12 + ch[0]), t: eighth * 3.5, v: s.bass === 'sine' ? .16 : .06, lp: 600, a: .01 }, bgmBus);
    // 화음 (마디 처음)
    if (i === 0) for (const c of ch) tone({ ...o, type: 'sine', f: N(s.root + c), t: eighth * 8, v: s.pad, a: .25 }, bgmBus);
    // 북
    if (s.drum) { if (i % 4 === 0) tone({ ...o, f: 110, f2: 45, t: .14, v: .2 }, bgmBus); if (i % 4 === 2 && s.drum > 1) noise({ ...o, f: 1800, t: .08, v: .07 }, bgmBus); if (i % 2) noise({ ...o, ft: 'highpass', f: 7000, t: .03, v: .025 }, bgmBus); }
    M.next += eighth; M.step++;
  }
}
// 파일로 된 배경 음악 (2026-11-20 사용자 곡). 없는 모드는 위의 코드 노래
const FILES = { town: { src: 'assets/audio/town.mp3', v: .75 },
  // 2026-11-20 사냥터 4곳 · 레이드 2종 (원본: 텍스쳐 템플릿/내 디자인/배경음/)
  'hunt-plain': { src: 'assets/audio/hunt-plain.mp3', v: .75 }, 'hunt-mine': { src: 'assets/audio/hunt-mine.mp3', v: .75 }, 'hunt-swamp': { src: 'assets/audio/hunt-swamp.mp3', v: .75 }, 'hunt-forest': { src: 'assets/audio/hunt-forest.mp3', v: .75 },
  'hunt-canyon': { src: 'assets/audio/hunt-canyon.mp3', v: .75 }, 'hunt-factory': { src: 'assets/audio/hunt-factory.mp3', v: .75 },
  'raid-rdragon': { src: 'assets/audio/raid-rdragon.mp3', v: .75 }, 'raid-ogre': { src: 'assets/audio/raid-ogre.mp3', v: .75 },
  // 2026-12-04 사냥터 2곳 · 레이드 2종 (원본: 텍스쳐 템플릿/브금/)
  'hunt-clock': { src: 'assets/audio/hunt-clock.mp3', v: .75 }, 'hunt-library': { src: 'assets/audio/hunt-library.mp3', v: .75 },
  'raid-lich': { src: 'assets/audio/raid-lich.mp3', v: .75 }, 'raid-mirror': { src: 'assets/audio/raid-mirror.mp3', v: .75 },
  // 2026-12-28 사용자 곡 (치복타운2): 빙고 레이스 · 넘버 러시 · 역전! 가위바위보 · 점프 레이스
  mini: { src: 'assets/audio/mini.mp3', v: .75 } };
const FA = {};
function fileOf(mode) {
  const f = FILES[mode]; if (!f || !A) return null;
  let o = FA[mode];
  if (!o) {
    const el = new Audio(f.src); el.loop = false; el.preload = 'auto';
    // 2026-12-01 사용자: 한 번만 나오고 반복 안 됨 → 서버가 Range(중간부터 읽기)를 안 줘서 loop가 처음으로 못 감음. 끝나면 다시 불러 처음부터
    el.addEventListener('ended', () => { if (M.mode !== mode || SND.mix) return; el.load(); el.play().catch(() => {}); });   // load = 처음부터 (되감기가 안 되는 서버에서도 됨)
    const g = A.createGain(); g.gain.value = f.v;
    try { A.createMediaElementSource(el).connect(g); g.connect(bgmBus); } catch { return null; }
    o = FA[mode] = { el, g };
  }
  return o;
}
// 섞어 듣기용 버퍼 (mix)
const MIXB = new Map(), BADB = new Set(); let BS = null;
function bufStop() { if (BS) { try { BS.src.stop(); } catch {} try { BS.src.disconnect(); } catch {} BS = null; } }
async function bufLoad(mode) {
  if (MIXB.has(mode)) return MIXB.get(mode);
  const ab = await (await fetch(FILES[mode].src)).arrayBuffer();
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, oc = new OC(1, 1, 24000);
  const d = await new Promise((ok, no) => { const p = oc.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });   // 24kHz로 풀기
  const ch = d.numberOfChannels, b = A.createBuffer(1, d.length, d.sampleRate), o = b.getChannelData(0);
  for (let c = 0; c < ch; c++) { const s = d.getChannelData(c); for (let i = 0; i < s.length; i++) o[i] += s[i] / ch; }   // 한 채널로 합침 (메모리 절반)
  for (const k of [...MIXB.keys()]) if (k !== 'town') MIXB.delete(k);   // 지금 곡 + 마을 곡만 기억
  MIXB.set(mode, b); return b;
}
function bufPlay(mode) {
  M.load = mode;
  bufLoad(mode).then(b => {
    if (M.load === mode) M.load = null;
    if (M.mode !== mode || !SND.mix || BS || !A || A.state !== 'running') return;
    const src = A.createBufferSource(), g = A.createGain(); src.buffer = b; src.loop = true; g.gain.value = FILES[mode].v;
    src.connect(g); g.connect(bgmBus); src.start(); BS = { mode, src };
  }).catch(() => { if (M.load === mode) M.load = null; BADB.add(mode); if (M.mode === mode) { M.mode = undefined; musicKick(); } });   // 못 풀면 코드 노래로
}
function musicKick() {
  if (!A || A.state !== 'running') return;
  const want = SND.mute || SND.bgm <= 0 ? null : M.want;
  const mix = SND.mix, fileOn = want && FILES[want] && !(mix && BADB.has(want));
  if (want === M.mode && (M.timer || !want || (fileOn && (mix ? (BS?.mode === want || M.load === want) : FA[want] && !FA[want].el.paused)))) return;
  clearInterval(M.timer); M.timer = null; M.mode = want;
  for (const k in FA) if (k !== want || mix) FA[k].el.pause();
  if (BS && (BS.mode !== want || !mix)) bufStop();
  if (!want) return;
  if (fileOn && mix) { if (!BS) bufPlay(want); return; }
  if (fileOn) { const o = fileOf(want); if (o) { o.el.play().catch(() => {}); return; } }
  M.step = 0; M.next = A.currentTime + .15; M.timer = setInterval(schedule, 120); schedule();
}
// 2026-12-11 사용자: 레이드 들어갈 때 렉 → 모집 중에 그 곡을 미리 받아 둠 (재생은 안 함)
export function bgmWarm(mode) { try { if (!FILES[mode] || !A || SND.mute || SND.bgm <= 0) return; if (SND.mix) { if (!BADB.has(mode)) bufLoad(mode).catch(() => BADB.add(mode)); } else fileOf(mode); } catch {} }
// 배경 음악 바꾸기 (null = 끔)
export function bgm(mode) { if (mode && !FILES[mode] && !SONGS[mode] && mode.includes('-')) mode = mode.split('-')[0]; M.want = mode; musicKick(); }   // 'hunt-plain'처럼 파일이 없으면 코드 노래 'hunt'
// 지금 소리 상태 (확인용): 'running'이면 소리가 남
export const sndState = () => ({ ctx: A?.state || 'none', music: M.mode, playing: total, mix: SND.mix, buf: BS?.mode || null, file: Object.keys(FA).filter(k => !FA[k].el.paused) });
