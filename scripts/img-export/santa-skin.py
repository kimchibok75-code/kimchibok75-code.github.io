# 2026-12-24 산타 스킨 세트 (크리스마스 선물 상자에서만) — winter-skin.py를 복사. 활은 줄이 오른쪽이라 좌우 뒤집기
# 원본 내 디자인2/스킨 산타.webp → *_guide_산타.png → snt-<부위>.webp + meta.json의 snt
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/santa-skin.py
import ast, json, os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter
import sys; sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label

TPL = '텍스쳐 템플릿'; REF = '사이버전사'; CUT = 120
PARTS = [   # (부위, 판에서 자리, 틀, 맞추는 방법, 크기 배율, 돌리기(반시계 도), 좌우 뒤집기)
    ('hat', (0, 140, 340, 385), 'char/hat_guide', 'bottom', 1.2, 0, False),
    ('suit', (335, 50, 695, 420), 'char/suit-front_guide', 'center', 1.1, 0, False),
    ('eyes', (698, 190, 1024, 320), 'char/eyes_guide', 'center', 1.1, 0, False),
    ('sword', (40, 470, 310, 935), 'weapon/sword_guide', 'center', 1.0, 0, False),
    ('bow', (345, 460, 640, 935), 'weapon/bow_guide', 'center', 1.1, 0, True),
    ('staff', (675, 460, 990, 940), 'weapon/staff_guide', 'center', 1.1, 0, False),
]

def bbox0(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

sheet = np.asarray(Image.open(os.path.join(TPL, '내 디자인2', '스킨 산타.webp')).convert('RGBA')).copy()
for n, (x0, y0, x1, y1), dst, how, grow, rot, flip in PARTS:
    p = sheet[y0:y1, x0:x1].copy()
    p[p[:, :, 3] < CUT] = 0; p[:, :, 3] = np.where(p[:, :, 3] > 0, 255, 0)
    lab, n = _label(p[:, :, 3] > 0)   # 바탕의 지저분한 점 지우기: 가장 큰 덩어리의 4% 넘는 덩어리만
    if n: sz = np.bincount(lab.ravel()); sz[0] = 0; keep = sz > sz.max() * .04; p[~keep[lab]] = 0
    bx = bbox0(p[:, :, 3]); p = p[bx[1]:bx[3], bx[0]:bx[2]]
    im = Image.fromarray(p, 'RGBA')
    if rot: im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    a = np.asarray(im).copy(); bx = bbox0(a[:, :, 3], 60); im = Image.fromarray(a[bx[1]:bx[3], bx[0]:bx[2]], 'RGBA')
    ref = Image.open(os.path.join(TPL, f'{dst}_{REF}.png')).convert('RGBA'); W, H = ref.size
    rx0, ry0, rx1, ry1 = bbox0(np.asarray(ref)[:, :, 3], 140); rw, rh = (rx1 - rx0) * grow, (ry1 - ry0) * grow
    sc = min(rw / im.width, rh / im.height); im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
    a = np.asarray(im).copy(); a[:, :, 3] = np.where(a[:, :, 3] > 127, 255, 0);
    if 'bow' in dst:   # 호랑가시 잎 끝이 너무 뾰족하면 게임 테두리가 삐죽삐죽함 → 잎 쪽(오른쪽)만 끝을 둥글게
        yy, xx = np.mgrid[-5:6, -5:6]; K = [(int(y), int(x)) for y, x in zip(yy.ravel(), xx.ravel()) if x * x + y * y <= 27]
        M = np.pad(a[:, :, 3] > 0, 12); E = np.logical_and.reduce([np.roll(M, k, (0, 1)) for k in K]); O = np.logical_or.reduce([np.roll(E, k, (0, 1)) for k in K])[12:-12, 12:-12]
        c0 = int(a.shape[1] * .72); a[:, c0:, 3] = np.where(O[:, c0:], a[:, c0:, 3], 0)
    a[a[:, :, 3] == 0] = 0; im = Image.fromarray(a, 'RGBA')
    cx = (rx0 + rx1) / 2; px = round(cx - im.width / 2)
    py = round(ry1 - im.height) if how == 'bottom' else round((ry0 + ry1) / 2 - im.height / 2)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(im, (px, py))
    out.save(os.path.join(TPL, f'{dst}_산타.png')); print(n, im.size, (px, py))

code = open('scripts/img-export/town-art.py', encoding='utf-8').read(); tree = ast.parse(code)
G = {'np': np, 'Image': Image, 'ImageFilter': ImageFilter, 'deque': deque, 'os': os, 'json': json,
     'SRC': os.path.join(TPL, '내 디자인'), 'OUT': os.path.join('assets', 'img', 'town'), 'TPL': TPL, 'META': {}}
for node in tree.body:
    if isinstance(node, ast.FunctionDef): exec(compile(ast.Module([node], []), 'town-art.py', 'exec'), G)
mp = os.path.join('assets', 'img', 'town', 'meta.json'); meta = json.load(open(mp, encoding='utf-8'))
meta['snt'] = G['tpl_set']('산타', 'snt'); print('snt', json.dumps(meta['snt']))
json.dump(meta, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 2026-12-24 사용자: 옷을 어깨 · 무릎까지 덮게 크게 그림 → 흐려지지 않게 원본에서 너비 260px로 따로 저장 (자리 · 크기는 game.html SNT_.suit, 위 meta 값과 다름)
x0, y0, x1, y1 = PARTS[1][1]; p = sheet[y0:y1, x0:x1].copy(); p[p[:, :, 3] < CUT] = 0
lab, n = _label(p[:, :, 3] > 0); sz = np.bincount(lab.ravel()); sz[0] = 0; p[~(sz > sz.max() * .04)[lab]] = 0
p[:, :, 3] = np.where(p[:, :, 3] > 0, 255, 0); bx = bbox0(p[:, :, 3]); im = Image.fromarray(p[bx[1]:bx[3], bx[0]:bx[2]], 'RGBA')
im = im.resize((260, round(im.height * 260 / im.width)), Image.LANCZOS); b = np.asarray(im).copy(); b[:, :, 3] = np.where(b[:, :, 3] > 127, 255, 0)
o = Image.new('RGBA', (im.width + 4, im.height + 4)); o.paste(Image.fromarray(b), (2, 2)); o.save(os.path.join('assets', 'img', 'town', 'snt-suit.webp'), quality=92, method=6)
