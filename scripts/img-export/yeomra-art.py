# 2026-12-14 👺 염라 스킬 이펙트 (사용자 그림 텍스쳐 템플릿/내 디자인3) → assets/img/town/ym-*.webp
# 판마다 조각 자리를 손으로 잼 (BOX = 원본 픽셀 x0, y0, x1, y1). 잘라서 투명한 가장자리를 다듬고 긴 쪽 MAX로 줄임
#   PYTHONUTF8=1 python scripts/img-export/yeomra-art.py
import numpy as np
from scipy import ndimage
from PIL import Image
D = '텍스쳐 템플릿/내 디자인3/'; OUT = 'assets/img/town/'
SHEETS = {
  '아비규환 염라 공격 모션.png': [('ym-atk', (0, 0, 1774, 887), 900)],
  '아비규환 염라 정면만 사용.png': [('ym-idle', (0, 0, 700, 887), 520), ('ym-roar', (680, 0, 1774, 887), 760)],
  '염라 황천개문 이펙트.png': [('ym-vortex', (110, 0, 662, 455), 420), ('ym-chain', (686, 0, 1336, 460), 460),
    ('ym-ghost1', (22, 440, 425, 655), 200), ('ym-ghost2', (460, 420, 700, 712), 200), ('ym-ghost3', (676, 455, 1094, 666), 200), ('ym-ghost4', (1098, 412, 1414, 712), 200),
    ('ym-circle', (250, 692, 1160, 1086), 640)],
  '염라 황천개문 문만 사용.png': [('ym-gate', (0, 200, 728, 858), 520)],
  '염라 생사판결문.png': [('ym-roll', (175, 18, 535, 536), 220), ('ym-scroll', (530, 0, 1774, 540), 620),
    ('ym-cloud', (0, 548, 448, 887), 360), ('ym-seal', (472, 585, 955, 875), 420), ('ym-claw', (960, 540, 1292, 887), 300), ('ym-talis', (1318, 555, 1774, 887), 320)],
  '염라 생사판결 검.png': [('ym-sword', (75, 0, 500, 1086), 520), ('ym-smoke', (500, 40, 1440, 1086), 520)],
}
for f, parts in SHEETS.items():
  src = Image.open(D + f).convert('RGBA')
  for name, box, mx in parts:
    im = src.crop(box); A = np.array(im); a = A[:, :, 3]
    lab, n = ndimage.label(ndimage.binary_dilation(a > 8, iterations=3)); sz = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))   # 옆 그림에서 딸려 온 작은 부스러기 지우기 (전체의 3% 아래 덩어리)
    for i, s in enumerate(sz): 
      if s < sz.sum() * .03: A[lab == i + 1, 3] = 0
    im = Image.fromarray(A); a = A[:, :, 3]
    ys, xs = np.where(a > 8); im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    k = min(1, mx / max(im.size)); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    im.save(OUT + name + '.webp', 'WEBP', quality=90, method=6); print(name, im.size)
