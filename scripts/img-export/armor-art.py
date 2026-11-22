# 2026-11-22 7·8·9단계 방어구 그림: '내 디자인/7,8,9 단계 장비.png' (세로 3칸 = 7·8·9단계, 위부터 모자·갑옷·신발 한 켤레)
# → assets/img/town/a-<hat|armor|shoeL|shoeR>-<7|8|9>.webp + meta.json 'a7' ({이름: [w, h]}, 모자는 얼굴 구멍 'hole': [x, y, w, h] 비율)
# 실행: PYTHONUTF8=1 python scripts/img-export/armor-art.py
import os, json
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from edge_clean import clean
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, '텍스쳐 템플릿', '내 디자인', '7,8,9 단계 장비.png')
OUT = os.path.join(ROOT, 'assets', 'img', 'town')

def label(m):
    h, w = m.shape; lab = np.zeros((h, w), np.int32); n = 0
    for y0, x0 in zip(*np.where(m)):
        if lab[y0, x0]: continue
        n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n
        while q:
            y, x = q.popleft()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; q.append((ny, nx))
    return lab, n

A = np.asarray(Image.open(SRC).convert('RGBA')).copy()
H, W = A.shape[:2]; CW = W // 3
META = {}
def save(rgba, m, name, size=300):
    ys, xs = np.where(m); b = [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]
    P = 8; Y0, Y1, X0, X1 = max(0, b[1] - P), min(m.shape[0], b[3] + P), max(0, b[0] - P), min(m.shape[1], b[2] + P)
    t = clean(rgba[Y0:Y1, X0:X1].copy(), m[Y0:Y1, X0:X1], keep_holes=True)   # 2026-11-22 외곽선 다듬기 (edge_clean.py). 모자 얼굴 구멍은 그대로
    im = Image.fromarray(t, 'RGBA'); im = im.crop(im.getbbox()); sc = size / max(im.size)
    im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=92, method=6)
    META[name] = list(im.size); print(name, im.size)
    return b

for ci, st in enumerate((7, 8, 9)):
    a = A[:, ci * CW:(ci + 1) * CW]
    c = a[:, :, :3].astype(int)
    hole = (a[:, :, 3] > 200) & (c.min(2) >= 250)   # 혹시 흰색으로 칠한 구멍이 있으면 지움 (지금 그림은 투명)
    m = (a[:, :, 3] > 170) & ~hole
    mi = Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    m = (np.asarray(mi) > 0) & ~hole
    lab, n = label(m); sz = np.bincount(lab.ravel())
    parts = {'hat': np.zeros_like(m), 'armor': np.zeros_like(m), 'shoeL': np.zeros_like(m), 'shoeR': np.zeros_like(m)}
    for k in range(1, n + 1):
        if sz[k] < 300: continue
        ys, xs = np.where(lab == k); cy, cx = ys.mean(), xs.mean()
        key = 'hat' if cy < 330 else 'armor' if cy < 720 else ('shoeL' if cx < CW / 2 else 'shoeR')
        parts[key] |= lab == k
    for key, pm in parts.items():
        b = save(a, pm, f'a-{key}-{st}', 300 if key in ('hat', 'armor') else 160)
        if key == 'hat':   # 얼굴 구멍 = 모자 안쪽의 빈 칸 중 가장 큰 것 (아래로 트여 있어서 아래 끝은 열어 둠)
            sub = ~pm[b[1]:b[3], b[0]:b[2]].copy(); sub[-1, :] = False
            hl, hn = label(sub); edge = set(np.unique(np.concatenate([hl[0], hl[:, 0], hl[:, -1]]))) - {0}
            cnt = np.bincount(hl.ravel(), minlength=hn + 1); cnt[0] = 0
            for e in edge: cnt[e] = 0
            ys, xs = np.where(hl == np.argmax(cnt)); bw, bh = b[2] - b[0], b[3] - b[1]
            hb = [b[0] + xs.min(), b[1] + ys.min(), b[0] + xs.max() + 1, b[3]]
            META[f'a-hat-{st}'] = META[f'a-hat-{st}'] + [[round((hb[0] - b[0]) / bw, 4), round((hb[1] - b[1]) / bh, 4), round((hb[2] - hb[0]) / bw, 4)]]
mp = os.path.join(OUT, 'meta.json'); M = json.load(open(mp, encoding='utf-8')); M['a7'] = META
json.dump(M, open(mp, 'w', encoding='utf-8'), ensure_ascii=False)
print(META)
