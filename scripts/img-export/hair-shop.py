# 2026-12-24 스킨샵 헤어 11종 (파마머리 뺌): 내 디자인2/헤어 파츠 12종.png + 헤어 위치 참고.webp (두 그림의 좌표가 같음)
# 참고 그림의 두 눈(게임 눈 = x ±6, y -29)으로 크기 · 자리를 맞춤 → assets/img/town/hair-p<번호>.webp + 찍히는 줄을 game.html HAIR_POS에
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/hair-shop.py
import os, sys, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label
D = os.path.join('텍스쳐 템플릿', '내 디자인2'); K = 8   # K = 게임 1칸당 그림 픽셀
part = np.asarray(Image.open(os.path.join(D, '헤어 파츠 12종.png')).convert('RGBA')).astype(np.float32)
ref = np.asarray(Image.open(os.path.join(D, '헤어 위치 참고.webp')).convert('L')).astype(int)
CX = [(60, 290), (320, 550), (600, 795)]; CY = [(100, 325), (366, 580), (622, 838), (875, 1092)]
SKIP = 2; out = {}; n = 0   # 2 = 파마머리
for i in range(12):
    if i == SKIP: continue
    n += 1; (x0, x1), (y0, y1) = CX[i % 3], CY[i // 3]
    lab, m = _label(ref[y0:y1, x0:x1] < 80); eyes = []
    for k in range(1, m + 1):
        ys, xs = np.where(lab == k)
        if 11 <= np.ptp(xs) + 1 <= 23 and 17 <= np.ptp(ys) + 1 <= 31: eyes.append(((xs.min() + xs.max() + 1) / 2 + x0, (ys.min() + ys.max() + 1) / 2 + y0))
    assert len(eyes) == 2, (i, eyes); eyes.sort(); u = (eyes[1][0] - eyes[0][0]) / 12; ex = (eyes[0][0] + eyes[1][0]) / 2; ey = (eyes[0][1] + eyes[1][1]) / 2
    p = part[y0:y1, x0:x1].copy(); a = p[:, :, 3]; lab, m = _label(a > 90)   # 머리 덩어리만 (제미나이 별 · 번짐 뺌)
    sz = np.bincount(lab.ravel()); sz[0] = 0; big = lab == sz.argmax() if i != 9 else lab > 0
    keep = np.zeros_like(big); keep |= (sz[lab] > sz.max() * .02) & (lab > 0)
    near = keep.copy()
    for _ in range(2): near = near | np.roll(near, 1, 0) | np.roll(near, -1, 0) | np.roll(near, 1, 1) | np.roll(near, -1, 1)
    a = np.where(near, a, 0); ys, xs = np.where(a > 90); bx = (xs.min() - 3, ys.min() - 3, xs.max() + 4, ys.max() + 4)
    g = p[:, :, :3].mean(2); g = np.where(g > 232, 255, g); g = np.where(a > 90, g, 255)
    A = Image.fromarray(a.astype(np.uint8)).crop(bx); G = Image.fromarray(g.astype(np.uint8)).crop(bx)
    big4 = (A.width * 4, A.height * 4); A = np.asarray(A.resize(big4, Image.BICUBIC)).astype(np.float32); A = np.clip((A - 128) * 2.6 + 128, 0, 255).astype(np.uint8); G = G.resize(big4, Image.BICUBIC)
    w, h = (bx[2] - bx[0]) / u, (bx[3] - bx[1]) / u; sz2 = (round(w * K), round(h * K))
    A = Image.fromarray(A).resize(sz2, Image.LANCZOS); G = G.resize(sz2, Image.LANCZOS)
    # 얼굴(x ±14, y -45~-19, 모서리 9)과 머리카락 사이 좁은 틈(2칸 아래)은 메움 → 얼굴 옆 검은 줄 없앰
    A = np.asarray(A).copy(); X0 = (bx[0] + x0 - ex) / u; Y0 = (bx[1] + y0 - ey) / u - 29
    for r in range(A.shape[0]):
        y = Y0 + (r + .5) / K
        if not -45 < y < -19.4: continue
        if n in (6, 9) and y > -28: continue   # 턱 옆은 게임이 회색 뒷머리(HAIR_BACK)를 그림
        dy = max(0, -36 - y, y + 28); fw = 5 + (81 - dy * dy) ** .5 if dy < 9 else 0
        xs = X0 + (np.arange(A.shape[1]) + .5) / K; on = A[r] > 128
        for sd in (-1, 1):
            q = np.where(on & (xs * sd > fw))[0]
            if len(q) and abs(xs[q]).min() - fw < 2: A[r][(xs * sd > fw - .5) & (np.abs(xs) <= abs(xs[q]).min() + .3)] = 255
    A = Image.fromarray(A)
    Image.merge('RGBA', (G, G, G, A)).save(os.path.join('assets', 'img', 'town', f'hair-p{n}.webp'), 'WEBP', quality=92, method=6)
    out[f'p{n}'] = [round((bx[0] + x0 - ex) / u, 2), round((bx[1] + y0 - ey) / u - 29, 2), round(w, 2), round(h, 2)]
print(', '.join(f'{k}: {json.dumps(v)}' for k, v in out.items()))
