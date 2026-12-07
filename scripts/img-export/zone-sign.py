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
fg = ndimage.binary_closing(al > 120, iterations=6)
fg = ndimage.binary_fill_holes(fg)
lab, n = ndimage.label(fg); sizes = ndimage.sum(fg, lab, range(1, n + 1))
big = sorted([i + 1 for i, s in enumerate(sizes) if s > fg.size * .02], key=lambda i: np.where(lab == i)[1].mean())
assert len(big) >= 2, f'팻말 2개를 못 찾았어요 ({len(big)})'
for name, i in zip(['sign-seamouth', 'sign-sunfarm'], big[:2]):
    m = ndimage.binary_dilation(lab == i, iterations=2)
    soft = np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)))
    out = a.copy(); out[..., 3] = np.minimum(al, soft)
    ys, xs = np.where(m); box = (max(0, xs.min() - 2), max(0, ys.min() - 2), xs.max() + 3, ys.max() + 3)
    c = Image.fromarray(out.astype(np.uint8)).crop(box); s = 420 / max(c.size)
    c = c.resize((round(c.size[0] * s), round(c.size[1] * s)), Image.LANCZOS)
    c.save(f'assets/img/town/{name}.webp', quality=94); print(name, c.size)
