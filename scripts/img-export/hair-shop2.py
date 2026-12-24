# 2026-12-24 스킨샵 헤어 2차 12종 (p12~p23): 내 디자인2/헤어 파츠 2차 12종.webp
# 참고 그림(헤어 위치 참고 2차)은 모양 · 좌표가 파츠와 달라서, 파츠마다 [얼굴 가운데 x, 앞머리 끝 y → 게임 y, 게임 1칸당 픽셀]을 재서 맞춤 (게임 얼굴 x ±14, y -45~-19, 눈 y -29)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/hair-shop2.py → hair-p<번호>.webp + 찍히는 줄을 game.html HAIR_POS에
import os, sys, json
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label
K = 8; part = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인2', '헤어 파츠 2차 12종.webp')).convert('RGBA')).astype(np.float32)
CX = [(78, 325), (362, 660), (712, 955)]; CY = [(120, 325), (452, 682), (778, 1012), (1128, 1386)]
S = [(200, 236, -35, 4.4), (512, 239, -35.5, 4.4), (834, 238, -34.5, 4.4), (199, 565, -35.5, 4.4), (512, 577, -33.2, 4.15), (836, 588, -33.5, 4.4),
     (194.5, 906, -35, 4.1), (511, 900, -35, 4.15), (814, 915, -34.5, 4.3), (197, 1232, -32.8, 4.2, 1262, .66), (510.5, 1241, -35, 4.1), (831, 1213, -40, 4.4)]
# 방울 양갈래 (2026-12-24 사용자: 위치 아쉬움): 꼬리(방울 포함)만 떼서 .84배 · 안쪽 8 · 아래 12로 옮겨 머리 뒤에 붙임
def twin(part):
    y0, y1, x0, x1 = 452, 682, 362, 662; c = part[y0:y1, x0:x1].copy(); yy, xx = np.mgrid[y0:y1, x0:x1]; cap = (((xx - 512) / 78.5) ** 2 + ((yy - 571) / 88) ** 2 <= 1) | ((yy > 571) & (abs(xx - 512) < 78))
    im = lambda m: Image.fromarray(np.dstack([c[:, :, :3], np.where(m, c[:, :, 3], 0)]).clip(0, 255).astype(np.uint8), 'RGBA')
    o = Image.new('RGBA', (x1 - x0, y1 - y0)); k = .84
    for sd, ax in ((-1, 452), (1, 572)):
        t = im(~cap & ((xx - 512) * sd > 0)); t = t.resize((round(t.width * k), round(t.height * k)), Image.LANCZOS); lay = Image.new('RGBA', o.size)
        lay.paste(t, (round((ax - x0) * (1 - k) - 8 * sd), round((499 - y0) * (1 - k) + 12))); o.alpha_composite(lay)
    cm = np.asarray(Image.fromarray(((cap & (c[:, :, 3] > 90)) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1))).astype(np.float32) / 255   # 머리 둘레 7픽셀은 그늘 (꼬리와 머리가 하얗게 붙어 보이지 않게)
    q = np.asarray(o).astype(np.float32).copy(); q[:, :, :3] = q[:, :, :3] * (1 - cm[..., None]) + np.minimum(q[:, :, :3], 188) * cm[..., None]; o = Image.fromarray(q.clip(0, 255).astype(np.uint8), 'RGBA')
    o.alpha_composite(im(cap)); part[y0:y1, x0:x1] = np.asarray(o).astype(np.float32)
twin(part)
out = {}
for i, s in enumerate(S):
    n = 12 + i; (x0, x1), (y0, y1) = CX[i % 3], CY[i // 3]; cx, fy, gy, u = s[:4]
    p = part[y0:y1, x0:x1].copy(); a = p[:, :, 3]; lab, _ = _label(a > 90); sz = np.bincount(lab.ravel()); sz[0] = 0; near = (sz[lab] > sz.max() * .02) & (lab > 0)
    for _ in range(2): near = near | np.roll(near, 1, 0) | np.roll(near, -1, 0) | np.roll(near, 1, 1) | np.roll(near, -1, 1)
    a = np.where(near, a, 0); ys, xs = np.where(a > 90); bx = (max(0, xs.min() - 3), max(0, ys.min() - 3), xs.max() + 4, ys.max() + 4)
    g = p[:, :, :3].mean(2); g = np.where(g > 236, 255, g); g = np.where(a > 90, g, 255)
    A = Image.fromarray(a.astype(np.uint8)).crop(bx); G = Image.fromarray(g.astype(np.uint8)).crop(bx)
    if len(s) > 4:   # 아래쪽(cut 밑)만 세로로 줄임
        c = s[4] - y0 - bx[1]; h2 = round((A.height - c) * s[5])
        def sq(m, bg): o = Image.new('L', (m.width, c + h2), bg); o.paste(m.crop((0, 0, m.width, c)), (0, 0)); o.paste(m.crop((0, c, m.width, m.height)).resize((m.width, h2), Image.LANCZOS), (0, c)); return o
        A, G = sq(A, 0), sq(G, 255)
    big = (A.width * 4, A.height * 4); A4 = np.asarray(A.resize(big, Image.BICUBIC)).astype(np.float32); A4 = np.clip((A4 - 128) * 2.2 + 128, 0, 255).astype(np.uint8)
    w, h = A.width / u, A.height / u; to = (round(w * K), round(h * K)); A = np.asarray(Image.fromarray(A4).resize(to, Image.LANCZOS)).copy(); G = G.resize(big, Image.BICUBIC).resize(to, Image.LANCZOS)
    X0, Y0 = (bx[0] + x0 - cx) / u, (bx[1] + y0 - fy) / u + gy
    for r in range(A.shape[0]):   # 얼굴과 머리카락 사이 좁은 틈 메움 (hair-shop.py와 같음)
        y = Y0 + (r + .5) / K
        if i == 4 or not -45 < y < -19.4: continue   # 방울 양갈래는 꼬리가 옆에 있어서 메우면 네모가 생김
        if n in (15, 18, 19, 21, 23) and y > -28: continue   # 턱 옆은 게임이 회색 뒷머리(HAIR_BACK)를 그림 → 흰색으로 메우지 않음 (2026-12-24 사용자: 회색 한 가지로)
        dy = max(0, -36 - y, y + 28); fw = 5 + (81 - dy * dy) ** .5 if dy < 9 else 0; X = X0 + (np.arange(A.shape[1]) + .5) / K; on = A[r] > 128
        for sd in (-1, 1):
            q = np.where(on & (X * sd > fw))[0]
            if len(q) and abs(X[q]).min() - fw < 2: A[r][(X * sd > fw - .5) & (np.abs(X) <= abs(X[q]).min() + .3)] = 255
    Image.merge('RGBA', (G, G, G, Image.fromarray(A))).save(os.path.join('assets', 'img', 'town', f'hair-p{n}.webp'), 'WEBP', quality=92, method=6)
    out[f'p{n}'] = [round(X0, 2), round(Y0, 2), round(w, 2), round(h, 2)]
print(', '.join(f'{k}: {json.dumps(v)}' for k, v in out.items()))
