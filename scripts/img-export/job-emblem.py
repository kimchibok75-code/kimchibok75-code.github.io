# 2026-11-23 직업 문양 6개 (사용자 그림: 내 디자인/직업 문양 버서커 팔라딘 레인저 와일드헌터 서머너 워록.png, 검은 바탕에 흰 그림 3×2)
# → assets/img/town/emb-<직업>.webp (흰 그림 + 투명 바탕, 384px). 게임(game-jobfx.js)이 직업 색으로 칠해서 씀
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/job-emblem.py
import os
import numpy as np
from PIL import Image

SRC = os.path.join('텍스쳐 템플릿', '내 디자인', '직업 문양 버서커 팔라딘 레인저 와일드헌터 서머너 워록.png')
OUT = os.path.join('assets', 'img', 'town')
JOBS = ['berserker', 'paladin', 'ranger', 'wildhunter', 'summoner', 'warlock']
im = np.asarray(Image.open(SRC).convert('L')).astype(np.float32)
H, W = im.shape
for k, job in enumerate(JOBS):
    r, c = divmod(k, 3)
    cell = im[r * H // 2:(r + 1) * H // 2, c * W // 3:(c + 1) * W // 3]
    a = np.clip((cell - 40) / (200 - 40), 0, 1)   # 밝을수록 불투명 (검은 바탕은 투명)
    ys, xs = np.where(a > .1); pad = 6
    a = a[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
    rgba = np.zeros((*a.shape, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = (a * 255).astype(np.uint8)
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((384, 384), Image.LANCZOS)
    img.save(os.path.join(OUT, f'emb-{job}.webp'), 'WEBP', quality=92, method=6)
    print(job, img.size)
