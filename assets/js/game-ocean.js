// 2026-12-07 사용자가 준 바다 배경 (chibok-ocean.js, Canvas 2D 절차 생성)을 게임용으로 옮김
//   원본은 자기 캔버스 · requestAnimationFrame을 따로 돌렸는데, 게임은 이미 매 장면 그리므로 그리는 함수만 씀
//   makeOcean(w, h, opts) → draw(ctx, 초): 지금 ctx 좌표(월드)의 (0,0)~(w,h)에 바다를 그림 (가장자리는 이어 붙임)
const TAU = Math.PI * 2;
function random(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
export function makeOcean(w, h, options = {}) {
  const S = { seed: 4707, period: 12, speed: 1, contrast: 1, base: '#347EAA', light: '#75BCD1', dark: '#205E90', glint: '#97D0D9', ...options };
  const r = random(S.seed), patches = [];
  const layer = (cellX, cellY, kind, size) => {   // 고르게 흩은 격자 (줄 맞춘 느낌 · 빈 곳 없게)
    const nx = Math.max(1, Math.ceil(w / cellX)), ny = Math.max(1, Math.ceil(h / cellY));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (r() < (kind === 2 ? .24 : .10)) continue;
      patches.push({ kind, x: (i + .12 + r() * .76) * w / nx, y: (j + .08 + r() * .84) * h / ny,
        length: size * (.65 + r() * .9), thick: (kind === 2 ? 1.6 : kind === 0 ? 15 : 9) * (.65 + r() * .9),
        phase: r() * TAU, phase2: r() * TAU, slope: (r() - .5) * .15, bend: (r() - .5) * 1.4, opacity: .65 + r() * .35,
        drift: 3 + r() * 8, harmonic: r() < .32 ? 2 : 1 });
    }
  };
  layer(145, 85, 0, 130);   // 넓고 어두운 물결 면
  layer(125, 68, 1, 100);   // 부드럽고 밝은 너울
  layer(94, 66, 2, 39);     // 가끔 가는 파란 잔물결 (흰 거품 없음)
  function ribbon(ctx, x, y, len, thick, slope, bend, phase) {
    const a = len * .5, b = thick, sway = Math.sin(phase) * b * .28, k = bend * b;
    ctx.beginPath();
    ctx.moveTo(x - a, y - a * slope);
    ctx.bezierCurveTo(x - a * .72, y - a * .72 * slope - b * .68 + k, x - a * .28, y - a * .28 * slope - b * .85 + sway, x + a * .02, y + a * .02 * slope - b * .42);
    ctx.bezierCurveTo(x + a * .38, y + a * .38 * slope - b * .16 - k, x + a * .70, y + a * .70 * slope - b * .64, x + a, y + a * slope);
    ctx.bezierCurveTo(x + a * .71, y + a * .71 * slope + b * .16, x + a * .36, y + a * .36 * slope + b * .45 - k, x + a * .02, y + a * .02 * slope + b * .48);
    ctx.bezierCurveTo(x - a * .30, y - a * .30 * slope + b * .11 + sway, x - a * .73, y - a * .73 * slope + b * .33 + k, x - a, y - a * slope);
    ctx.closePath(); ctx.fill();
  }
  return {
    base: S.base,
    draw(ctx, seconds) {
      const t = TAU * (((seconds * S.speed) % S.period) / S.period), colors = [S.dark, S.light, S.glint], ga = ctx.globalAlpha;
      ctx.fillStyle = S.base; ctx.fillRect(0, 0, w, h);
      for (const p of patches) {
        const phase = p.phase + t * p.harmonic, secondary = p.phase2 + t, breathe = (1 + Math.sin(phase)) / 2;
        const len = p.length * (.83 + .24 * breathe), thick = p.thick * (.78 + .35 * (1 + Math.sin(secondary)) / 2);
        const x = p.x + Math.sin(secondary) * p.drift, y = p.y + Math.cos(phase) * (p.kind === 2 ? 2 : 5);
        const alpha = p.kind === 0 ? .045 + .085 * breathe : p.kind === 1 ? .055 + .13 * breathe : .015 + .19 * Math.pow(breathe, 2);
        ctx.fillStyle = colors[p.kind]; ctx.globalAlpha = Math.min(.7, alpha * p.opacity * S.contrast);
        const slope = p.slope + .035 * Math.sin(phase), bx = len / 2 + 2, by = thick * 3 + Math.abs(slope * len / 2) + 2;
        for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {   // 가장자리에서만 이어 붙임
          const xx = x + dx, yy = y + dy;
          if (xx + bx < 0 || xx - bx > w || yy + by < 0 || yy - by > h) continue;
          ribbon(ctx, xx, yy, len, thick, slope, p.bend, phase);
        }
      }
      ctx.globalAlpha = ga;
    },
  };
}
