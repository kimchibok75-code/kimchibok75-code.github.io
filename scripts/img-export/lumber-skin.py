# 2026-11-23 벌목왕 스킨: 사용자가 한 판(내 디자인/스킨_벌목왕.png)에 6부위를 그림 (bingo-skin.py와 같은 방법)
# 부위마다 잘라 은은한 빛(옅은 알파)을 지우고, 비스듬한 도끼·활은 세워서(활은 줄이 왼쪽이 되게 뒤집음) → 사이버 전사 템플릿 그림 자리에 맞춰
# 텍스쳐 템플릿/char·weapon/*_guide_벌목왕.png 를 만듦. 그다음 town-art.py의 tpl_set('벌목왕', 'lk2')이 게임 그림으로 바꿈
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/lumber-skin.py
import os
import numpy as np
from PIL import Image

SRC = '텍스쳐 템플릿/내 디자인/스킨_벌목왕.png'; TPL = '텍스쳐 템플릿'; REF = '사이버전사'; TAG = '벌목왕'
CUT = 120   # 이 값보다 옅은 알파(빛 번짐)는 지움
sheet = np.asarray(Image.open(SRC).convert('RGBA')).copy()
# (이름, 판에서 자리, 넣을 틀, 맞추는 방법, 크기 배율, 돌리기(반시계 도), 좌우 뒤집기)
PARTS = [
    ('hat', (30, 30, 485, 485), 'char/hat_guide', 'bottom', 1.3, 0, False),   # 2026-11-23 사용자: 모자 크게
    ('suit', (498, 30, 1020, 490), 'char/suit-front_guide', 'center', 1.0, 0, False),
    ('eyes', (1025, 190, 1505, 400), 'char/eyes_guide', 'center', 1.18, 0, False),   # 2026-11-23 사용자: 눈 크게 → 살짝 줄임
    ('sword', (70, 495, 480, 1000), 'weapon/sword_guide', 'center', 1.0, 27, True),   # 도끼: 손잡이가 아래로 서게 (2026-11-23 사용자: 방향 반대 → 좌우 뒤집음)
    ('bow', (528, 500, 972, 1008), 'weapon/bow_guide', 'center', 1.0, 27, True),      # 활: 세우고 줄이 왼쪽으로
    ('staff', (1118, 465, 1458, 1008), 'weapon/staff_guide', 'center', 1.0, 0, False),
]
def bbox(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
for n, (x0, y0, x1, y1), dst, how, grow, rot, flip in PARTS:
    p = sheet[y0:y1, x0:x1].copy()
    p[p[:, :, 3] < CUT] = 0; p[:, :, 3] = np.where(p[:, :, 3] > 0, 255, 0)
    bx = bbox(p[:, :, 3]); p = p[bx[1]:bx[3], bx[0]:bx[2]]
    im = Image.fromarray(p, 'RGBA')
    if rot: im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    a = np.asarray(im).copy(); bx = bbox(a[:, :, 3], 60); im = Image.fromarray(a[bx[1]:bx[3], bx[0]:bx[2]], 'RGBA')
    ref = Image.open(os.path.join(TPL, f'{dst}_{REF}.png')).convert('RGBA'); W, H = ref.size
    rx0, ry0, rx1, ry1 = bbox(np.asarray(ref)[:, :, 3], 140); rw, rh = (rx1 - rx0) * grow, (ry1 - ry0) * grow
    sc = min(rw / im.width, rh / im.height); im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
    a = np.asarray(im).copy(); a[:, :, 3] = np.where(a[:, :, 3] > 127, 255, 0); a[a[:, :, 3] == 0] = 0; im = Image.fromarray(a, 'RGBA')
    cx = (rx0 + rx1) / 2; px = round(cx - im.width / 2)
    py = round(ry1 - im.height) if how == 'bottom' else round((ry0 + ry1) / 2 - im.height / 2)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(im, (px, py))
    out.save(os.path.join(TPL, f'{dst}_{TAG}.png'))
    print(n, im.size, (px, py))
