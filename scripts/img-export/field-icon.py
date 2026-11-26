# 2026-11-26 사냥터 아이콘: 내 디자인2의 둥근 네모 아이콘 판 두 장 → assets/img/town/fi-<사냥터 id>.webp (256px, 둥근 모서리 밖은 투명)
# 실행: PYTHONUTF8=1 python scripts/img-export/field-icon.py
import os
import numpy as np
from PIL import Image, ImageDraw

SRC = '텍스쳐 템플릿/내 디자인2'
OUT = 'assets/img/town'
SHEETS = [
  ('엘로아 바람 들판, 벨로스 깊은 숲, 카르덴 바위 협곡, 볼테크 폐공장, 드워른 폐광, 모르가 독안개 늪지.png', 3, 2, ['plain', 'forest', 'canyon', 'factory', 'mine', 'swamp']),
  ('이그란 화산 지대, 노르벤 설원 지대, 크로노스 시계태엽 성채, 아르카나 봉인된 마도서관.png', 4, 1, ['volcano', 'snow', 'clock', 'library']),
]
S = 256
BOX = {'plain': (82, 66, 518, 495), 'forest': (547, 66, 988, 495), 'canyon': (1015, 66, 1455, 495), 'factory': (82, 527, 518, 965), 'mine': (547, 527, 988, 965), 'swamp': (1015, 527, 1455, 965),
       'volcano': (42, 106, 548, 617), 'snow': (571, 106, 1077, 617), 'clock': (1100, 106, 1607, 617), 'library': (1628, 106, 2136, 617)}

def solid(im):
  a = np.asarray(im.convert('RGBA')).astype(int)
  if im.mode == 'RGBA' and a[..., 3].min() < 250:
    return a[..., 3] > 235          # 투명 판: 거의 불투명한 곳 (번진 빛은 반투명)
  rgb = a[..., :3]                  # 흰 바탕 판: 흰색에서 먼 곳
  return (255 * 3 - rgb.sum(-1)) > 60

for name, cols, rows, ids in SHEETS:
  im = Image.open(os.path.join(SRC, name)).convert('RGBA'); W, H = im.size; m = solid(im)
  for i, fid in enumerate(ids):
    cx, cy = i % cols, i // cols
    x0, x1, y0, y1 = W * cx // cols, W * (cx + 1) // cols, H * cy // rows, H * (cy + 1) // rows
    bx0, by0, bx1, by1 = BOX[fid]   # 판 그림에서 잰 아이콘 자리 (번진 빛 · 흰 바탕 때문에 자동으로 찾으면 틀림)
    side = min(bx1 - bx0, by1 - by0); ins = int(side * .02)
    cxm, cym = (bx0 + bx1) / 2, (by0 + by1) / 2; h = side / 2 - ins
    crop = im.crop((int(cxm - h), int(cym - h), int(cxm + h), int(cym + h))).resize((S * 4, S * 4), Image.LANCZOS)
    mask = Image.new('L', (S * 4, S * 4), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, S * 4 - 1, S * 4 - 1), radius=int(S * 4 * .2), fill=255)
    crop.putalpha(mask); crop = crop.resize((S, S), Image.LANCZOS)
    crop.save(os.path.join(OUT, f'fi-{fid}.webp'), quality=90)
    print(fid, (bx0, by0, bx1, by1))
