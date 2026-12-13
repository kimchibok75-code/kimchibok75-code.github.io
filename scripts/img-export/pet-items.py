# 2026-12-13 사용자 그림: 펫 용품 9개 한 판 (3×3, 텍스쳐 템플릿/내 디자인3/펫 용품.webp)
#   순서: 쿠키 · 육포 · 정식 / 공 · 삑삑이 · 샴푸 / 목걸이 · 외형 뽑기권 · 외형 선택권
#   → 칸마다 잘라 바깥 진한 외곽선을 넣어 assets/img/town/item-<id>.webp (제작 · 가방) + ic-<키>.webp (이모지 자리)
#   실행: PYTHONUTF8=1 python scripts/img-export/pet-items.py
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
SRC = '텍스쳐 템플릿/내 디자인3/펫 용품.webp'
NAMES = [['pet_cookie', 'pet_cookie'], ['pet_jerky', 'pet_bacon'], ['pet_feast', 'pet_bento'],
         ['pet_ball', 'pet_ball'], ['pet_squeak', 'pet_chick'], ['pet_shampoo', 'pet_lotion'],
         ['pet_neck', 'pet_beads'], ['pet_gt', 'pet_ticket'], [None, 'pet_st']]
S = 192   # 저장 크기
im = Image.open(SRC).convert('RGBA'); W, H = im.size
wm = np.array(im); lb, nb = ndimage.label(wm[..., 3] > 24)   # 오른쪽 아래 반짝이 표시(그림 만든 도구 표시)만 지움 = 떨어져 있는 작은 덩어리 중 (860, 860)보다 아래 오른쪽
for k, sl in enumerate(ndimage.find_objects(lb)):
    if sl[0].start > 860 and sl[1].start > 860 and (lb[sl] == k + 1).sum() < 3000: wm[..., 3][lb == k + 1] = 0
im = Image.fromarray(wm)
for i, (item, ic) in enumerate(NAMES):
    cx, cy = i % 3, i // 3
    cell = im.crop((cx * W // 3, cy * H // 3, (cx + 1) * W // 3, (cy + 1) * H // 3))
    a = np.array(cell)[..., 3]; a[a < 24] = 0
    lab, n = ndimage.label(a > 0); sizes = ndimage.sum(a > 0, lab, range(1, n + 1))
    keep = np.isin(lab, [k + 1 for k, s in enumerate(sizes) if s > 40])   # 부스러기 지움
    arr = np.array(cell); arr[..., 3] = np.where(keep, arr[..., 3], 0); cell = Image.fromarray(arr)
    cell = cell.crop(cell.getbbox())
    pad = 24; big = Image.new('RGBA', (cell.width + pad * 2, cell.height + pad * 2), (0, 0, 0, 0)); big.alpha_composite(cell, (pad, pad))
    m = np.array(big)[..., 3] > 60
    r = max(6, round(max(cell.size) * .045))
    ring = ndimage.binary_dilation(m, structure=ndimage.generate_binary_structure(2, 1), iterations=r)
    ring = ndimage.binary_closing(ring, iterations=2)
    edge = Image.fromarray((ring * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.new('RGBA', big.size, (30, 24, 28, 0)); out.putalpha(edge); out.alpha_composite(big)
    out = out.crop(out.getbbox()); s = S / max(out.size)
    out = out.resize((max(1, round(out.width * s)), max(1, round(out.height * s))), Image.LANCZOS)
    can = Image.new('RGBA', (S, S), (0, 0, 0, 0)); can.alpha_composite(out, ((S - out.width) // 2, (S - out.height) // 2))
    if item: can.save(f'assets/img/town/item-{item}.webp', quality=92, method=6)
    can.save(f'assets/img/town/ic-{ic}.webp', quality=92, method=6)
print('ok')
