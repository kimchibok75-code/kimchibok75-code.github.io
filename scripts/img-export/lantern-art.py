# 2026-12-14 사용자 그림: 마을 랜턴 (텍스쳐 템플릿/내 디자인3/랜턴.webp) + 빛 나는 곳 마스킹 (랜턴 불빛.png 빨강)
# → assets/img/town/lantern.webp (그림, 빈 곳 잘라 냄) + win-lantern.webp (같은 자리 · 같은 크기 흰색 마스크, game.html LIT_WMASK)
import numpy as np
from PIL import Image, ImageFilter
D = '텍스쳐 템플릿/내 디자인3/'
im = Image.open(D + '랜턴.webp').convert('RGBA'); mk = Image.open(D + '랜턴 불빛.png').convert('RGBA')
a = np.array(im); ys, xs = np.where(a[..., 3] > 16); box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
W = 300; im = im.crop(box); h = round(W * im.height / im.width); im = im.resize((W, h), Image.LANCZOS)
im.save('assets/img/town/lantern.webp', quality=92, method=6)
m = np.array(mk).astype(np.float32); r, g, b, al = m[..., 0], m[..., 1], m[..., 2], m[..., 3]
v = np.clip(((r - np.maximum(g, b)) - 60) / 120, 0, 1) * (r > 140) * (al > 100)
ma = Image.fromarray((v * 255).astype(np.uint8)).crop(box).resize((W, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6))
o = Image.new('RGBA', (W, h), (255, 255, 255, 0)); o.putalpha(ma); o.save('assets/img/town/win-lantern.webp', lossless=True)
print(W, h)
