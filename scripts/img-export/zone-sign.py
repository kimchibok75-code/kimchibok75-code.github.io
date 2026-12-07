# 2026-12-07 새 개인 구역 팻말 2개 (왼쪽 = 강과 바다가 만나는 곳, 오른쪽 = 따듯한 햇살이 비추는 밭)
# 원본: 텍스쳐 템플릿/내 디자인2/팻말 바다 밭.png → assets/img/town/sign-seamouth.webp · sign-sunfarm.webp
# 실행: PYTHONUTF8=1 python scripts/img-export/zone-sign.py
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage
src = '텍스쳐 템플릿/내 디자인2/팻말 바다 밭.png'
im = Image.open(src).convert('RGBA'); a = np.array(im).astype(int)
al = a[..., 3]
if al.min() > 200:   # 바탕이 흰색이면 가장자리에서 이어진 흰 곳을 지움
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    wh = (np.minimum(np.minimum(r, g), b) > 236)
    lab, n = ndimage.label(wh); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    al = np.where(np.isin(lab, list(edge)), 0, 255)
# 두 팻말 사이 빈 세로줄에서 나눔 (해의 햇살처럼 떨어진 작은 조각도 그 팻말에 같이 들어가게)
col = (al > 60).sum(0); W = al.shape[1]; mid = W // 4 + int(np.argmin(col[W // 4: W * 3 // 4]))
for name, (x0, x1) in zip(['sign-seamouth', 'sign-sunfarm'], [(0, mid), (mid, W)]):
    sub = a[:, x0:x1].copy(); sa = np.where(al[:, x0:x1] > 8, al[:, x0:x1], 0); sub[..., 3] = sa
    ys, xs = np.where(sa > 60); box = (max(0, xs.min() - 3), max(0, ys.min() - 3), xs.max() + 4, ys.max() + 4)
    c = Image.fromarray(sub.astype(np.uint8)).crop(box); s = 420 / max(c.size)
    c = c.resize((round(c.size[0] * s), round(c.size[1] * s)), Image.LANCZOS)
    c.save(f'assets/img/town/{name}.webp', quality=94); print(name, c.size, 'cut at', mid)
