# 2026-12-02 사용자 그림: 새 곡물 11종 → assets/img/crop/c41~c51.webp (긴 쪽 200px, 외곽선 없음 = 다른 작물과 같음)
#   PYTHONUTF8=1 python scripts/img-export/grain-art.py
#   판 1 '벼, 보리, 밀, 흑미, 메밀, 수수, 퀴노아, 야생 쌀.png' (4×2 격자) → c41~c48
#   판 2 '황금 벼, 별빛 보리, 신선의 밀.png' (한 줄 3개, 둘레에 노란 · 빨간 빛 번짐) → c49~c51
import os
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.join(os.path.dirname(__file__), '..', '..'); SRC = os.path.join(ROOT, '텍스쳐 템플릿', '내 디자인2'); OUT = os.path.join(ROOT, 'assets', 'img', 'crop')

def cells(a, cols, rows):
    H, W = a.shape[:2]
    for r in range(rows):
        for c in range(cols): yield a[r * H // rows:(r + 1) * H // rows, c * W // cols:(c + 1) * W // cols]

def clean(c, open_r=0):
    al = c[:, :, 3]; m = al > 150
    if open_r:   # 빛 번짐(잘게 흩어진 점)을 끊어 냄: 열기 → 본체만 → 원래 모양으로 살짝 되살림
        o = ndimage.binary_opening(m, structure=np.ones((3, 3)), iterations=open_r)
        lab, k = ndimage.label(o)
        if k: o = lab == (np.argmax(ndimage.sum(o, lab, range(1, k + 1))) + 1)
        m = m & ndimage.binary_dilation(o, iterations=open_r + 1)
    lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=4))   # 떨어진 부스러기 지우기 (가장 큰 덩어리의 1% 아래)
    if k > 1:
        s = ndimage.sum(m, lab, range(1, k + 1)); keep = [i + 1 for i in range(k) if s[i] >= s.max() * .01]; m &= np.isin(lab, keep)
    c = c.copy(); a2 = np.where(m, al, 0).astype(np.float32)
    a2 = ndimage.gaussian_filter(a2, .6); a2[~ndimage.binary_dilation(m)] = 0; c[:, :, 3] = np.clip(a2, 0, 255).astype(np.uint8)
    ys, xs = np.where(c[:, :, 3] > 8); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def save(c, cid):
    im = Image.fromarray(c); f = 200 / max(im.size); im = im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)
    im.save(os.path.join(OUT, cid + '.webp'), 'WEBP', quality=92, method=6); print('  ', cid, im.size)

a = np.asarray(Image.open(os.path.join(SRC, '벼, 보리, 밀, 흑미, 메밀, 수수, 퀴노아, 야생 쌀.png')).convert('RGBA'))
for i, c in enumerate(cells(a, 4, 2)): save(clean(c, 3), f'c{41 + i}')
a = np.asarray(Image.open(os.path.join(SRC, '황금 벼, 별빛 보리, 신선의 밀.png')).convert('RGBA'))
for i, c in enumerate(cells(a, 3, 1)): save(clean(c, 6), f'c{49 + i}')
