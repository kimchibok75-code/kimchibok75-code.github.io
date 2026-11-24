# 2026-11-24 전직 Lv.120 첫 스킬 강화 아이콘 (사용자 그림: 텍스쳐 템플릿/내 디자인/120 레벨 스킬 아이콘.png, 한 판에 셋: 왼쪽 워록 · 가운데 팔라딘 · 오른쪽 와일드헌터)
#  → assets/img/town/sk-upstaff.webp (폭발하는 불덩이) · sk-upsword.webp (회전 베기) · sk-upbow.webp (연속 사격 강화), 128px
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/up-icon.py
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import clean

SRC = os.path.join('텍스쳐 템플릿', '내 디자인', '120 레벨 스킬 아이콘.png')
OUT = os.path.join('assets', 'img', 'town')
im = np.asarray(Image.open(SRC).convert('RGBA')).copy()
H, W = im.shape[:2]
col = (im[..., 3] > 150).sum(0)
# 셋 사이 빈 세로줄(가장 덜 칠해진 곳)을 1/3 · 2/3 근처에서 찾아 자름
def gap(c):
    lo, hi = int(W * (c - .08)), int(W * (c + .08)); return lo + int(np.argmin(col[lo:hi]))
cuts = [0, gap(1 / 3), gap(2 / 3), W]
for k, name in enumerate(['sk-upstaff.webp', 'sk-upsword.webp', 'sk-upbow.webp']):
    part = im[:, cuts[k]:cuts[k + 1]].copy()
    m = part[..., 3] > 150
    rgba = clean(part, m, keep_holes=True)
    ys, xs = np.where(rgba[..., 3] > 10); pad = 6
    rgba = rgba[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((128, 128), Image.LANCZOS)
    img.save(os.path.join(OUT, name), 'WEBP', quality=92, method=6); print(name, img.size, 'cut', cuts[k], cuts[k + 1])
