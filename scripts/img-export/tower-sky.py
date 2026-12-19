# 2026-12-20 무한의 탑 배경 하늘 (코드 그림): 위 = 깊은 밤하늘 · 은하수 · 별 → 가운데 보랏빛 성운 · 구름 → 아래 = 노을 · 먼 산
# 실행: PYTHONUTF8=1 python scripts/img-export/tower-sky.py → assets/img/town/tw-sky.webp
import numpy as np, random
from PIL import Image, ImageFilter, ImageDraw
W, H = 640, 3200
rng = random.Random(7); nrng = np.random.default_rng(7)
y = np.linspace(0, 1, H)[:, None]
stops = [(0, (6, 9, 34)), (.25, (16, 22, 74)), (.48, (40, 36, 110)), (.66, (86, 58, 140)), (.8, (168, 92, 140)), (.9, (238, 150, 112)), (1, (255, 214, 150))]
img = np.zeros((H, W, 3))
for c in range(3):
    xs = [s[0] for s in stops]; vs = [s[1][c] for s in stops]
    img[..., c] = np.interp(y[:, 0], xs, vs)[:, None]
base = Image.fromarray(img.astype('uint8'))
# 성운 (흐린 덩어리)
neb = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(neb)
for _ in range(70):
    cx, cy = rng.uniform(-50, W + 50), rng.uniform(.05, .75) * H; r = rng.uniform(60, 220)
    col = rng.choice([(150, 110, 255), (255, 120, 200), (110, 190, 255), (200, 140, 255)])
    d.ellipse([cx - r * 1.6, cy - r * .7, cx + r * 1.6, cy + r * .7], fill=col + (rng.randint(14, 34),))
neb = neb.filter(ImageFilter.GaussianBlur(60))
# 은하수 띠 (비스듬히)
mw = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(mw)
for i in range(240):
    t = i / 240; cx = W * (.15 + .7 * t) + rng.uniform(-40, 40); cy = H * (.03 + .32 * t) + rng.uniform(-30, 30); r = rng.uniform(30, 70)
    d.ellipse([cx - r, cy - r * .6, cx + r, cy + r * .6], fill=(220, 210, 255, rng.randint(6, 14)))
mw = mw.filter(ImageFilter.GaussianBlur(28))
out = Image.alpha_composite(Image.alpha_composite(base.convert('RGBA'), neb), mw)
# 별 (위로 갈수록 많이)
st = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(st); glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
for _ in range(2600):
    yy = (rng.random() ** 1.6) * H * .82; xx = rng.uniform(0, W); s = rng.choice([.6, .8, 1, 1, 1.3, 1.6, 2.2]) ; a = rng.randint(120, 255)
    col = rng.choice([(255, 255, 255), (220, 230, 255), (255, 240, 210), (200, 215, 255)])
    d.ellipse([xx - s, yy - s, xx + s, yy + s], fill=col + (a,))
    if s >= 1.6: g.ellipse([xx - s * 4, yy - s * 4, xx + s * 4, yy + s * 4], fill=col + (60,))
out = Image.alpha_composite(out, glow.filter(ImageFilter.GaussianBlur(4))); out = Image.alpha_composite(out, st)
# 구름 (가운데 ~ 아래, 부드럽게)
cl = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(cl)
for _ in range(60):
    cy = rng.uniform(.45, .97) * H; cx = rng.uniform(-80, W + 80); k = (cy / H - .45) / .52
    col = (int(170 + 85 * k), int(150 + 60 * k), int(220 - 40 * k)); n = rng.randint(4, 8)
    for j in range(n):
        r = rng.uniform(30, 70); ox = rng.uniform(-110, 110); oy = rng.uniform(-14, 14)
        d.ellipse([cx + ox - r * 1.5, cy + oy - r * .55, cx + ox + r * 1.5, cy + oy + r * .55], fill=col + (rng.randint(28, 60),))
cl = cl.filter(ImageFilter.GaussianBlur(14)); out = Image.alpha_composite(out, cl)
# 먼 산 (맨 아래 두 겹)
for layer, (col, base_y, amp) in enumerate([((120, 70, 120), .955, 70), ((70, 45, 90), .975, 55)]):
    m = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(m); pts = [(0, H)]
    x = 0; yy = base_y * H
    while x <= W:
        yy = base_y * H - abs(np.sin(x / (90 + layer * 40) + layer)) * amp - rng.uniform(0, 18); pts.append((x, yy)); x += 24
    pts += [(W, H)]; d.polygon(pts, fill=col + (255,)); m = m.filter(ImageFilter.GaussianBlur(1.2)); out = Image.alpha_composite(out, m)
out.convert('RGB').save('assets/img/town/tw-sky.webp', quality=84)
print('ok', out.size)
