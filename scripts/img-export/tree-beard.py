# 🎄 트리 수염 (2026-12-24 사용자): 뇌절 수염(ac-b8)을 초록 트리로 + 눈 · 전깃줄 · 방울 · 별. 전구 불빛은 game.html treeLights가 실시간으로 그림 (자리 = 여기서 찍는 TREE_L)
#   PYTHONUTF8=1 python scripts/img-export/tree-beard.py
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
W, H = 768, 720; S = 2
im = Image.open('assets/img/town/ac-b8.webp').convert('RGBA').resize((W, H), Image.LANCZOS); a = np.array(im).astype(float); al = a[..., 3]; L = a[..., :3].mean(2)
# 밝기 → 초록 (그늘일수록 짙게, 위쪽은 조금 밝게)
k = np.clip((L - 205) / 48, 0, 1) ** 1.25; pal = np.array([[12, 62, 40], [24, 104, 60], [46, 146, 78], [92, 186, 98]], float); q = k * 3; i = np.clip(q.astype(int), 0, 2); f = (q - i)[..., None]
C = pal[i] * (1 - f) + pal[i + 1] * f; C *= (1.06 - .2 * np.linspace(0, 1, H))[:, None, None]
# 솔잎 결: 아래로 뻗는 짧은 선
rng = np.random.default_rng(7); nd = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(nd)
for _ in range(1500):
    x, y = rng.uniform(0, W), rng.uniform(0, H); an = math.pi / 2 + (x - W / 2) / W * -1.5 + rng.normal(0, .28); ln = rng.uniform(9, 20); c = (150, 220, 130, 85) if rng.random() < .5 else (6, 44, 30, 95); d.line([x, y, x + math.cos(an) * ln, y + math.sin(an) * ln], fill=c, width=3)
base = Image.fromarray(np.dstack([np.clip(C, 0, 255), al]).astype('uint8'), 'RGBA'); base.alpha_composite(nd)
# 눈: 층마다 끝 부분이 아니라 위로 솟은 잎 끝 · 옆으로 뻗은 잎에 소복이
sn = Image.new('L', (W, H), 0); ds = ImageDraw.Draw(sn)
A = al > 128
top = np.zeros((H, W)); 
for sft, v in ((9, 1.0), (15, .55)): top = np.maximum(top, (A & ~np.roll(A, sft, 0)) * v)
top[:, 250:520] *= (np.arange(H)[:, None] > 260)   # 콧수염 · 입 둘레는 빼고
sm = Image.fromarray((top * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.4)); snow = Image.new('RGBA', (W, H), (246, 251, 255, 255)); snow.putalpha(sm.point(lambda v: min(255, int(v * 1.7)))); base.alpha_composite(snow)
for _ in range(70):
    x, y = rng.uniform(40, W - 40), rng.uniform(230, H - 40); r = rng.uniform(2, 4.4); ImageDraw.Draw(base).ellipse([x - r, y - r, x + r, y + r], fill=(245, 250, 255, 215))
# 전깃줄 (아래로 처진 네 줄) + 전구 자리
rows = [(150, 618, 292, 40, 5), (95, 673, 402, 54, 6), (52, 716, 512, 62, 8), (92, 676, 606, 44, 7)]; pts = []; dr = ImageDraw.Draw(base)
for x0, x1, y, sag, n in rows:
    P = [(x0 + (x1 - x0) * t / 60, y + sag * (1 - (2 * t / 60 - 1) ** 2)) for t in range(61)]
    dr.line(P, fill=(8, 34, 26, 255), width=8, joint='curve'); dr.line([(x, y - 1) for x, y in P], fill=(38, 82, 52, 255), width=3, joint='curve')
    for j in range(n): t = (j + .5) / n; pts.append((x0 + (x1 - x0) * t, y + sag * (1 - (2 * t - 1) ** 2) + 9))
# 방울 장식
def ball(x, y, r, c):
    dr.ellipse([x - r - 4, y - r - 4, x + r + 4, y + r + 4], fill=(28, 16, 18, 255)); dr.ellipse([x - r, y - r, x + r, y + r], fill=c); dr.chord([x - r, y - r, x + r, y + r], 20, 160, fill=tuple(int(v * .78) for v in c[:3]) + (255,)); dr.ellipse([x - r * .55, y - r * .6, x - r * .05, y - r * .15], fill=(255, 255, 255, 225)); dr.rectangle([x - 5, y - r - 9, x + 5, y - r - 1], fill=(232, 180, 60, 255), outline=(28, 16, 18, 255), width=2)
for x, y, r, c in [(228, 418, 17, (222, 48, 56, 255)), (546, 420, 17, (240, 180, 50, 255)), (142, 520, 18, (240, 180, 50, 255)), (628, 522, 18, (222, 48, 56, 255)), (330, 530, 17, (74, 140, 226, 255)), (456, 636, 17, (222, 48, 56, 255)), (268, 648, 16, (240, 180, 50, 255))]: ball(x, y, r, c)
# 입 아래 황금 별
def star(cx, cy, R, r): return [(cx + math.cos(-math.pi / 2 + i * math.pi / 5) * (R if i % 2 == 0 else r), cy + math.sin(-math.pi / 2 + i * math.pi / 5) * (R if i % 2 == 0 else r)) for i in range(10)]
dr.polygon(star(384, 296, 50, 24), fill=(66, 34, 8, 255)); dr.polygon(star(384, 296, 40, 19), fill=(255, 205, 62, 255)); dr.polygon(star(381, 291, 22, 10), fill=(255, 238, 158, 255))
out = np.array(base); out[..., 3] = np.minimum(out[..., 3], al.astype('uint8')); Image.fromarray(out, 'RGBA').resize((512, 480), Image.LANCZOS).save('assets/img/town/ac-b9.webp', quality=92, method=6)
print('TREE_L', '[' + ', '.join(f'[{x / W:.3f}, {y / H:.3f}]' for x, y in pts) + ']', len(pts))
