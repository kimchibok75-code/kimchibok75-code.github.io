# 2026-11-23 워록 스킬 그림 (사용자 그림: 텍스쳐 템플릿/내 디자인/워록 *.png, 모두 검은 바탕 흰 그림)
#  흰 그림 + 투명 (게임 game-jobfx.js가 보라색으로 칠해 씀):
#   워록 마법진 → wl-circle (죽음의 손아귀 구체 밑 · 죽음의 저주 쓸 때 바닥)   워록 죽음의 손 → wl-hand (사슬 끝 손아귀)
#   워록 해골 인장 → wl-seal (저주 걸린 몬스터 머리 위)   워록 마법 효과 → wl-magic (죽음의 저주 쓸 때 솟는 어둠)
#  스킬 아이콘: 사용자 그림 '워록 죽음의 손아귀 스킬 이미지' → sk-grasp.webp · '워록 죽음의 저주 스킬 이미지' → sk-curse.webp (128px, icon2)
#   (icon()은 흰 그림으로 보라 아이콘을 만들던 예전 방식, 지금은 안 씀)
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/warlock-art.py
import os
import numpy as np
from PIL import Image, ImageFilter

SRC = os.path.join('텍스쳐 템플릿', '내 디자인')
OUT = os.path.join('assets', 'img', 'town')

def load(name):
    g = np.asarray(Image.open(os.path.join(SRC, name)).convert('L')).astype(np.float32)
    a = np.clip((g - 40) / (200 - 40), 0, 1)
    ys, xs = np.where(a > .1); pad = 8
    return a[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]

def mask(name, out, size):
    a = load(name)
    rgba = np.zeros((*a.shape, 4), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = (a * 255).astype(np.uint8)
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((size, size), Image.LANCZOS)
    img.save(os.path.join(OUT, out), 'WEBP', quality=92, method=6); print(out, img.size)

def icon(name, out):
    a = load(name); H, W = a.shape; S = max(H, W); P = int(S * .12)
    sq = np.zeros((S + 2 * P, S + 2 * P), np.float32); sq[P + (S - H) // 2:P + (S - H) // 2 + H, P + (S - W) // 2:P + (S - W) // 2 + W] = a
    N = sq.shape[0]; im = Image.fromarray((sq * 255).astype(np.uint8))
    out_ = np.asarray(im.filter(ImageFilter.MaxFilter(int(N * .025) | 1))).astype(np.float32) / 255   # 바깥 테두리
    glow = np.asarray(im.filter(ImageFilter.GaussianBlur(N * .04))).astype(np.float32) / 255 * 1.6
    yy = np.linspace(0, 1, N)[:, None]
    top, bot = np.array([.92, .78, 1.0]), np.array([.45, .22, .72])   # 위 연보라 → 아래 진보라
    fill = top[None, None] * (1 - yy[..., None]) + bot[None, None] * yy[..., None]
    rgb = np.zeros((N, N, 3), np.float32); al = np.zeros((N, N), np.float32)
    g = np.clip(glow, 0, 1) * .55; rgb += np.array([.55, .25, .9]) * g[..., None]; al = np.maximum(al, g)   # 보라 빛 무리
    o = np.clip(out_, 0, 1); rgb = rgb * (1 - o[..., None]) + np.array([.12, .05, .2]) * o[..., None]; al = np.maximum(al, o)   # 어두운 테두리
    rgb = rgb * (1 - sq[..., None]) + fill * sq[..., None]; al = np.maximum(al, sq)
    rgba = np.dstack([np.clip(rgb, 0, 1) * 255, al * 255]).astype(np.uint8)
    img = Image.fromarray(rgba, 'RGBA').resize((128, 128), Image.LANCZOS)
    img.save(os.path.join(OUT, out), 'WEBP', quality=92, method=6); print(out, img.size)

mask('워록 마법진.png', 'wl-circle.webp', 560)
mask('워록 죽음의 손.png', 'wl-hand.webp', 256)
mask('워록 해골 인장.png', 'wl-seal.webp', 192)
mask('워록 마법 효과.png', 'wl-magic.webp', 560)
# 2026-11-23 사용자가 스킬 아이콘 그림을 따로 넣음 (투명 배경 색 그림) → paladin-art.py와 같은 정리 (가장자리 번진 빛 버림)
import sys; sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import clean
def icon2(name, out):
    im = np.asarray(Image.open(os.path.join(SRC, name)).convert('RGBA')).copy()
    rgba = clean(im, im[..., 3].astype(np.float32) > 150, keep_holes=True)
    ys, xs = np.where(rgba[..., 3] > 10); pad = 4
    rgba = rgba[max(0, ys.min() - pad):ys.max() + pad, max(0, xs.min() - pad):xs.max() + pad]
    img = Image.fromarray(rgba, 'RGBA'); img.thumbnail((128, 128), Image.LANCZOS)
    img.save(os.path.join(OUT, out), 'WEBP', quality=92, method=6); print(out, img.size)
icon2('워록 죽음의 손아귀 스킬 이미지.png', 'sk-grasp.webp')
icon2('워록 죽음의 저주 스킬 이미지.png', 'sk-curse.webp')

# 2026-11-23 워록 세트 이펙트 (캐릭터 등 뒤 문양): 워록 마법진을 정사각 512 흰 그림으로 (paladin-art.py의 fx-paladin과 같은 방법)
g = np.asarray(Image.open(os.path.join(SRC, '워록 마법진.png')).convert('L')).astype(np.float32)
ys, xs = np.where(g > 60); g = g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
S2 = max(g.shape); sq = np.zeros((S2, S2), np.float32); oy, ox = (S2 - g.shape[0]) // 2, (S2 - g.shape[1]) // 2; sq[oy:oy + g.shape[0], ox:ox + g.shape[1]] = g
sq = np.pad(sq, int(S2 * .04)); al = np.clip((sq - 30) * 255 / 200, 0, 255).astype(np.uint8)
Image.fromarray(np.dstack([np.full_like(al, 255)] * 3 + [al]), 'RGBA').resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'fx-warlock.webp'), 'WEBP', quality=92, method=6); print('fx-warlock.webp')