# 2026-12-24 스킨샵 눈 4종 (한 판): 내 디자인2/스킨 눈 4종.webp → assets/img/town/<앞글자>-eyes.webp
# 눈동자 둘을 재서 [가운데 x, 눈동자 y, 게임 1칸당 픽셀]로 맞춤 (게임 얼굴 x ±14, 눈 y -29). 찍히는 줄을 game.html EYE4에
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/eye-shop.py
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label
K = 12; im = Image.open(os.path.join('텍스쳐 템플릿', '내 디자인2', '스킨 눈 4종.webp')).convert('RGBA'); src = np.asarray(im)
S = [('e4a', (15, 35, 672, 330), 354, 235, 21.6), ('e4b', (676, 35, 1322, 325), 1001, 215, 20), ('e4c', (1318, 45, 1990, 315), 1667.5, 215, 21.4), ('e4d', (575, 332, 1392, 655), 1000, 518, 25.5)]
for n, (x0, y0, x1, y1), cx, py, u in S:
    p = src[y0:y1, x0:x1].copy(); a = p[:, :, 3]; lab, _ = _label(a > 90); sz = np.bincount(lab.ravel()); sz[0] = 0; ok = sz > sz.max() * .004   # 작은 부스러기 · 옅은 번짐 지움
    near = ok[lab]
    for _ in range(2): near = near | np.roll(near, 1, 0) | np.roll(near, -1, 0) | np.roll(near, 1, 1) | np.roll(near, -1, 1)
    p[~near] = 0; ys, xs = np.where(p[:, :, 3] > 90); bx = (max(0, xs.min() - 3), max(0, ys.min() - 3), xs.max() + 4, ys.max() + 4)
    q = Image.fromarray(p).crop(bx); w, h = q.width / u, q.height / u
    pm = np.asarray(q).astype(np.float32); pm[:, :, :3] *= pm[:, :, 3:] / 255; f = [Image.fromarray(pm[:, :, i]).resize((round(w * K), round(h * K)), Image.LANCZOS) for i in range(4)]   # 가장자리에 흰 테가 안 생기게 미리 곱해서 줄임
    r = np.dstack([np.asarray(c) for c in f]); al = np.clip(r[:, :, 3:], 0, 255); r[:, :, :3] = np.where(al > 1, r[:, :, :3] * 255 / np.maximum(al, 1), 0); r[:, :, 3:] = al
    Image.fromarray(r.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join('assets', 'img', 'town', n + '-eyes.webp'), 'WEBP', quality=93, method=6)
    print(f"{n}: [{(bx[0] + x0 - cx) / u:.2f}, {(bx[1] + y0 - py) / u - 29:.2f}, {w:.2f}, {h:.2f}]")
