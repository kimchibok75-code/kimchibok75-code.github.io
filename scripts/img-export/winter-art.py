# 2026-12-22 ❄️ 겨울 테마: 마을 그림(건물 · 나무 · 바위 · 벤치 · 랜턴 · 분수 · 포탈)에 눈을 얹은 그림을 만듦 → assets/img/town/winter/<이름>.webp (원본은 안 건드림, 크기 · 자리 그대로)
# PYTHONUTF8=1 python scripts/img-export/winter-art.py [이름…]   (이름 없으면 모두)
# 건물: ROOF = 지붕 위 점(그림 비율 x, y). 그 점과 비슷한 색으로 이어진 곳 = 지붕 → 위에서부터 눈을 덮고 처마 쪽은 원래 색이 조금 보임. 위를 보는 가장자리에는 얇은 눈 모자, 초록 덤불 · 잎은 눈 덮인 색
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = 'assets/img/town/'; O = D + 'winter/'; os.makedirs(O, exist_ok=True)
C = {}
def cell(k, w, h, *p):   # 확인용 모음 그림(330×300 칸)에서 잰 자리 → 비율
    s = min(320 / w, 276 / h); return [((x - 5) / (w * s), (y - 18) / (h * s)) for x, y in p]
ROOF = {
 'b-auction': cell('', 640, 603, (30, 162), (262, 162), (60, 80), (232, 72), (45, 100), (200, 92)),
 'b-beginner': cell('', 581, 558, (60, 35), (140, 32), (230, 40), (20, 70)),
 'b-cafe': cell('', 720, 529, (90, 45), (45, 100), (285, 95), (220, 45), (300, 60)),
 'b-dex': cell('', 720, 548, (30, 125), (305, 125), (60, 45), (260, 30)),
 'b-event': cell('', 720, 637, (90, 85), (225, 85), (120, 60), (195, 60), (145, 55), (40, 125), (285, 125)),
 'b-farmshed': cell('', 720, 555, (50, 60), (280, 60), (165, 50), (20, 125), (300, 125), (100, 100), (230, 100)),
 'b-fishshop': cell('', 720, 518, (50, 90), (220, 60), (130, 45), (310, 110), (110, 65), (200, 40)),
 'b-gacha': cell('', 720, 584, (40, 110), (285, 110), (50, 140), (280, 140)),
 'b-guild': cell('', 540, 405, (165, 50), (90, 100), (30, 170), (300, 170), (240, 100), (165, 30), (60, 130), (270, 130)),
 'b-hall': cell('', 720, 595, (50, 100), (285, 100), (165, 62), (20, 150), (310, 150), (165, 200)),
 'b-hrest': cell('', 720, 464, (130, 100), (195, 100), (110, 125), (220, 130)),
 'b-jeweler': cell('', 640, 627, (30, 135), (262, 135), (60, 145), (75, 70), (225, 135)),
 'b-jobc': cell('', 720, 356, (75, 60), (255, 60), (25, 60), (300, 60), (150, 38), (180, 38), (100, 60), (230, 60)),
 'b-kfr': cell('', 720, 523, (30, 125), (290, 125), (60, 95), (40, 70), (230, 90), (300, 60)),
 'b-lumber': cell('', 720, 474, (80, 118), (262, 128), (240, 105), (222, 95), (290, 145)),
 'b-petshop': cell('', 720, 587, (40, 110), (290, 125), (165, 30), (75, 100), (245, 110), (165, 105)),
 'b-quarry': cell('', 720, 482, (45, 105), (70, 180), (90, 95), (40, 180)),
 'b-restaurant': cell('', 720, 561, (50, 85), (260, 90), (130, 45), (195, 45), (40, 130), (290, 130)),
 'b-sauna': cell('', 720, 521, (40, 110), (245, 90), (125, 60), (200, 50), (290, 120), (90, 110)),
 'b-skin': cell('', 720, 515, (60, 70), (270, 80), (140, 50), (190, 60), (100, 50), (310, 130), (30, 130)),
 'b-smith': cell('', 720, 491, (70, 80), (215, 50), (40, 115), (160, 35), (280, 140), (310, 160), (60, 55), (200, 120)),
 'b-suggest': cell('', 581, 559, (60, 35), (140, 32), (230, 40), (20, 70)),
 'b-tips': cell('', 720, 696, (60, 35), (140, 32), (230, 40), (20, 70)),
 'b-workshop': cell('', 640, 617, (70, 100), (230, 110), (60, 75), (225, 140), (110, 90)),
 'lantern': [(.5, .12), (.25, .18), (.75, .18), (.4, .1), (.6, .1), (.12, .19), (.88, .19)],
}
CAP = ['b-cafeboard', 'b-croprank', 'b-crystal', 'b-dungeon', 'b-farmrank', 'b-fishrank', 'b-huntrank', 'b-minerank', 'b-minigame', 'b-tower', 'b-woodrank', 'b-aquarium',
       'sign', 'sign-rockvalley', 'sign-seamouth', 'sign-smallforest', 'bench', 'portal', 'dportal', 'node-stump']
ROCK = ['gather-rock-normal'] + [f'gather-rock-normal-{i}' for i in range(1, 6)] + ['gather-rock-metal', 'gather-rock-crystal', 'gather-rock-legend', 'node-rubble']
TREE = ['gather-tree-normal'] + [f'gather-tree-normal-{i}' for i in range(1, 6)] + ['gather-tree-fine', 'gather-tree-magic', 'gather-tree-legend']
HOUSE = [f'house-{i}' for i in range(1, 9)]
# 지붕 · 덤불을 찾을 칸 (그림 비율 x0, y0, x1, y1): 비슷한 색이 벽 · 기둥 · 깃발까지 번지지 않게
RBOX = {'b-suggest': (0, 0, 1, .27), 'b-beginner': (0, 0, 1, .27), 'b-tips': (0, 0, 1, .27), 'b-cafe': (0, 0, 1, .52), 'b-lumber': (0, .2, 1, .72), 'b-hrest': (.3, .1, .72, .7), 'b-hall': (0, .14, 1, .8), 'lantern': (0, 0, 1, .215), 'b-petshop': (0, .05, 1, .62), 'b-kfr': (0, 0, 1, .55), 'b-jeweler': (0, .15, 1, .62)}
NOLEAF = {'b-cafeboard': (.12, .15, .88, .83), 'b-farmshed': (.38, .3, .62, .55), 'b-tips': (0, 0, 1, 1), 'b-jobc': (.3, .35, .7, .9), 'sign-smallforest': (.15, .25, .85, .66), 'sign-rockvalley': (.15, .25, .85, .66), 'sign-seamouth': (.15, .25, .85, .66), 'b-croprank': (0, 0, 1, 1), 'b-cafe': (.12, .5, .88, .8)}
def boxm(H, W, b):
    y, x = np.mgrid[0:H, 0:W]; return (x >= b[0] * W) & (x <= b[2] * W) & (y >= b[1] * H) & (y <= b[3] * H)
def tree_fountain():   # 겨울엔 분수 대신 트리 (사용자 그림). 돌 받침 너비 = 분수 너비가 되게 게임에서 맞춤
    a = np.asarray(Image.open('텍스쳐 템플릿/내 디자인2/겨울 분수 트리.webp').convert('RGBA')).copy(); L, n = nd.label(a[..., 3] > 30); sz = nd.sum(a[..., 3] > 30, L, range(1, n + 1)); big = nd.binary_dilation(L == 1 + int(np.argmax(sz)), iterations=2); a[~big] = 0
    ys, xs = np.where(a[..., 3] > 30); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; im = Image.fromarray(a[y0:y1, x0:x1]); w, h = im.size
    im.resize((640, round(640 * h / w)), Image.LANCZOS).save(O + 'fountain.webp', quality=90, method=6); print('트리 칸', x0, y0, x1, y1)
WHITE = np.array([250, 253, 255.]); BLUE = np.array([196, 214, 236.])
def wave(n, sc, seed, amp):   # 부드러운 물결 (눈 끝자락)
    r = np.random.RandomState(seed); x = np.arange(n) / sc; y = np.zeros(n)
    for f, a in ((1, .6), (2.3, .3), (4.1, .15)): y += a * np.sin(x * f + r.rand() * 9)
    return y * amp
def hsv(rgb):
    m, M = rgb.min(-1), rgb.max(-1); d = np.maximum(M - m, 1e-6); r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(M == r, ((g - b) / d) % 6, np.where(M == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, (M - m) / np.maximum(M, 1), M / 255
def paint(rgb, cov, k):   # cov 0~1 눈 덮임. 아래 끝은 푸른 그늘, 그 밑에 옅은 그림자
    hard = cov > .5; dist = nd.distance_transform_edt(hard); lum = rgb.mean(-1); base = nd.gaussian_filter(lum, k * 3)
    tex = np.clip((lum - base) * .28, -16, 8)
    dn = np.zeros_like(cov); s = max(2, int(k * 1.7)); sh = np.roll(cov, -s, 0); sh[-s:] = 0; dn = np.clip(cov - sh, 0, 1); dn = nd.gaussian_filter(dn, k * .45)   # 아래쪽 가장자리
    col = WHITE * (1 - dn[..., None] * .85) + BLUE * dn[..., None] * .85 + tex[..., None]
    s2 = max(1, int(k * 1.1)); drop = np.roll(cov, s2, 0); drop[:s2] = 0; drop = nd.gaussian_filter(drop, k * .5) * (1 - cov)
    out = rgb * (1 - drop[..., None] * .22)
    return out * (1 - cov[..., None]) + np.clip(col, 0, 255) * cov[..., None]
def runs_cover(mask, k, frac, seed):   # 세로로 이어진 칸마다 위에서 frac만큼 + 물결
    H, W = mask.shape; cov = np.zeros((H, W)); wv = wave(W, k * 5, seed, k * 2.2)
    for x in range(W):
        c = mask[:, x]; e = np.flatnonzero(np.diff(np.r_[0, c.astype(int), 0]))
        for a, b in zip(e[::2], e[1::2]):
            n = b - a; 
            if n < k * .8: cov[a:b, x] = 1; continue
            t = min(n, max(k * 1.5, n * frac + wv[x])); cov[a:a + int(t), x] = 1
    return cov
def caps(alpha, k, seed, th=2.4, minw=5):   # 위를 보는 바깥 가장자리 + 얇은 눈
    H, W = alpha.shape; cov = np.zeros((H, W)); wv = wave(W, k * 2.6, seed + 5, k * .8); sol = alpha > 130
    top = np.where(sol.any(0), sol.argmax(0), H); sm = nd.gaussian_filter1d(top.astype(float), k * 1.2, mode='nearest'); slope = np.abs(np.gradient(sm))
    f = np.clip(1.25 - slope * .55, 0, 1)
    for x in range(W):
        if top[x] >= H: continue
        t = (k * th + wv[x]) * f[x]
        if t > 1: cov[top[x]:top[x] + int(t), x] = 1
    return cov * sol
def leaves(rgb, alpha, k):   # 초록 덤불 · 잎: 밝은 곳 = 눈, 어두운 곳 = 서리 낀 초록
    h, s, v = hsv(rgb); g = (h > 62) & (h < 165) & (s > .28) & (alpha > 60)
    return nd.binary_opening(g, iterations=1), v
def roof_mask(rgb, alpha, seeds, tol=46):
    H, W, _ = rgb.shape; sm = np.stack([nd.median_filter(rgb[..., i], 5) for i in range(3)], -1); M = np.zeros((H, W), bool)
    for fx, fy in seeds:
        x, y = min(W - 1, int(fx * W)), min(H - 1, int(fy * H)); c = sm[y, x]
        if alpha[y, x] < 200: continue
        d = np.abs(sm - c); ch = (sm - sm.mean(-1, keepdims=True)) - (c - c.mean()); near = (np.sqrt((ch ** 2).sum(-1)) < 30) & (np.abs(sm.mean(-1) - c.mean()) < tol) & (alpha > 60)
        L, n = nd.label(near); 
        if L[y, x]: M |= L == L[y, x]
    M = nd.binary_closing(M, iterations=max(2, int(W / 140))) & (alpha > 60); L, n = nd.label(M)
    if n: sz = nd.sum(M, L, range(1, n + 1)); M = np.isin(L, [i + 1 for i, q in enumerate(sz) if q > W * H * .0016])
    return M
def run(n):
    im = Image.open(D + n + '.webp').convert('RGBA'); a = np.asarray(im).astype(float); rgb, al = a[..., :3].copy(), a[..., 3]; H, W = al.shape; seed = sum(map(ord, n)) % 9973
    k = max(1.4, (W if W > H * .6 else W * 1.6) / 110)   # 눈 두께 단위
    if n in TREE:
        h, s, v = hsv(rgb); lf = (al > 40) & (nd.gaussian_filter(h, 1) > (62 if 'legend' not in n and 'magic' not in n else -1)) & (s > .2) & (np.arange(H)[:, None] < H * .93)
        if 'legend' in n or 'magic' in n or 'fine' in n: cov = caps(al, W / 60, seed, 4.5); out = paint(rgb, nd.gaussian_filter(cov, .8), W / 60)
        else:
            vs = nd.gaussian_filter(v, 1.5); cov = (lf & (vs > .69)).astype(float); cov = nd.binary_opening(cov > 0, iterations=3).astype(float); cov = np.maximum(cov, caps(al, W / 70, seed, 3) * lf)
            if n.endswith('-5'):   # 전나무: 층마다 눈
                for lo, hi in ((.5, .69), (.36, .5)): m = nd.binary_opening(lf & (vs > lo) & (vs <= hi), iterations=4); cov = np.maximum(cov, runs_cover(m, W / 90, .42, seed) * m)
            c2 = nd.gaussian_filter(cov, 1)
            fr = np.where(lf[..., None], rgb * .74 + np.array([190, 215, 228]) * .26, rgb)   # 나머지 잎은 서리
            out = paint(fr, c2, W / 90)
    elif n in ROCK:
        v = nd.gaussian_filter(rgb.mean(-1), 1.5); th = np.percentile(v[al > 200], 74); cov = ((v > th) & (al > 60)).astype(float) if 'normal' in n or 'rubble' in n else np.zeros((H, W)); cov = nd.binary_opening(cov > 0, iterations=3).astype(float); cov = np.maximum(cov, caps(al, W / 60, seed, 3)); out = paint(rgb, nd.gaussian_filter(cov, 1), W / 90)
    elif n in HOUSE:
        cov = caps(al, k, seed, 1.6); g, v = leaves(rgb, al, k); cov = np.maximum(cov, runs_cover(g, k, .6, seed) * g); out = paint(rgb, nd.gaussian_filter(cov, .7), k)
    else:
        M = roof_mask(rgb, al, ROOF[n]) if n in ROOF else np.zeros((H, W), bool)
        if n in RBOX: M &= boxm(H, W, RBOX[n])
        cov = runs_cover(M, k, .72, seed); g, v = leaves(rgb, al, k); g &= ~M
        if n in NOLEAF: g &= ~boxm(H, W, NOLEAF[n])
        if n in ('b-farmrank', 'b-woodrank', 'b-cafeboard', 'b-beginner', 'b-aquarium', 'b-minigame'): g &= np.arange(H)[:, None] > H * (.62 if n != 'b-beginner' else 2)
        cov = np.maximum(cov, runs_cover(g, k, .62, seed) * (g > 0)); cov = np.maximum(cov, caps(al, k, seed, 2.2 if n in ROOF else 2.8)); out = paint(rgb, nd.gaussian_filter(cov, .9), k)
    r = np.dstack([np.clip(out, 0, 255), al]).astype(np.uint8); Image.fromarray(r, 'RGBA').save(O + n + '.webp', quality=88, method=6)
if __name__ == '__main__':
    if not sys.argv[1:] or 'fountain' in sys.argv: tree_fountain()
    for n in [a for a in sys.argv[1:] if a != 'fountain'] or [] if sys.argv[1:] else [*ROOF, *CAP, *ROCK, *TREE, *HOUSE]:
        if os.path.exists(D + n + '.webp'): run(n)
        else: print('없음', n)
