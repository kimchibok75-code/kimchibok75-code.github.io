# 2026-11-23 와일드헌터 스킬 아이콘 (사용자 그림: 텍스쳐 템플릿/내 디자인/와헌 스킬 1.png · 와헌 스킬 2.png)
#  → assets/img/town/sk-herd.webp (늑대 몰이) · sk-gust.webp (늑대 질풍), 128px, 가장자리 번진 빛 정리 (팔라딘 아이콘과 같은 방식)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/wildhunter-icon.py
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import clean

SRC = os.path.join('텍스쳐 템플릿', '내 디자인')
OUT = os.path.join('assets', 'img', 'town')

def icon(name, out):
    im = np.asarray(Image.open(os.path.join(SRC, name)).convert('RGBA')).copy()
    m = im[..., 3] > 150
    rgba = clean(im, m, keep_holes=True)
    ys, xs = np.where(rgba[..., 3] > 10); pad = 6
    rgba = rgba[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((128, 128), Image.LANCZOS)
    img.save(os.path.join(OUT, out), 'WEBP', quality=92, method=6); print(out, img.size)

icon('와헌 스킬 1.png', 'sk-herd.webp')
icon('와헌 스킬 2.png', 'sk-gust.webp')

# 2026-11-23 와일드헌터 세트 이펙트 (캐릭터 등 뒤 문양): 내 디자인/와일드헌터 이펙트.png (검은 바탕 흰 그림) → 정사각 512 흰 그림 fx-wildhunter.webp (warlock-art.py의 fx-warlock과 같은 방법)
g = np.asarray(Image.open(os.path.join(SRC, '와일드헌터 이펙트.png')).convert('L')).astype(np.float32)
ys, xs = np.where(g > 60); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
S2 = max(g.shape); sq = np.zeros((S2, S2), np.float32); oy, ox = (S2 - g.shape[0]) // 2, (S2 - g.shape[1]) // 2; sq[oy:oy + g.shape[0], ox:ox + g.shape[1]] = g
sq = np.pad(sq, int(S2 * .04)); al = np.clip((sq - 30) * 255 / 200, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([np.full_like(al, 255)] * 3 + [al]), 'RGBA').resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'fx-wildhunter.webp'), 'WEBP', quality=92, method=6); print('fx-wildhunter.webp')