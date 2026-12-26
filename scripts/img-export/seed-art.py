# 2026-12-26 씨앗 3종: 사용자 그림 한 판(과일 · 곡물 · 채소, 왼쪽부터) → 바탕 지우고 특수 비료와 같은 검은 외곽선 → item-lure_seed_*.webp (원본 PNG는 재료 폴더에도)
#   PYTHONUTF8=1 python scripts/img-export/seed-art.py
import numpy as np
from PIL import Image, ImageFilter
from collections import deque
im = Image.open('텍스쳐 템플릿/생활/과일 씨앗, 곡물 씨앗, 채소 씨앗.webp').convert('RGBA'); a = np.array(im).astype(int); print(im.size, a[..., 3].min())
if a[..., 3].min() > 200:   # 흰 바탕: 가장자리에서 이어진 흰색만 투명하게
    near = (a[..., :3].min(2) > 236); H, W = near.shape; bg = np.zeros((H, W), bool); q = deque([(y, x) for y in range(H) for x in (0, W - 1)] + [(y, x) for x in range(W) for y in (0, H - 1)])
    while q:
        y, x = q.popleft()
        if 0 <= y < H and 0 <= x < W and near[y, x] and not bg[y, x]: bg[y, x] = True; q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    m = Image.fromarray(np.where(bg, 0, 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); a[..., 3] = np.array(m); im = Image.fromarray(a.astype('uint8'))
al = a[..., 3] > 128; cols = np.where(al.sum(0) > 6)[0]; runs = []; s = p = cols[0]
for x in cols[1:]:
    if x - p > 20: runs.append((s, p)); s = x
    p = x
runs.append((s, p)); runs = [r for r in runs if r[1] - r[0] > 200]; print(runs); assert len(runs) == 3
for key, (x0, x1) in zip(['fruit', 'grain', 'veg'], runs):
    k = im.crop((x0, 0, x1 + 1, im.height)); mk = Image.fromarray(((np.array(k)[..., 3] > 60) * 255).astype('uint8')); k = k.crop(mk.getbbox())
    R = 4; big = 232 * R; f = big / max(k.size); k = k.resize((round(k.width * f), round(k.height * f)), Image.LANCZOS)
    c = Image.new('RGBA', (256 * R, 256 * R)); c.alpha_composite(k, ((256 * R - k.width) // 2, (256 * R - k.height) // 2))
    h = c.split()[3].point(lambda v: 255 if v > 110 else 0)
    ol = h.filter(ImageFilter.GaussianBlur(8 * R / 2)).point(lambda v: 255 if v > 6 else 0).filter(ImageFilter.GaussianBlur(1.5))
    o = Image.new('RGBA', c.size, (20, 18, 16, 0)); o.putalpha(ol); o.alpha_composite(c); o = o.resize((256, 256), Image.LANCZOS)
    o.save(f'텍스쳐 템플릿/생활/재료/item-lure_seed_{key}.png'); o.save(f'assets/img/town/item-lure_seed_{key}.webp', quality=92, method=6)
