# 2026-12-27 스트랭스 전직 스킬 아이콘 (사용자 그림: 텍스쳐 템플릿/내 디자인2/스트랭스 스킬 아이콘 (대지 진동, 낙하 강타, 지팡이 투척).webp, 한 판에 셋, 아래 글자는 뺌)
#  → assets/img/town/sk-stquake.webp · sk-stsmash.webp · sk-stthrow.webp (긴 쪽 128px)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/strength-icon.py
import os
import numpy as np
from PIL import Image
im = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인2', '스트랭스 스킬 아이콘 (대지 진동, 낙하 강타, 지팡이 투척).webp')).convert('RGBA')).astype(np.float32)[:546]
im[..., 3] = np.clip((im[..., 3] - 42) / (215 - 42), 0, 1) * 255   # 둘레의 흐린 번짐만 덜어 냄 (빛은 부드럽게 남김)
w = im[..., :3].min(2) / 255; e = im[..., 3] / 255   # 가장자리의 희끗한 빛은 어두운 바탕에서 지저분해 보여 투명하게
im[..., 3] *= np.where(e < .93, 1 - np.clip((w - .5) / .35, 0, 1), 1)
col = (im[..., 3] > 60).sum(0)
W = im.shape[1]
gap = lambda c: int(W * (c - .06)) + int(np.argmin(col[int(W * (c - .06)):int(W * (c + .06))]))
cut = [0, gap(1 / 3), gap(2 / 3), W]
for k, name in enumerate(('stquake', 'stsmash', 'stthrow')):
    p = im[:, cut[k]:cut[k + 1]]; ys, xs = np.where(p[..., 3] > 60)
    o = Image.fromarray(p[max(0, ys.min() - 4):ys.max() + 5, max(0, xs.min() - 4):xs.max() + 5].astype(np.uint8), 'RGBA')
    q = o.convert('RGBa'); r = 128 / max(q.size); q = q.resize((round(q.width * r), round(q.height * r)), Image.LANCZOS).convert('RGBA')
    q.save(f'assets/img/town/sk-{name}.webp', 'WEBP', quality=93, method=6); print(name, q.size, cut[k:k + 2])
