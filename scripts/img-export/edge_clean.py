# 2026-11-22 잘라 낸 그림의 외곽선 다듬기 (weapon-art.py · armor-art.py가 같이 씀)
# 1) 작은 부스러기·작은 구멍 없애기  2) 경계를 부드럽게 (계단 모양 없앰)
# 3) 가장자리 색 정리: 원본의 흐린 빛이 묻은 테두리 색을 안쪽 색으로 바꿈  4) 알파는 살짝 흐려 매끈하게
import numpy as np
from PIL import Image, ImageFilter
from collections import deque

def _label(m):
    h, w = m.shape; lab = np.zeros((h, w), np.int32); n = 0
    for y0, x0 in zip(*np.where(m)):
        if lab[y0, x0]: continue
        n += 1; q = deque([(y0, x0)]); lab[y0, x0] = n
        while q:
            y, x = q.popleft()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; q.append((ny, nx))
    return lab, n

def _blur(a, r):   # 가우스 흐림 (numpy, 가로·세로 따로)
    k = int(r * 3 + .5); x = np.arange(-k, k + 1); g = np.exp(-x * x / (2 * r * r)); g /= g.sum()
    a = a.astype(np.float32); p = np.pad(a, k, mode='edge')
    h = sum(g[i] * p[:, i:i + a.shape[1]] for i in range(2 * k + 1))
    return sum(g[i] * h[i:i + a.shape[0], :] for i in range(2 * k + 1))

def clean(rgba, m, keep_holes=False, smooth=2.0, band=3):
    """rgba: HxWx4 uint8, m: HxW bool (자를 모양). 돌려줌: 다듬은 HxWx4 uint8 (모양 밖은 투명)"""
    m = m.copy()
    lab, n = _label(m)
    if n:
        sz = np.bincount(lab.ravel()); sz[0] = 0; big = sz.max()
        m = np.isin(lab, np.where(sz >= max(80, big * .01))[0]) & m   # 부스러기 없애기
    if not keep_holes:   # 작은 구멍 메우기 (바깥과 이어지지 않은 빈칸 중 작은 것)
        hl, hn = _label(~m)
        if hn:
            edge = set(np.unique(np.concatenate([hl[0], hl[-1], hl[:, 0], hl[:, -1]])))
            hs = np.bincount(hl.ravel())
            for k in range(1, hn + 1):
                if k not in edge and hs[k] < m.sum() * .004: m |= hl == k
    ms = _blur(m * 255., smooth) > 127.5   # 부드러운 경계
    core = np.asarray(Image.fromarray(ms.astype(np.uint8) * 255).filter(ImageFilter.MinFilter(band * 2 + 1))) > 0
    rgb = rgba[:, :, :3].astype(np.float32); out = rgb.copy()
    w = core.astype(np.float32); acc = rgb * w[..., None]; ww = w.copy()
    for r in (2, 4, 8):   # 안쪽 색을 바깥으로 번지게 해서 가장자리 색으로 씀
        sw = _blur(w, r); sa = np.stack([_blur(acc[..., c], r) for c in range(3)], -1)
        fill = (ww == 0) & (sw > 1e-4)
        out[fill] = sa[fill] / sw[fill][:, None]; ww = np.where(fill, 1, ww)
    out[core] = rgb[core]
    alpha = np.clip(_blur(ms * 255., .7), 0, 255)
    res = np.zeros_like(rgba); res[..., :3] = np.clip(out, 0, 255).astype(np.uint8); res[..., 3] = alpha.astype(np.uint8)
    res[res[..., 3] == 0] = 0
    return res
