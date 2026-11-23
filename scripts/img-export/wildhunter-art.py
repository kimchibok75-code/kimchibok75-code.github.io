# 2026-11-23 와일드헌터 늑대 5마리 (사용자 그림: 텍스쳐 템플릿/내 디자인/와일드 헌터 늑대들.png, 한 줄 5마리, 투명 바탕)
#  → assets/img/town/wh-wolf1~5.webp (게임 game-jobfx.js가 씀: 1 검은 늑대 · 2 붉은 · 3 노란 · 4 푸른 · 5 회색 외눈안경)
#  덩어리(이어진 그림)로 나눠 큰 것 5개를 왼쪽부터. 가장자리 번진 빛은 edge_clean으로 정리, 높이 220px
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/wildhunter-art.py
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import clean, _label

SRC = os.path.join('텍스쳐 템플릿', '내 디자인', '와일드 헌터 늑대들.png')
OUT = os.path.join('assets', 'img', 'town')
im = np.asarray(Image.open(SRC).convert('RGBA')).copy()
m = im[..., 3] > 140
lab, n = _label(m)
sz = np.bincount(lab.ravel()); sz[0] = 0
big = [i for i in np.argsort(sz)[::-1] if sz[i] > sz.max() * .15][:5]
if len(big) < 5:   # 붙어 있으면 세로로 5등분
    W = im.shape[1]; parts = [(k * W // 5, (k + 1) * W // 5) for k in range(5)]
    groups = [np.zeros_like(m) for _ in range(5)]
    for k, (a, b) in enumerate(parts): groups[k][:, a:b] = m[:, a:b]
else:
    big.sort(key=lambda i: np.where(lab == i)[1].mean())
    groups = []
    for i in big:   # 그 덩어리 + 근처의 작은 조각(잎사귀·꼬리 끝 등)
        g = lab == i; ys, xs = np.where(g); x0, x1 = xs.min() - 20, xs.max() + 20
        small = np.isin(lab, [j for j in range(1, n + 1) if j not in big and sz[j] > 30])
        sm = small.copy(); sm[:, :max(0, x0)] = False; sm[:, x1:] = False
        groups.append(g | sm)
for k, g in enumerate(groups):
    rgba = clean(im, g, keep_holes=True)
    ys, xs = np.where(rgba[..., 3] > 10); pad = 4
    rgba = rgba[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((400, 220), Image.LANCZOS)
    img.save(os.path.join(OUT, f'wh-wolf{k + 1}.webp'), 'WEBP', quality=92, method=6); print(f'wh-wolf{k + 1}', img.size)

# 2026-11-23 늑대 바리에이션 (내 디자인/늑대 바리에이션.png, 5칸 × 2줄): 위 줄 = 발톱으로 덮치는 공격 자세 → wh-atk1~5, 아래 줄 = 울부짖기 → wh-howl1~5
#   칸마다 그대로 잘라(발톱 자국 · 외침 표시도 같이) 가장자리 정리
V = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인', '늑대 바리에이션.png')).convert('RGBA')).copy()
VH, VW = V.shape[:2]; cols = [0, 440, 870, 1300, 1730, VW]; rows = [0, 388, VH]
for r, name in enumerate(['atk', 'howl']):
    for k in range(5):
        cell = V[rows[r]:rows[r + 1], cols[k]:cols[k + 1]].copy()
        rgba = clean(cell, cell[..., 3] > 140, keep_holes=True)
        ys, xs = np.where(rgba[..., 3] > 10); pad = 4
        rgba = rgba[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
        img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((420, 220), Image.LANCZOS)
        img.save(os.path.join(OUT, f'wh-{name}{k + 1}.webp'), 'WEBP', quality=92, method=6); print(f'wh-{name}{k + 1}', img.size)

# 2026-11-23 대장 늑대 효과 (검은 바탕 흰 그림 → 흰 그림 + 투명, 게임이 색을 칠함):
#   와헌 늑대 위협.png → wh-threat (으르렁댈 때 대장 위로 솟는 늑대 얼굴) · 와헌 늑대의 영역.png → wh-zone (대장 둘레 바닥의 영역 고리)
def mask(name, out, size):
    g = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인', name)).convert('L')).astype(np.float32)
    a = np.clip((g - 40) / (200 - 40), 0, 1); ys, xs = np.where(a > .1); p = 6
    a = a[max(0, ys.min() - p):ys.max() + p, max(0, xs.min() - p):xs.max() + p]
    rgba = np.zeros((*a.shape, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = (a * 255).astype(np.uint8)
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((size, size), Image.LANCZOS); img.save(os.path.join(OUT, out), 'WEBP', quality=92, method=6); print(out, img.size)
mask('와헌 늑대 위협.png', 'wh-threat.webp', 384)
mask('와헌 늑대의 영역.png', 'wh-zone.webp', 560)