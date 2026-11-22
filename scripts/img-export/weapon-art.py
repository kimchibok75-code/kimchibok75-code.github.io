# 2026-11-22 7·8·9단계 무기 그림: '내 디자인/7,8,9 단계 검·활·스태프.png' (한 판에 3개, 왼쪽부터 7·8·9단계)
# → assets/img/town/w-<sword|bow|staff>-<7|8|9>.webp + meta.json 'w7'(크기). 실행: PYTHONUTF8=1 python scripts/img-export/weapon-art.py
import os, json
import numpy as np
from PIL import Image, ImageFilter
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edge_clean import clean
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, '텍스쳐 템플릿', '내 디자인')
OUT = os.path.join(ROOT, 'assets', 'img', 'town')
META = {}
for fn, slot in [('7,8,9 단계 검.png', 'sword'), ('7,8,9 단계 활.png', 'bow'), ('7,8,9 단계 스태프.png', 'staff')]:
    a = np.asarray(Image.open(os.path.join(SRC, fn)).convert('RGBA')).copy()
    m = a[:, :, 3] > 170
    # 가장자리의 색 번짐·점은 지움 (열기 → 닫기)
    mi = Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    m = np.asarray(mi) > 0
    cols = m.sum(0) > 2
    runs, x = [], 0
    W = m.shape[1]
    while x < W:   # 세로로 비어 있는 칸으로 3개로 나눔
        if cols[x]:
            s = x
            while x < W and cols[x]: x += 1
            runs.append([s, x])
        x += 1
    runs = [r for r in runs if r[1] - r[0] > 30]
    while len(runs) > 3:   # 가까운 조각끼리 합침
        g = [runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]; i = int(np.argmin(g)); runs[i:i + 2] = [[runs[i][0], runs[i + 1][1]]]
    assert len(runs) == 3, (fn, runs)
    for st, (x0, x1) in zip((7, 8, 9), runs):
        sub = m[:, x0:x1]; ys = np.where(sub.any(1))[0]; y0, y1 = ys.min(), ys.max() + 1
        P = 8; Y0, Y1, X0, X1 = max(0, y0 - P), min(m.shape[0], y1 + P), max(0, x0 - P), min(W, x1 + P)
        mm = np.zeros(m.shape, bool); mm[y0:y1, x0:x1] = sub[y0:y1]
        rgba = clean(a[Y0:Y1, X0:X1].copy(), mm[Y0:Y1, X0:X1])   # 2026-11-22 외곽선 다듬기 (edge_clean.py)
        im = Image.fromarray(rgba, 'RGBA'); im = im.crop(im.getbbox()); sc = 300 / max(im.size)
        im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
        im.save(os.path.join(OUT, f'w-{slot}-{st}.webp'), 'WEBP', quality=92, method=6)
        META[f'{slot}-{st}'] = list(im.size)
        print(slot, st, im.size)
mp = os.path.join(OUT, 'meta.json'); M = json.load(open(mp, encoding='utf-8')); M['w7'] = META
json.dump(M, open(mp, 'w', encoding='utf-8'), ensure_ascii=False)
