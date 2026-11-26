# 점프맵 그림 (2026-11-26): 텍스쳐 템플릿/내 디자인2 → assets/img/town/jp-*.webp
#   jp-wall   : 벽.png에서 반복되는 판 하나 (세로 543px 주기, 굵은 홈 한가운데에서 잘라 이음매가 안 보임)
#   jp-plat1~3: 점프맵 발판만.png의 짧은 · 중간 · 긴 발판
#   jp-ball   : 점프맵 쇠공 만.png의 가시 쇠공
# 실행: 프로젝트 폴더에서  PYTHONUTF8=1 python scripts/img-export/jump-art.py
from PIL import Image
import json, os

SRC = '텍스쳐 템플릿/내 디자인2/'
OUT = 'assets/img/town/'

def save(im, name, maxw):
    im = im.crop(im.getbbox())
    if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    im.save(OUT + name + '.webp', 'WEBP', quality=90, method=6)
    print(name, im.size)
    return im.size

meta = {}
# 벽: 굵은 홈 가운데(42행)에서 한 주기(543) 아래까지, 벽 몸통 가로 136~588
w = Image.open(SRC + '벽.png').convert('RGBA')
tile = w.crop((136, 42 + 543, 588, 42 + 543 * 2))
tile = tile.resize((226, round(226 * tile.height / tile.width)), Image.LANCZOS)
tile.save(OUT + 'jp-wall.webp', 'WEBP', quality=90, method=6); print('jp-wall', tile.size)
meta['wall'] = tile.size

p = Image.open(SRC + '점프맵 발판만.png').convert('RGBA')
for i, box in enumerate([(274, 22, 721, 228), (267, 259, 1010, 465), (265, 493, 1327, 699)], 1):
    meta['plat%d' % i] = save(p.crop(box), 'jp-plat%d' % i, 520)

b = Image.open(SRC + '점프맵 쇠공 만.png').convert('RGBA')
meta['ball'] = save(b.crop((1366, 328, 1649, 611)), 'jp-ball', 128)
print(json.dumps(meta))

# 2026-11-26 새 3장면 (날갯짓 반복): 새.png 바탕은 가짜 투명(체크무늬) → 가장자리에서 이어진 밝고 색 없는 칸만 지움 → jp-bird1~3 (오른쪽을 봄)
import numpy as np
from collections import deque
s = Image.open(SRC + '새.png').convert('RGBA'); a = np.array(s); H, W = a.shape[:2]
rgb = a[..., :3].astype(int); bgish = (rgb.min(-1) > 205) & ((rgb.max(-1) - rgb.min(-1)) < 14)
seen = np.zeros((H, W), bool); q = deque()
for x in range(W):
    for y in (0, H - 1): 
        if bgish[y, x]: seen[y, x] = 1; q.append((y, x))
for y in range(H):
    for x in (0, W - 1):
        if bgish[y, x] and not seen[y, x]: seen[y, x] = 1; q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and not seen[ny, nx] and bgish[ny, nx]: seen[ny, nx] = 1; q.append((ny, nx))
a[seen, 3] = 0
s = Image.fromarray(a)
# 세 장면을 같은 크기 판에 부리 끝을 맞춰 자름 (판을 바꿔 그려도 몸이 안 튐)
fr = [s.crop((t - 665, 0, t + 20, H)) for t in (655, 1362, 2108)]
bb = [f.getbbox() for f in fr]; y0, y1 = min(b[1] for b in bb), max(b[3] for b in bb); x0 = min(b[0] for b in bb)
for i, f in enumerate(fr, 1):
    f = f.crop((x0, y0, f.width, y1)); f = f.resize((240, round(f.height * 240 / f.width)), Image.LANCZOS)
    f.save(OUT + 'jp-bird%d.webp' % i, 'WEBP', quality=90, method=6); meta['bird%d' % i] = f.size; print('jp-bird%d' % i, f.size)
print(json.dumps(meta))
