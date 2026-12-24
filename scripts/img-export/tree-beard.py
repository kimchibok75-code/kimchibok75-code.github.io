# 🎄 트리 수염 (2026-12-25 사용자 그림): 뇌절 수염(ac-b8, 고른 수염 색 그대로) 위에 전구 줄을 두름
#   원본 '트리 수염 전구.png'(줄) + '트리 수염 예시.webp'(맨 아래 늘어진 전구만) → ac-b9(줄 + 꺼진 전구) · ac-b9on(켜진 전구 + 빛). 켜고 끄기는 game.html treeLights가 전구마다 따로
#   PYTHONUTF8=1 python scripts/img-export/tree-beard.py  → 찍힌 TREE_L을 game.html에
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = '텍스쳐 템플릿/내 디자인3/'; a = np.array(Image.open(D + '트리 수염 전구.png').convert('RGBA')).astype(float); e = np.array(Image.open(D + '트리 수염 예시.webp').convert('RGBA')).astype(float); H, W = a.shape[:2]
# 예시의 맨 아래 늘어진 것: 수염(회색) 밖에서 이어진 덩어리
g = e[..., :3]; sat = g.max(2) - g.min(2); gray = (e[..., 3] > 60) & (sat < 26) & (g.mean(2) > 120); body = nd.binary_fill_holes(nd.binary_opening(gray, iterations=3)); yy, xx = np.mgrid[0:H, 0:W]
low = (e[..., 3] > 0) & ~nd.binary_dilation(body, iterations=2) & (yy > 775); lb, n = nd.label(nd.binary_dilation(low, iterations=2))
for k in range(1, n + 1):
    m = (lb == k) & low
    if (m & (sat > 90)).sum() > 150: a[m] = e[m]
# 전구 · 줄이 아닌 덩어리(그림 AI의 별 표시)는 지움
sat = a[..., :3].max(2) - a[..., :3].min(2); lb, n = nd.label(a[..., 3] > 0)
for k in range(1, n + 1):
    m = lb == k
    if (m & (sat > 60)).sum() < 30 and a[..., :3][m].mean() > 120: a[m] = 0
rgb, al = a[..., :3], a[..., 3]; sat = rgb.max(2) - rgb.min(2); v = rgb.max(2)
# 전구 유리 = 진하고 밝은 색 덩어리 (줄 · 꼭지는 어두운 초록)
core = (al > 215) & (sat > 70) & (v > 135); lb, n = nd.label(nd.binary_closing(core, iterations=2)); B = []
for k in range(1, n + 1):
    m = nd.binary_fill_holes(lb == k)
    if m.sum() > 200: B.append(m)
glass = np.zeros((H, W), int)
for i, m in enumerate(B): glass[nd.binary_dilation(m, iterations=2) & (al > 90) & (v > 118)] = i + 1
dark = (v < 118) & (al > 40); near = nd.distance_transform_edt(glass == 0, return_indices=True); own = glass[near[1][0], near[1][1]]
halo = (al > 0) & (glass == 0) & ~nd.binary_dilation(dark, iterations=1) & (near[0] < 34)   # 둘레 빛
off = a.copy(); off[halo] = 0; G = glass > 0; L = rgb.mean(2, keepdims=True); hue = rgb / np.maximum(v, 1)[..., None]; c = np.zeros_like(rgb)
for i in range(len(B)):
    m = glass == i + 1; q = m & (sat > 90); mean = np.median(rgb[q], 0); c[m] = mean * .34 + 12
shade = np.clip((L - 90) / 165, 0, 1); off[..., :3] = np.where(G[..., None], c * (.72 + .55 * shade) + 34 * np.clip(shade - .75, 0, 1) * 4 * .5, off[..., :3])
on = np.zeros_like(a); on[G | halo] = a[G | halo]
out = []
for i in range(len(B)):
    m = (own == i + 1) & (G | halo); y, x = np.where(m); gy, gx = np.where(glass == i + 1); mean = np.median(rgb[(glass == i + 1) & (sat > 90)], 0).astype(int); out.append([x.min(), y.min(), x.max() + 1, y.max() + 1, gx.mean(), gy.mean(), *mean])
over = 0
for i, p in enumerate(out):   # 네모 안에 남의 유리가 들어오면 그만큼 줄임
    for j in range(len(out)):
        if i != j and (glass[p[1]:p[3], p[0]:p[2]] == j + 1).any(): over += 1
S = 640 / W; sz = (640, round(H * S))
for n_, im in (('ac-b9', off), ('ac-b9on', on)):
    q = im.copy(); q[..., :3] *= q[..., 3:] / 255; z = np.dstack([np.array(Image.fromarray(q[..., k].astype('float32')).resize(sz, Image.LANCZOS)) for k in range(4)]); z = np.clip(z, 0, 255); z[..., :3] = np.where(z[..., 3:] > 0, np.clip(z[..., :3] * 255 / np.maximum(z[..., 3:], 1), 0, 255), 0); Image.fromarray(z.astype('uint8'), 'RGBA').save(f'assets/img/town/{n_}.webp', quality=93, method=6)
print('전구', len(out), '· 네모 겹침', over, '· 크기', sz)
def kind(r, g, b): return 3 if b > max(r, g) else 2 if g > r else 0 if g < 110 else 1   # 0 빨강 · 1 노랑/주황 · 2 초록 · 3 파랑
print('TREE_L', '[' + ', '.join('[' + ', '.join([*(str(int(round(t * S))) for t in p[:6]), str(kind(*p[6:]))]) + ']' for p in out) + ']')
