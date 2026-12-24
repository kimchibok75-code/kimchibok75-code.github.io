# 🎄 트리 수염 장식 (2026-12-24 사용자): 뇌절 수염(ac-b8, 고른 수염 색 그대로) 위에 얹는 장식만 — 두툼한 금빛 반짝이 술 · 유리 방울 · 리본 · 별
#   깜빡이는 전구는 game.html treeLights가 실시간으로 그림 (자리 = 여기서 찍는 TREE_L [x, y, 기울기, 색])
#   PYTHONUTF8=1 python scripts/img-export/tree-beard.py
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
W, H, S = 768, 720, 2   # 두 배로 그려서 줄임
al = np.array(Image.open('assets/img/town/ac-b8.webp').convert('RGBA').resize((W * S, H * S), Image.LANCZOS))[..., 3]
rng = np.random.default_rng(11); new = lambda: Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); base = new(); INK = (44, 24, 16, 255)
def swag(p, q, sag, n=70): return [(p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n + sag * (1 - (2 * t / n - 1) ** 2)) for t in range(n + 1)]
def tinsel(P, r):   # 금빛 술: 짙은 테두리 → 어두운 금 → 결 (사방으로 뻗은 짧은 금속 조각) → 하이라이트
    global base
    lay = new(); d = ImageDraw.Draw(lay); Q = [(x * S, y * S) for x, y in P]; L = []
    for i in range(len(Q) - 1):
        (x0, y0), (x1, y1) = Q[i], Q[i + 1]; a = math.atan2(y1 - y0, x1 - x0); m = max(1, int(math.hypot(x1 - x0, y1 - y0) / 2.2))
        for j in range(m):
            for _ in range(3): t = rng.random(); L.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, a + rng.choice([-1, 1]) * rng.uniform(.75, 1.9), r * S * rng.uniform(.7, 1.12)))
    for x, y, a, l in L: d.line([x, y, x + math.cos(a) * (l + 4), y + math.sin(a) * (l + 4)], fill=INK, width=9)
    d.line(Q, fill=(150, 92, 18, 255), width=int(r * S * 1.25), joint='curve')
    pal = [(176, 112, 22), (214, 146, 34), (240, 182, 52), (255, 212, 92), (255, 236, 160)]
    for x, y, a, l in L:
        up = -math.sin(a); k = int(np.clip(2 + up * 1.6 + rng.normal(0, .9), 0, 4)); d.line([x, y, x + math.cos(a) * l, y + math.sin(a) * l], fill=pal[k] + (255,), width=4)
    for x, y, a, l in L[::9]: d.ellipse([x + math.cos(a) * l * .5 - 3, y - abs(math.sin(a)) * l * .5 - 3, x + math.cos(a) * l * .5 + 3, y - abs(math.sin(a)) * l * .5 + 3], fill=(255, 250, 222, 255))
    sh = Image.new('RGBA', lay.size, (0, 0, 0, 0)); sh.putalpha(lay.getchannel('A').point(lambda v: int(v * .42))); base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(7)), (0, 9)); base.alpha_composite(lay)
def ball(x, y, r, c):   # 유리 방울: 구 음영 + 아래 반사광 + 창문 하이라이트 + 금 꼭지
    x *= S; y *= S; r *= S; d = ImageDraw.Draw(base); sh = new(); ImageDraw.Draw(sh).ellipse([x - r, y - r + 12, x + r, y + r + 14], fill=(0, 0, 0, 110)); base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d.ellipse([x - r - 7, y - r - 7, x + r + 7, y + r + 7], fill=INK); d.rounded_rectangle([x - r * .34 - 5, y - r * 1.38 - 5, x + r * .34 + 5, y - r * .8], 6, fill=INK); d.rounded_rectangle([x - r * .34, y - r * 1.38, x + r * .34, y - r * .8], 5, fill=(236, 184, 66, 255)); d.rectangle([x - r * .3, y - r * 1.3, x - r * .08, y - r * .85], fill=(255, 236, 160, 255))
    n = int(r * 2) + 1; yy, xx = np.mgrid[0:n, 0:n]; u, v = (xx - r) / r, (yy - r) / r; q = u * u + v * v; z = np.sqrt(np.clip(1 - q, 0, 1)); lit = np.clip(-.45 * u - .6 * v + .66 * z, 0, 1); rim = np.clip(q - .62, 0, 1) * np.clip(.7 * v + .5 * u, 0, 1) * 1.5
    col = np.array(c, float) * (.34 + .86 * lit)[..., None] + 255 * (np.clip(lit - .86, 0, 1) * 2.2 + rim * .5)[..., None]; im = Image.fromarray(np.dstack([np.clip(col, 0, 255), (np.clip((1 - np.sqrt(q)) * r, 0, 1) * 255)]).astype('uint8'), 'RGBA'); base.alpha_composite(im, (int(x - r), int(y - r)))
    hl = new(); ImageDraw.Draw(hl).ellipse([x - r * .62, y - r * .66, x - r * .12, y - r * .26], fill=(255, 255, 255, 235)); base.alpha_composite(hl.rotate(28, center=(x - r * .37, y - r * .46)))
def star(cx, cy, R):
    d = ImageDraw.Draw(base); cx *= S; cy *= S; R *= S; pt = lambda k, q: [(cx + math.cos(-math.pi / 2 + i * math.pi / 5) * R * k * (1 if i % 2 == 0 else q), cy + math.sin(-math.pi / 2 + i * math.pi / 5) * R * k * (1 if i % 2 == 0 else q)) for i in range(10)]
    d.polygon(pt(1.24, .56), fill=INK); O = pt(1, .5)
    for i in range(10): d.polygon([(cx, cy), O[i], O[(i + 1) % 10]], fill=[(255, 232, 128, 255), (246, 186, 44, 255)][i % 2])   # 면마다 밝고 어둡게 = 입체 별
def leaf(cx, cy, a, l):
    cx *= S; cy *= S; l *= S; d = ImageDraw.Draw(base); P = []
    for s in (1, -1):
        R = [(t / 12 * l, s * l * .23 * math.sin(math.pi * t / 12) * (1 if t % 3 else 1.55)) for t in range(13)]; P += R if s == 1 else R[::-1]
    G = lambda k: [(cx + (x * math.cos(a) - y * math.sin(a) * k), cy + (x * math.sin(a) + y * math.cos(a) * k)) for x, y in P]
    d.polygon(G(1), fill=(38, 140, 74, 255)); d.line(G(1) + [G(1)[0]], fill=INK, width=7, joint='curve'); d.line([(cx, cy), (cx + math.cos(a) * l * .9, cy + math.sin(a) * l * .9)], fill=(122, 210, 128, 255), width=5)
# 술 세 줄: 줄마다 여러 번 늘어짐. 매듭 자리에 방울
rows = [([(150, 330), (268, 372), (500, 372), (618, 330)], [30, 46, 30]), ([(66, 452), (206, 486), (384, 498), (562, 486), (702, 452)], [34, 46, 46, 34]), ([(74, 584), (232, 610), (384, 616), (536, 610), (694, 584)], [32, 40, 40, 32])]
L = []; ci = 0
for K, G in rows:
    for a, b, g in zip(K, K[1:], G): tinsel(swag(a, b, g), 11)
for ri, (K, G) in enumerate(rows):
    for a, b, g in zip(K, K[1:], G):
        P = swag(a, b, g); n = 3 if math.hypot(b[0] - a[0], b[1] - a[1]) > 170 else 2
        for j in range(n):
            i = round((j + .5 + (0 if n > 1 else 0)) / n * 70); i = min(69, max(1, i)); t = math.atan2(P[i + 1][1] - P[i - 1][1], P[i + 1][0] - P[i - 1][0]); L.append((P[i][0], P[i][1] + 6, t, ci % 5)); ci += 1
R, B, Y, E, V = (214, 32, 48), (40, 112, 220), (240, 176, 40), (30, 158, 88), (164, 74, 208)
for x, y, r, c in [(206, 508, 25, R), (562, 508, 25, B), (232, 634, 24, E), (536, 634, 24, Y), (384, 524, 26, V), (384, 640, 24, R)]: ball(x, y, r, c)
leaf(352, 326, math.pi + .28, 66); leaf(416, 326, -.28, 66); star(384, 306, 46)
out = np.array(base); out[..., 3] = (out[..., 3].astype(int) * np.maximum(al, 0) // 255).astype('uint8'); Image.fromarray(out, 'RGBA').resize((W, H), Image.LANCZOS).save('assets/img/town/ac-b9.webp', quality=92, method=6)
print('TREE_L', '[' + ', '.join(f'[{x / W:.3f}, {y / H:.3f}, {t:.2f}, {c}]' for x, y, t, c in L) + ']', len(L))
