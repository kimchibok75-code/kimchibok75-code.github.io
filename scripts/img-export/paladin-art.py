# 2026-11-23 팔라딘 스킬 그림 (사용자 그림: 텍스쳐 템플릿/내 디자인/)
#  스킬_성역 전개.png · 스킬_빛의 심판.png (투명 배경 아이콘) → assets/img/town/sk-sanct.webp · sk-judge.webp (128px, 가장자리 번진 빛 정리)
#  팔라딘 이펙트 검.png · 팔라딘 이펙트 마법진.png · 팔라딘 이펙트.png (검은 바탕 흰 그림) → pal-sword.webp · pal-circle.webp · pal-circle2.webp (흰 그림 + 투명, 게임이 색을 칠함)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/paladin-art.py
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import clean

SRC = os.path.join('텍스쳐 템플릿', '내 디자인')
OUT = os.path.join('assets', 'img', 'town')

def icon(name, out):
    im = np.asarray(Image.open(os.path.join(SRC, name)).convert('RGBA')).copy()
    a = im[..., 3].astype(np.float32)
    m = a > 150   # 가장자리의 지저분한(빨강·초록) 번짐은 버림
    rgba = clean(im, m, keep_holes=True)
    ys, xs = np.where(rgba[..., 3] > 10); pad = 4
    rgba = rgba[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((128, 128), Image.LANCZOS)
    img.save(os.path.join(OUT, out), 'WEBP', quality=92, method=6); print(out, img.size)

def mask(name, out, size):
    g = np.asarray(Image.open(os.path.join(SRC, name)).convert('L')).astype(np.float32)
    a = np.clip((g - 40) / (200 - 40), 0, 1)
    ys, xs = np.where(a > .1); pad = 6
    a = a[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
    rgba = np.zeros((*a.shape, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = (a * 255).astype(np.uint8)
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((size, size), Image.LANCZOS)
    img.save(os.path.join(OUT, out), 'WEBP', quality=92, method=6); print(out, img.size)

icon('팔라딘 스킬 1.png', 'sk-sanct.webp')   # 2026-11-23 사용자가 다시 넣음 (예전: 스킬_성역 전개.png)
icon('팔라딘 스킬 2.png', 'sk-judge.webp')   # 2026-11-23 사용자가 다시 넣음 (예전: 스킬_빛의 심판.png)
mask('팔라딘 이펙트 검.png', 'pal-sword.webp', 420)
mask('팔라딘 이펙트 마법진.png', 'pal-circle.webp', 560)
mask('팔라딘 이펙트.png', 'pal-circle2.webp', 560)

# 2026-11-23 팔라딘 세트 이펙트 (캐릭터 등 뒤 문양): 마법진 그림을 다른 세트 이펙트(fx-*)처럼 정사각 512 판에 흰 그림 + 투명으로
g = np.asarray(Image.open(os.path.join(SRC, '팔라딘 이펙트 마법진.png')).convert('L')).astype(np.float32)
ys, xs = np.where(g > 60); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
S = max(g.shape); sq = np.zeros((S, S), np.float32); oy, ox = (S - g.shape[0]) // 2, (S - g.shape[1]) // 2; sq[oy:oy + g.shape[0], ox:ox + g.shape[1]] = g
pad = int(S * .04); sq = np.pad(sq, pad)
al = np.clip((sq - 30) * 255 / 200, 0, 255).astype(np.uint8)
img = Image.fromarray(np.dstack([np.full_like(al, 255)] * 3 + [al]), 'RGBA').resize((512, 512), Image.LANCZOS)
img.save(os.path.join(OUT, 'fx-paladin.webp'), 'WEBP', quality=92, method=6); print('fx-paladin.webp', img.size)
