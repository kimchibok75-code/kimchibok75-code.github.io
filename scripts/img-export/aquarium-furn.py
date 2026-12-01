# 가구 수조 (2026-11-26 사용자): 넣은 물고기가 수조 안에 둥둥 떠 있게
#  1) 앞모습(r0)에 그려진 흰동가리 2마리를 지운 그림 furn-aquarium-nf.webp (물고기를 넣었을 때만 씀)
#  2) 방향마다 물 칸 (그림 비율 x0 y0 x1 y1) → game.html AQF
# 실행: PYTHONUTF8=1 python scripts/img-export/aquarium-furn.py
import os, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, '텍스쳐 템플릿', '생활', '가구'); OUT = os.path.join(ROOT, 'assets', 'img', 'town')
def water(a):   # 밝은 물빛 (하늘색): 뚜껑(보라 · 남색)과 나무 받침은 빠짐
    r, g, b, al = [a[..., i].astype(int) for i in range(4)]
    return (al > 200) & (b > 170) & (g > 150) & (r < 175) & (b - r > 40)
def box(a):
    m = water(a); ys, xs = np.nonzero(m)
    rows = np.nonzero(m.sum(1) > m.shape[1] * .25)[0]; cols = np.nonzero(m.sum(0) > m.shape[0] * .05)[0]
    return rows[0], rows[-1], cols[0], cols[-1]
res = {}
for suf, key in (('', 'r0'), ('-r2', 'r2'), ('-r3', 'r3')):
    a = np.asarray(Image.open(os.path.join(SRC, f'furn-aquarium{suf}.png')).convert('RGBA')); h, w = a.shape[:2]
    y0, y1, x0, x1 = box(a); res[key] = [round(x0 / w, 3), round(y0 / h, 3), round(x1 / w, 3), round(y1 / h, 3)]
    if key == 'r0':   # 흰동가리 지우기: 물 칸 안의 주황 · 흰 픽셀 → 같은 줄 양옆 물빛으로 채움
        b = a.copy(); r, g, bl = [b[..., i].astype(int) for i in range(3)]
        orange = (r > 180) & (g < 170) & (bl < 120) & (r - bl > 90)
        white = (r > 215) & (g > 210) & (bl > 200)
        dark = (r < 90) & (g < 90) & (bl < 90)
        reg = np.zeros(a.shape[:2], bool); reg[y0 + 8:y1 - 25, x0 + 4:x1 - 4] = True
        m = (orange | white | dark) & reg
        from scipy import ndimage
        m = ndimage.binary_dilation(m & ndimage.binary_dilation(orange, iterations=14), iterations=7) & reg
        wm = water(a) & ~ndimage.binary_dilation(m, iterations=4)   # 깨끗한 물 픽셀
        for y in range(h):   # 지운 자리 = 그 줄의 깨끗한 물빛 중간값 (줄마다 물빛이 위아래로 달라서)
            xs = np.nonzero(m[y])[0]
            if not len(xs): continue
            ww = np.nonzero(wm[y])[0]; ref = b[y, ww] if len(ww) > 10 else b[y - 1, xs]
            b[y, xs] = np.median(ref, axis=0).astype(np.uint8)
        b[..., :3] = np.where(m[..., None], ndimage.uniform_filter(b[..., :3].astype(float), size=(3, 3, 1)).astype(np.uint8), b[..., :3])
        im = Image.fromarray(b); im.save(os.path.join(SRC, 'furn-aquarium-nf.png'))
        im.save(os.path.join(OUT, 'furn-aquarium-nf.webp'), quality=92)
print(res)
