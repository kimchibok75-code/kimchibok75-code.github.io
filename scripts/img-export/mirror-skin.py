# 2026-12-04 거울 마녀 스킨 (joseon-skin.py와 같은 방법)
# 원본 텍스쳐 템플릿/내 디자인2/스킨 왕 · 왕비 · 장군 · 선비.png → 텍스쳐 템플릿/char·weapon/*_guide_<이름>.png → assets/img/town/<앞글자>-<부위>.webp + meta.json
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/joseon-skin.py
import ast, json, os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
import sys; sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label

TPL = '텍스쳐 템플릿'; REF = '사이버전사'; CUT = 150
SETS = [   # 2026-12-04 거울 마녀 스킨 (거울 조각으로 사는 6부위). 판 하나에 모자 · 옷 · 눈 / 검 · 활 · 지팡이
    ('스킨 거울 마녀.png', '거울마녀', 'mws', [
        ('hat', (95, 15, 620, 395), 'char/hat_guide', 'bottom', 1.25, 0, True),   # 2026-12-04 사용자: 모자 좌우 반전
        ('suit', (670, 25, 1115, 380), 'char/suit-front_guide', 'center', 1.0, 0, False),
        ('eyes', (1180, 85, 1680, 300), 'char/eyes_guide', 'center', 1.1, 0, False),
        ('sword', (200, 370, 510, 885), 'weapon/sword_guide', 'center', 1.0, 180, False),
        ('bow', (670, 375, 965, 885), 'weapon/bow_guide', 'center', 1.0, 0, True),
        ('staff', (1195, 355, 1625, 870), 'weapon/staff_guide', 'center', 1.0, 0, False),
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
        if n == 'hat':   # 얼굴 자리 흰 칸만 뚫기 (가장 큰 흰 덩어리 하나만 — 거울 반사 · 챙 테두리 같은 밝은 부분은 그대로)
            w = (p[:, :, :3].min(2) > 235) & (p[:, :, 3] > 200); lw, kw = _label(w)
            if kw: sz = np.bincount(lw.ravel()); sz[0] = 0; p[lw == sz.argmax()] = 0
        p[p[:, :, 3] < CUT] = 0; p[:, :, 3] = np.where(p[:, :, 3] > 0, 255, 0)
        lab, k = _label(p[:, :, 3] > 0)   # 바탕의 지저분한 점 지우기: 가장 큰 덩어리의 4% 넘는 덩어리만
        if k: sz = np.bincount(lab.ravel()); sz[0] = 0; keep = sz > sz.max() * (.04 if n == 'eyes' else .08); p[~keep[lab]] = 0
        hole = p[:, :, 3] == 0; lh, kh = _label(hole)   # 그림 안쪽에 갇힌 작은 빈칸(반투명 반사광)은 원래 색으로 메움 (얼굴 자리처럼 큰 구멍은 그대로)
        if kh:
            orig = sheet[y0:y1, x0:x1]; edge = set(np.unique(np.concatenate([lh[0], lh[-1], lh[:, 0], lh[:, -1]])))
            sz = np.bincount(lh.ravel())
            for i in range(1, kh + 1):
                if i not in edge and sz[i] < 900: m = lh == i; p[m, :3] = orig[m, :3]; p[m, 3] = 255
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
