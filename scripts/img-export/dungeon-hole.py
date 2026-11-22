# 2026-11-22 던전 입구 소용돌이 칸: 건물_던전 입구.png에서 가운데 보라 소용돌이(가장 큰 보라 덩어리 + 그 안의 구멍)만 떼어 dungeon-hole.webp
# 위치(b-dungeon 그림 안 비율)는 meta.json의 dungeon.hole. 실행: PYTHONUTF8=1 python scripts/img-export/dungeon-hole.py
import os, json
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, '텍스쳐 템플릿', '내 디자인', '건물_던전 입구.png')
OUT = os.path.join(ROOT, 'assets', 'img', 'town')
a = np.asarray(Image.open(SRC).convert('RGBA')).copy(); a[a[:, :, 3] == 0] = 0
ys, xs = np.where(a[:, :, 3] > 0); b = [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]   # town-art.py 1번과 같은 자르기
t = a[b[1]:b[3], b[0]:b[2]]; H, W = t.shape[:2]
c = t[:, :, :3].astype(int)
hole = (t[:, :, 3] > 200) & (c[:, :, 2] > c[:, :, 1] + 70) & (c[:, :, 0] > c[:, :, 1] + 15) & (c[:, :, 2] > 150)
# 가운데 부분만 (양옆 수정·받침돌 빼기)
box = np.zeros_like(hole); box[int(H * .3):int(H * .75), int(W * .35):int(W * .62)] = True; hole &= box
hm = np.asarray(Image.fromarray(hole.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))) > 0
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
lab, _ = label(hm); big = np.argmax(np.bincount(lab.ravel())[1:]) + 1; bl = lab == big
ol, _ = label(~bl); edge = set(np.unique(np.concatenate([ol[0], ol[-1], ol[:, 0], ol[:, -1]]))) - {0}; ha = bl | ~np.isin(ol, list(edge)) & (ol > 0)
ys, xs = np.where(ha); hb = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
hi = t.copy(); hi[:, :, 3] = np.where(ha, 255, 0); hi = hi[hb[1]:hb[3], hb[0]:hb[2]]
im = Image.fromarray(hi, 'RGBA'); sc = 720 / W
im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS); im.save(os.path.join(OUT, 'dungeon-hole.webp'), 'WEBP', quality=92, method=6)
mp = os.path.join(OUT, 'meta.json'); M = json.load(open(mp, encoding='utf-8'))
M['dungeon'] = {'hole': [round(hb[0] / W, 4), round(hb[1] / H, 4), round((hb[2] - hb[0]) / W, 4), round((hb[3] - hb[1]) / H, 4)]}
json.dump(M, open(mp, 'w', encoding='utf-8'), ensure_ascii=False)
print('dungeon hole', hb, (W, H), M['dungeon'])
