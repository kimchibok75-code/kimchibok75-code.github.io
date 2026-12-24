# 2026-12-24 스킨샵 눈 9종 (한 판 3×3): 내 디자인2/스킨 눈 9종.webp → assets/img/town/e5a~e5i-eyes.webp
# 원본은 두 눈 사이와 눈썹 사이가 넓어서, 왼눈 · 오른눈 · 눈썹을 따로 떼어 다른 눈 스킨과 같은 간격(게임 단위)으로 다시 놓음. 찍히는 값을 game.html TSK에
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/eye-shop2.py
import os, sys
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label
K = 12; EW, GAP, BOT, BG = 13.2, 3.1, -23.2, .9   # 눈 하나 너비 · 눈 사이 · 눈 아래 끝 · 눈썹과 눈 사이
src = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인2', '스킨 눈 9종.webp')).convert('RGBA'))
XS = [(20, 210, 400), (425, 625, 835), (842, 1040, 1250)]; YS = [(170, 390), (535, 715), (865, 1045)]
def grow(m, n):
    for _ in range(n): m = m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    return m
def piece(p, m):   # 고른 덩어리만 남기고 게임 단위로 줄일 그림(미리 곱한 색)과 자리
    q = p.astype(np.float32); al = q[:, :, 3] * m; al = np.clip((al - 40) / 200, 0, 1); q[:, :, 3] = al * 255; q[:, :, :3] *= al[:, :, None]
    ys, xs = np.where(al > .3); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4
    return q[max(0, y0):y1, max(0, x0):x1]
def rs(q, w, h):
    w, h = max(1, round(w)), max(1, round(h)); return np.dstack([np.asarray(Image.fromarray(q[:, :, i]).resize((w, h), Image.LANCZOS)) for i in range(4)]).clip(0, 255)
def put(cv, q, x, y):
    x, y = round(x), round(y); h, w = q.shape[:2]; c = cv[y:y + h, x:x + w]; cv[y:y + h, x:x + w] = q + c * (1 - q[:, :, 3:] / 255)
for n in range(9):
    (xa, xm, xb), (ya, yb) = XS[n % 3], YS[n // 3]; cv = np.zeros((40 * K, 48 * K, 4), np.float32); ox, oy = 24 * K, 50 * K   # 가운데 (24, 50)칸
    P = []
    for a, b in ((xa, xm), (xm, xb)):
        p = src[ya:yb, a:b]; lab, _ = _label(p[:, :, 3] > 90); sz = np.bincount(lab.ravel()); sz[0] = 0; eye = lab == sz.argmax(); top = np.where(eye)[0].min()
        brow = np.zeros_like(eye); rest = eye.copy(); cand = [i for i in np.where(sz > 25)[0] if i != sz.argmax()]
        ex = np.where(eye)[1]; br = min((i for i in cand if sz[i] > 400), key=lambda i: np.where(lab == i)[0].min())
        for i in cand:
            yy = np.where(lab == i)[0]
            if i == br or yy.mean() < np.where(lab == br)[0].max() + 2: brow |= lab == i
            else: rest |= lab == i
        P.append((piece(p, grow(brow, 2)), piece(p, grow(rest, 2)), np.where(brow)[1].mean() - ex.mean()))
    u = np.mean([e.shape[1] for _, e, _ in P]) / EW   # 게임 1칸당 원본 픽셀
    L = []; low = max(0, 9 - np.mean([e.shape[0] for _, e, _ in P]) / u) * .35   # 가늘게 뜬 눈은 조금 위로
    for s, (b, e, dx) in zip((-1, 1), P):
        k = K / u; E = rs(e, e.shape[1] * k, e.shape[0] * k); B = rs(b, b.shape[1] * k * .94, b.shape[0] * k * 1.35)   # 눈썹은 조금 짧고 도톰하게
        cx = ox + s * (GAP / 2 + EW / 2) * K; ey = oy + (BOT - low) * K - E.shape[0]; bx = cx + dx * k * .9 - B.shape[1] / 2
        # 눈썹은 눈에 닿기 직전까지 내린 뒤 BG만큼 띄움
        ex0 = cx - E.shape[1] / 2; d = 1e9
        for i in range(B.shape[1]):
            j = round(bx + i - ex0); by = np.where(B[:, i, 3] > 90)[0]
            if 0 <= j < E.shape[1] and len(by):
                t = np.where(E[:, j, 3] > 90)[0]
                if len(t): d = min(d, ey + t[0] - by[-1])
        put(cv, E, ex0, ey); L.append((B, bx, d - BG * K))
    my = np.mean([y + B.shape[0] for B, _, y in L])   # 좌우 눈썹 높이를 같게
    for B, bx, _ in L: put(cv, B, bx, my - B.shape[0])
    a = cv[:, :, 3:]; cv[:, :, :3] = np.where(a > 1, cv[:, :, :3] * 255 / np.maximum(a, 1), 0)
    c = cv[:, :, :3]; g = c.mean(2, keepdims=True); lit = np.clip((g - 45) / 45, 0, 1); c[:] = (g + (c - g) * (1 + .4 * lit)) * (1 + .13 * lit)   # 작은 크기에서도 색이 보이게 조금 진하게
    ys, xs = np.where(cv[:, :, 3] > 60); x0, x1, y0, y1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3; k = 'e5' + 'abcdefghi'[n]
    Image.fromarray(cv[y0:y1, x0:x1].clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join('assets', 'img', 'town', k + '-eyes.webp'), 'WEBP', quality=93, method=6)
    print(f"['{k}', {{ eyes: [{(x0 - ox) / K:.2f}, {(y0 - oy) / K:.2f}, {(x1 - x0) / K:.2f}, {(y1 - y0) / K:.2f}] }}]")
