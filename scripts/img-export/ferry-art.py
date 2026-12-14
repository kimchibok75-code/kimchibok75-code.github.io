# 2026-12-14 사용자 그림: 새 나룻배 (텍스쳐 템플릿/내 디자인3/나룻배.webp, 왼쪽 = 세로 · 오른쪽 = 가로) + 랜턴 빛 자리 (나룻배 빛.png 빨강)
# → assets/img/town/ferry-v.webp · ferry-h.webp + win-ferry-v.webp · win-ferry-h.webp (같은 크기 흰 마스크)
# 원본 바탕에 옅은 얼룩 · 제미나이 별이 있어서 가장 큰 덩어리(배)만 남김. 찍히는 top = 배 몸통 위 끝까지 비율 (가로 배 장대 · 랜턴 몫, game.html FERRY_TOP)
import json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
D = '텍스쳐 템플릿/내 디자인3/'
a = np.array(Image.open(D + '나룻배.webp').convert('RGBA')); mk = np.array(Image.open(D + '나룻배 빛.png').convert('RGBA')).astype(np.float32)
r, g, b = mk[..., 0], mk[..., 1], mk[..., 2]; mv = np.clip(((r - np.maximum(g, b)) - 60) / 120, 0, 1) * (r > 140) * (mk[..., 3] > 100)
out = {}
for key, (x0, x1), W in [('ferry-v', (0, 410), 393), ('ferry-h', (410, 1152), 837)]:
    A = a[:, x0:x1].copy(); M = mv[:, x0:x1]
    lab, n = ndimage.label(A[..., 3] > 128); big = np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))) + 1
    keep = ndimage.binary_dilation(ndimage.binary_fill_holes(lab == big), iterations=2)
    A[..., 3] = np.where(keep, A[..., 3], 0)
    ys, xs = np.where(A[..., 3] > 16); y0, y1, xa, xb = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    im = Image.fromarray(A[y0:y1, xa:xb]); h = round(W * im.height / im.width); im = im.resize((W, h), Image.LANCZOS)
    im.save(f'assets/img/town/{key}.webp', quality=92, method=6)
    ma = Image.fromarray((M[y0:y1, xa:xb] * 255).astype(np.uint8)).resize((W, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.6))
    o = Image.new('RGBA', (W, h), (255, 255, 255, 0)); o.putalpha(ma); o.save(f'assets/img/town/win-{key}.webp', lossless=True)
    # 몸통 위 끝: 가로로 그림 폭의 60% 넘게 칠해진 첫 줄
    rows = (A[y0:y1, xa:xb, 3] > 128).sum(1); top = next(i for i, v in enumerate(rows) if v > (xb - xa) * .6) / (y1 - y0)
    out[key] = {'w': W, 'h': h, 'top': round(top, 4)}
print(json.dumps(out))
