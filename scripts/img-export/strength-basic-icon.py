# 2026-12-27 스트랭스 기본 스킬 아이콘 (사용자 그림: 텍스쳐 템플릿/내 디자인2/스트랭스 기본 스킬 아이콘 (…).webp, 한 판에 다섯)
#  → assets/img/town/sk-strock · stguard · stpunch · strapid · stsmite .webp (긴 쪽 128px)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/strength-basic-icon.py
import os
import numpy as np
from PIL import Image
from scipy import ndimage
im = np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '내 디자인2', '스트랭스 기본 스킬 아이콘 (돌 던지기, 근성 방어, 풍압 펀치, 순간 투척, 스매쉬).webp')).convert('RGBA')).astype(np.float32)
im[..., 3] = np.clip((im[..., 3] - 60) / (225 - 60), 0, 1) * 255   # 둘레의 흐린 번짐은 지움
W = im.shape[1]; col = (im[..., 3] > 90).sum(0)
gap = lambda c: int(W * (c - .045)) + int(np.median(np.where(col[int(W * (c - .045)):int(W * (c + .045))] == col[int(W * (c - .045)):int(W * (c + .045))].min())[0]))
cut = [0, gap(.207), gap(.385), gap(.592), gap(.782), W]
for k, name in enumerate(('strock', 'stguard', 'stpunch', 'strapid', 'stsmite')):
    p = im[:, cut[k]:cut[k + 1]]; ys, xs = np.where(p[..., 3] > 90)
    o = Image.fromarray(p[ys.min():ys.max() + 1, xs.min():xs.max() + 1].astype(np.uint8), 'RGBA')
    # 다른 기본 스킬 아이콘처럼 둥근 검은 외곽선 (그림 긴 쪽의 약 5%)
    R = round(max(o.size) * .05); c = Image.new('RGBA', (o.width + R * 2 + 4, o.height + R * 2 + 4)); c.paste(o, (R + 2, R + 2))
    m = np.asarray(c.split()[3]) > 110; d = ndimage.distance_transform_edt(~m); line = np.clip(R + .5 - d, 0, 1)
    y = np.asarray(c).astype(np.float32); k = y[..., 3:] / 255; y[..., :3] = np.where(m[..., None], y[..., :3] * k + np.array([255, 226, 122]) * (1 - k), y[..., :3]); y[..., 3] = np.where(m, 255, y[..., 3]); c = Image.fromarray(y.astype(np.uint8), 'RGBA')   # 안쪽의 흐린 빛은 노란빛으로 메움 (검은 선이 비쳐 얼룩지지 않게)
    b = np.zeros((*m.shape, 4), np.uint8); b[..., :3] = (32, 38, 50); b[..., 3] = (line * 255).astype(np.uint8)
    o = Image.alpha_composite(Image.fromarray(b, 'RGBA'), c)
    q = o.convert('RGBa'); r = 128 / max(q.size); q = q.resize((round(q.width * r), round(q.height * r)), Image.LANCZOS).convert('RGBA')
    q.save(f'assets/img/town/sk-{name}.webp', 'WEBP', quality=93, method=6); print(name, q.size)
