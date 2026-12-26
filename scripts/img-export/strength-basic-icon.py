# 2026-12-27 스트랭스 기본 스킬 아이콘 (사용자 그림: 텍스쳐 템플릿/내 디자인2/스트랭스 기본 스킬 아이콘 (…).webp, 한 판에 다섯)
#  → assets/img/town/sk-strock · stguard · stpunch · strapid · stsmite .webp (긴 쪽 128px)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/strength-basic-icon.py
import os
import numpy as np
from PIL import Image
im = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인2', '스트랭스 기본 스킬 아이콘 (돌 던지기, 근성 방어, 풍압 펀치, 순간 투척, 스매쉬).webp')).convert('RGBA')).astype(np.float32)
im[..., 3] = np.clip((im[..., 3] - 60) / (225 - 60), 0, 1) * 255   # 둘레의 흐린 번짐은 지움
w = im[..., :3].min(2) / 255; e = im[..., 3] / 255; im[..., 3] *= np.where(e < .93, 1 - np.clip((w - .6) / .3, 0, 1), 1)   # 희끗한 번짐 투명하게
W = im.shape[1]; col = (im[..., 3] > 90).sum(0)
gap = lambda c: int(W * (c - .045)) + int(np.median(np.where(col[int(W * (c - .045)):int(W * (c + .045))] == col[int(W * (c - .045)):int(W * (c + .045))].min())[0]))
cut = [0, gap(.207), gap(.385), gap(.592), gap(.782), W]
for k, name in enumerate(('strock', 'stguard', 'stpunch', 'strapid', 'stsmite')):
    p = im[:, cut[k]:cut[k + 1]]; ys, xs = np.where(p[..., 3] > 90)
    o = Image.fromarray(p[max(0, ys.min() - 3):ys.max() + 4, max(0, xs.min() - 3):xs.max() + 4].astype(np.uint8), 'RGBA')
    q = o.convert('RGBa'); r = 128 / max(q.size); q = q.resize((round(q.width * r), round(q.height * r)), Image.LANCZOS).convert('RGBA')
    q.save(f'assets/img/town/sk-{name}.webp', 'WEBP', quality=93, method=6); print(name, q.size, cut[k:k + 2], '사이', int(col[cut[k]]))
