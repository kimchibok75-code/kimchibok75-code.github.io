# 2026-11-24 수정 기둥 (사용자 그림 내 디자인/건물 수정 기둥.png) → assets/img/town/b-crystal.webp (마을 네 모서리, game-map.js 27번)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/crystal-art.py
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label
SRC = os.path.join('텍스쳐 템플릿', '내 디자인', '건물 수정 기둥.png'); OUT = os.path.join('assets', 'img', 'town')
p = np.asarray(Image.open(SRC).convert('RGBA')).copy(); p[p[:, :, 3] < 90] = 0
lab, n = _label(p[:, :, 3] > 0)
if n: sz = np.bincount(lab.ravel()); sz[0] = 0; p[~(sz > sz.max() * .02)[lab]] = 0   # 위쪽 빨간 점 같은 부스러기 지움
ys, xs = np.where(p[:, :, 3] > 40); p = p[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
img = Image.fromarray(p, 'RGBA'); img.thumbnail((400, 400), Image.LANCZOS)
img.save(os.path.join(OUT, 'b-crystal.webp'), 'WEBP', quality=92, method=6); print('b-crystal', img.size)
