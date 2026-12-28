# 2026-12-24 사용자: 가방 소모품 그림마다 검은 선이 없거나 두께가 제각각 → 원래 선을 벗기고 같은 크기 · 같은 두께로 다시 그림
#   assets/img/town/<이름>.webp → cs-<이름>.webp (256×256, 재료 그림 item-*과 같은 두께). 화면은 game.html CSI에 있는 이름만 cs-를 씀
#   새 소모품 그림을 넣으면 N에 이름을 더하고 다시 돌린 뒤 CSI에도. 쿠폰 원본: 쿠폰/퍼센트 표기/*.png
# 실행: PYTHONUTF8=1 python scripts/img-export/bag-icons.py [이름 …]
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label
D = os.path.join('assets', 'img', 'town'); S = 4; W = 256; FIT = 230; T = 10; INK = (20, 20, 22)   # S배로 그린 뒤 줄임, FIT = 선까지 넣은 긴 쪽, T = 선 두께
N = {'gdg-ticket': 1, 'ldg-ticket': 1, 'gus': 1, 'item-pet_gt': 1, 'ic-pet_st': 1, 'tw-rtk': 1, 'tw-ticket': 1,   # 1 = 그림에 검은 선이 있음 (벗기고 다시)
     'bingocoin': 0, 'shard': 0, 'rs1': 0, 'rs2': 0, 'rs3': 0, 'ev-cexp': 0, 'ev-cgold': 0, 'ev-cexp2': 0, 'ev-cgold2': 0, 'ev-lbox': 0, 'ev-pbox': 0, 'ev-lgfish': 0, 'ev-lgcrop': 0, 'snt-hat': 0}
def main_parts(p, k=.004):   # 부스러기 지움
    lab, _ = _label(p[:, :, 3] > 90); sz = np.bincount(lab.ravel()); sz[0] = 0; ok = (sz > sz.max() * k)[lab]
    for _ in range(3): ok = ok | np.roll(ok, 1, 0) | np.roll(ok, -1, 0) | np.roll(ok, 1, 1) | np.roll(ok, -1, 1)
    q = p.copy(); q[~ok] = 0; return q
def coupons():   # 2026-12-28 쿠폰 4장 (+50% · +100% 표기, 사용자 그림) → 선 없는 그대로 512px
    for k, n in (('ev-cexp', '경험치 +50%'), ('ev-cgold', '골드 +50%'), ('ev-cexp2', '경험치 +100%'), ('ev-cgold2', '골드 +100%')):
        i = Image.fromarray(main_parts(np.asarray(Image.open(os.path.join('텍스쳐 템플릿', '쿠폰', '퍼센트 표기', n + ' 쿠폰.png')).convert('RGBA')), .05))
        i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); i.thumbnail((512, 512), Image.LANCZOS); i.save(os.path.join(D, k + '.webp'), 'WEBP', quality=93, method=6); print(k, i.size)
def dil(m, r):   # 둥글게 넓히기 (선)
    out = m.copy(); n = 48
    for q in range(n):
        t = q / n * 2 * np.pi; out |= np.roll(np.roll(m, round(np.sin(t) * r), 0), round(np.cos(t) * r), 1)
    for q in range(n):
        t = q / n * 2 * np.pi; out |= np.roll(np.roll(m, round(np.sin(t) * r / 2), 0), round(np.cos(t) * r / 2), 1)
    return out
def peel(p):   # 바깥에서 이어진 검은 테두리만 벗김
    p = p.copy(); dark = p[:, :, :3].max(2) < 78; al = p[:, :, 3] > 60; out = ~al
    for _ in range(max(p.shape[:2]) // 14):
        g = np.zeros_like(out); g[1:] |= out[:-1]; g[:-1] |= out[1:]; g[:, 1:] |= out[:, :-1]; g[:, :-1] |= out[:, 1:]; g[0] = g[-1] = True; g[:, 0] = g[:, -1] = True
        new = g & ~out & dark
        if not new.any(): break
        out |= new
    p[out] = 0; return main_parts(p, .01)
if len(sys.argv) < 2 or any(a.startswith('ev-c') for a in sys.argv[1:]): coupons()
for k, ink in N.items():
    if sys.argv[1:] and k not in sys.argv[1:]: continue   # 이름을 주면 그것만 다시
    p = np.asarray(Image.open(os.path.join(D, k + '.webp')).convert('RGBA')); p = np.pad(p, ((2, 2), (2, 2), (0, 0))); p = peel(p) if ink else main_parts(p)
    i = Image.fromarray(p); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 90 else 0).getbbox()); r = (FIT - 2 * T) * S / max(i.size); pm = np.asarray(i).astype(np.float32); pm[:, :, :3] *= pm[:, :, 3:] / 255
    w, h = round(i.width * r), round(i.height * r); f = np.dstack([np.asarray(Image.fromarray(pm[:, :, c]).resize((w, h), Image.LANCZOS)) for c in range(4)]).clip(0, 255)
    C = np.zeros((W * S, W * S, 4), np.float32); x, y = (W * S - w) // 2, (W * S - h) // 2; C[y:y + h, x:x + w] = f
    m = dil(C[:, :, 3] > 110, T * S).astype(np.float32)[:, :, None]; a = C[:, :, 3:] / 255; rgb = C[:, :, :3] + np.array(INK, np.float32) * m * (1 - a); al = np.maximum(m, a) * 255
    o = np.dstack([np.asarray(Image.fromarray(c).resize((W, W), Image.BOX)) for c in [*(rgb[:, :, j] * (al[:, :, 0] > 0) for j in range(3)), al[:, :, 0]]]); A = o[:, :, 3:]
    o[:, :, :3] = np.where(A > 1, o[:, :, :3] * 255 / np.maximum(A, 1), 0)
    Image.fromarray(o.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(D, 'cs-' + k + '.webp'), 'WEBP', quality=92, method=6)
print(len(N), '장')
