# 2026-11-24 장비 옵션 변경권 3종 (사용자 그림 내 디자인/장비 옵션 변경권.png: 허름한 · 평범한 · 화려한 두루마리가 가로로)
# → assets/img/town/rs1.webp · rs2.webp · rs3.webp (256px, 가장자리 번진 빛 정리)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/reroll-art.py
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label
SRC = os.path.join('텍스쳐 템플릿', '내 디자인', '장비 옵션 변경권.png'); OUT = os.path.join('assets', 'img', 'town')
im = np.asarray(Image.open(SRC).convert('RGBA')).copy(); im[im[:, :, 3] < 60] = 0
W = im.shape[1]
for k in range(3):
    p = im[:, k * W // 3:(k + 1) * W // 3].copy()
    lab, n = _label(p[:, :, 3] > 0)   # 큰 덩어리만 (옆 그림 조각·점 지움)
    if n: sz = np.bincount(lab.ravel()); sz[0] = 0; p[~(sz > sz.max() * .03)[lab]] = 0
    ys, xs = np.where(p[:, :, 3] > 40); p = p[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    img = Image.fromarray(p, 'RGBA'); img.thumbnail((256, 256), Image.LANCZOS)
    img.save(os.path.join(OUT, f'rs{k + 1}.webp'), 'WEBP', quality=92, method=6); print(f'rs{k + 1}', img.size)
