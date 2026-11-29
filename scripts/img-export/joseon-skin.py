# 2026-11-29 이벤트 상점 새 세트: 조선 왕 · 왕비 · 장군 · 선비 (shop-skin2.py와 같은 방법)
# 원본 텍스쳐 템플릿/내 디자인2/스킨 왕 · 왕비 · 장군 · 선비.png → 텍스쳐 템플릿/char·weapon/*_guide_<이름>.png → assets/img/town/<앞글자>-<부위>.webp + meta.json
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/joseon-skin.py
import ast, json, os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
import sys; sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label

TPL = '텍스쳐 템플릿'; REF = '사이버전사'; CUT = 120
SETS = [   # (원본, 이름, 앞글자, 부위들: (부위, 판에서 자리, 틀, 맞추는 방법, 크기 배율, 돌리기(반시계 도), 좌우 뒤집기)). 활은 줄이 오른쪽이라 모두 뒤집기
    ('스킨 왕.png', '조선왕', 'jk', [
        ('hat', (90, 5, 525, 452), 'char/hat_guide', 'bottom', 1.25, 0, False),
        ('suit', (565, 25, 1005, 445), 'char/suit-front_guide', 'center', 1.0, 0, False),
        ('eyes', (1045, 165, 1465, 325), 'char/eyes_guide', 'center', 1.1, 0, False),
        ('sword', (180, 448, 440, 1008), 'weapon/sword_guide', 'center', 1.0, 180, False),   # 손잡이가 아래로 (2026-11-29 거꾸로 들고 있었음)
        ('bow', (635, 460, 885, 1008), 'weapon/bow_guide', 'center', 1.0, 0, True),
        ('staff', (1090, 440, 1400, 990), 'weapon/staff_guide', 'center', 1.0, 0, False),
    ]),
    ('스킨 왕비.png', '조선왕비', 'jq', [
        ('hat', (20, 0, 565, 455), 'char/hat_guide', 'bottom', 1.25, 0, False),
        ('suit', (565, 30, 1005, 462), 'char/suit-front_guide', 'center', 1.0, 0, False),
        ('eyes', (1035, 165, 1465, 345), 'char/eyes_guide', 'center', 1.1, 0, False),
        ('sword', (170, 462, 415, 1005), 'weapon/sword_guide', 'center', 1.0, 180, False),   # 손잡이가 아래로 (2026-11-29 거꾸로 들고 있었음)
        ('bow', (615, 465, 875, 1010), 'weapon/bow_guide', 'center', 1.0, 0, True),
        ('staff', (1095, 455, 1405, 1010), 'weapon/staff_guide', 'center', 1.0, 0, False),
    ]),
    ('스킨 장군.png', '조선장군', 'jg', [
        ('hat', (35, 0, 520, 455), 'char/hat_guide', 'bottom', 1.25, 0, False),
        ('suit', (555, 45, 985, 455), 'char/suit-front_guide', 'center', 1.0, 0, False),
        ('eyes', (1035, 160, 1445, 340), 'char/eyes_guide', 'center', 1.1, 0, False),
        ('sword', (145, 470, 395, 1005), 'weapon/sword_guide', 'center', 1.0, 180, False),   # 손잡이가 아래로 (2026-11-29 거꾸로 들고 있었음)
        ('bow', (605, 455, 840, 1005), 'weapon/bow_guide', 'center', 1.0, 0, True),
        ('staff', (1075, 440, 1405, 1005), 'weapon/staff_guide', 'center', 1.0, 0, False),
    ]),
    ('스킨 선비.png', '조선선비', 'js', [
        ('hat', (30, 15, 570, 380), 'char/hat_guide', 'bottom', 1.25, 0, False),
        ('suit', (575, 45, 970, 425), 'char/suit-front_guide', 'center', 1.0, 0, False),
        ('eyes', (1040, 165, 1455, 330), 'char/eyes_guide', 'center', 1.1, 0, False),
        ('sword', (190, 445, 415, 995), 'weapon/sword_guide', 'center', 1.0, 180, False),   # 손잡이가 아래로 (2026-11-29 거꾸로 들고 있었음)
        ('bow', (645, 440, 865, 1010), 'weapon/bow_guide', 'center', 1.0, 0, True),
        ('staff', (1060, 440, 1420, 1012), 'weapon/staff_guide', 'center', 1.0, 0, False),
    ]),
]

def bbox0(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

code = open('scripts/img-export/town-art.py', encoding='utf-8').read(); tree = ast.parse(code)
G = {'np': np, 'Image': Image, 'ImageFilter': ImageFilter, 'deque': deque, 'os': os, 'json': json,
     'SRC': os.path.join(TPL, '내 디자인'), 'OUT': os.path.join('assets', 'img', 'town'), 'TPL': TPL, 'META': {}}
for node in tree.body:
    if isinstance(node, ast.FunctionDef): exec(compile(ast.Module([node], []), 'town-art.py', 'exec'), G)
mp = os.path.join('assets', 'img', 'town', 'meta.json'); meta = json.load(open(mp, encoding='utf-8'))

for src, tag, pre, PARTS in SETS:
    sheet = np.asarray(Image.open(os.path.join(TPL, '내 디자인2', src)).convert('RGBA')).copy()
    for n, (x0, y0, x1, y1), dst, how, grow, rot, flip in PARTS:
        p = sheet[y0:y1, x0:x1].copy()
        p[p[:, :, 3] < CUT] = 0; p[:, :, 3] = np.where(p[:, :, 3] > 0, 255, 0)
        lab, k = _label(p[:, :, 3] > 0)   # 바탕의 지저분한 점 지우기: 가장 큰 덩어리의 4% 넘는 덩어리만
        if k: sz = np.bincount(lab.ravel()); sz[0] = 0; keep = sz > sz.max() * (.04 if n == 'eyes' else .08); p[~keep[lab]] = 0
        bx = bbox0(p[:, :, 3]); p = p[bx[1]:bx[3], bx[0]:bx[2]]
        im = Image.fromarray(p, 'RGBA')
        if rot: im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        a = np.asarray(im).copy(); bx = bbox0(a[:, :, 3], 60); im = Image.fromarray(a[bx[1]:bx[3], bx[0]:bx[2]], 'RGBA')
        ref = Image.open(os.path.join(TPL, f'{dst}_{REF}.png')).convert('RGBA'); W, H = ref.size
        rx0, ry0, rx1, ry1 = bbox0(np.asarray(ref)[:, :, 3], 140); rw, rh = (rx1 - rx0) * grow, (ry1 - ry0) * grow
        sc = min(rw / im.width, rh / im.height); im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
        a = np.asarray(im).copy(); a[:, :, 3] = np.where(a[:, :, 3] > 127, 255, 0); a[a[:, :, 3] == 0] = 0; im = Image.fromarray(a, 'RGBA')
        cx = (rx0 + rx1) / 2; px = round(cx - im.width / 2)
        py = round(ry1 - im.height) if how == 'bottom' else round((ry0 + ry1) / 2 - im.height / 2)
        out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(im, (px, py))
        out.save(os.path.join(TPL, f'{dst}_{tag}.png')); print(tag, n, k, im.size, (px, py))
    meta[pre] = G['tpl_set'](tag, pre); print(pre, json.dumps(meta[pre]))
json.dump(meta, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
