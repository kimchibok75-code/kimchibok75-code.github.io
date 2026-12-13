# 2026-12-13 사용자 그림: 무한의 탑 한 층 → assets/img/town/tw-floor.webp (바깥 검은 외곽선)
# 원본 텍스쳐 템플릿/내 디자인3/무한의 탑 층.webp (배경 투명). 오른쪽 아래 반짝이 표시 같은 떨어진 작은 조각은 지움
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
SRC = '텍스쳐 템플릿/내 디자인3/무한의 탑 층.webp'; W = 720; OUT = 9
a = np.array(Image.open(SRC).convert('RGBA'))
m = a[..., 3] > 24
lab, n = ndimage.label(ndimage.binary_closing(m, iterations=3))
sz = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)); big = np.argmax(sz) + 1
keep = ndimage.binary_dilation(lab == big, iterations=2) & m
a[..., 3] = np.where(keep, a[..., 3], 0)
ys, xs = np.where(keep); P = OUT + 4
a = a[max(0, ys.min() - P):ys.max() + P, max(0, xs.min() - P):xs.max() + P]
al = ndimage.binary_fill_holes(a[..., 3] > 24)
ring = ndimage.binary_dilation(al, iterations=OUT)
edge = Image.fromarray((ring * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
base = Image.new('RGBA', (a.shape[1], a.shape[0]), (30, 24, 28, 0)); base.putalpha(edge)
base.alpha_composite(Image.fromarray(a))
w, h = base.size; base = base.resize((W, round(h * W / w)), Image.LANCZOS)
base.save('assets/img/town/tw-floor.webp', quality=92, method=6)
print(base.size, round(base.size[0] / base.size[1], 3))
