# 2026-11-23 전직 관련 스킨(팔라딘 pl · 워록 wls · 와일드헌터 whs · 전직관 NPC jw/ja/jm) 테두리 다듬기
# 예전에는 템플릿 크기(작음)로 줄인 뒤 알파를 0/255로 잘라서 계단 모양 가장자리가 그대로 커져 보였음 (사용자: 매우 지저분함)
# → 같은 원본·같은 자르기/돌리기/크기 규칙으로 K배 큰 그림을 만들고 edge_clean.clean으로 가장자리를 매끈하게 다듬어
#   assets/img/town/<앞글자>-<부위>.webp 만 바꿈. 그림이 차지하는 자리(여백 포함 비율)는 지금 webp와 같게 맞춰서
#   game.html의 위치표(PLS·WLS·WHS·JWS·JAS·JMS, 사용자가 손으로 고친 값)와 meta.json은 그대로 씀
# 실행: 프로젝트 폴더에서 PYTHONUTF8=1 python scripts/img-export/job-skin-hd.py  (원본을 다시 자를 때는 각 *-skin.py를 먼저)
import ast, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from edge_clean import _label, clean

TPL = '텍스쳐 템플릿'; REF = '사이버전사'; CUT = 120; K = 3; OUT = os.path.join('assets', 'img', 'town')

def parts_of(script, name):   # 그 스크립트의 PARTS / SETS 값만 꺼냄
    tree = ast.parse(open(os.path.join('scripts', 'img-export', script), encoding='utf-8').read())
    for n in tree.body:
        if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == name: return ast.literal_eval(n.value)

def sheet_of(script):
    src = open(os.path.join('scripts', 'img-export', script), encoding='utf-8').read()
    return src.split("'내 디자인', '")[1].split("'")[0]

JOBS = []   # (판 그림, 앞글자, 부위들, 바탕 점 지우기)
for sc, pf, dots in [('paladin-skin.py', 'pl', False), ('warlock-skin.py', 'wls', True), ('wildhunter-skin.py', 'whs', True)]:
    JOBS.append((sheet_of(sc), pf, parts_of(sc, 'PARTS'), dots))
for src, _, pf, parts in parts_of('hero-skin.py', 'SETS'):
    JOBS.append((src + '.png', pf, parts, False))

def bbox0(al, t=8):
    ys = np.where((al > t).any(1))[0]; xs = np.where((al > t).any(0))[0]
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

for src, pf, parts, dots in JOBS:
    sheet = np.asarray(Image.open(os.path.join(TPL, '내 디자인', src)).convert('RGBA')).copy()
    for n, (x0, y0, x1, y1), dst, how, grow, rot, flip in parts:
        p = sheet[y0:y1, x0:x1].copy()
        p[p[:, :, 3] < CUT] = 0; p[:, :, 3] = np.where(p[:, :, 3] > 0, 255, 0)
        if dots:
            lab, nn = _label(p[:, :, 3] > 0)
            if nn: sz = np.bincount(lab.ravel()); sz[0] = 0; keep = sz > sz.max() * .04; p[~keep[lab]] = 0
        bx = bbox0(p[:, :, 3]); p = p[bx[1]:bx[3], bx[0]:bx[2]]
        im = Image.fromarray(p, 'RGBA')
        if rot: im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        a = np.asarray(im).copy(); bx = bbox0(a[:, :, 3], 60); im = Image.fromarray(a[bx[1]:bx[3], bx[0]:bx[2]], 'RGBA')
        ref = Image.open(os.path.join(TPL, f'{dst}_{REF}.png')).convert('RGBA')
        rx0, ry0, rx1, ry1 = bbox0(np.asarray(ref)[:, :, 3], 140); rw, rh = (rx1 - rx0) * grow, (ry1 - ry0) * grow
        sc = min(rw / im.width, rh / im.height); tw, th = max(1, round(im.width * sc)), max(1, round(im.height * sc))   # 예전 템플릿 크기
        # 지금 webp: 그림이 (tw, th)이고 둘레에 여백이 있음 → 같은 비율로 K배 판을 만듦
        cur = np.asarray(Image.open(os.path.join(OUT, f'{pf}-{n}.webp')).convert('RGBA')); CH, CW = cur.shape[:2]
        cb = bbox0(cur[:, :, 3], 8); rs = max(1, round((cb[2] - cb[0]) / tw))   # 이미 K배로 만든 그림이면 1/K로 (다시 돌려도 같게)
        cb = [v / rs for v in cb]; CH, CW = CH / rs, CW / rs; sx, sy = (cb[2] - cb[0]) / tw, (cb[3] - cb[1]) / th
        if abs(sx - 1) > .06 or abs(sy - 1) > .06: print('  !! 크기가 예전과 다름', pf, n, (tw, th), cb)
        # 원본을 K배 크기로: 알파는 부드럽게 줄인 값을 그대로 모양으로 씀 (0/255로 자르지 않음)
        rgb = np.asarray(im).astype(np.float32); al = rgb[:, :, 3:4] / 255; pre = np.concatenate([rgb[:, :, :3] * al, rgb[:, :, 3:4]], 2)   # 투명 칸 색이 번지지 않게 곱한 색으로 줄임
        hw, hh = round((cb[2] - cb[0]) * K), round((cb[3] - cb[1]) * K)
        big = np.asarray(Image.fromarray(pre.clip(0, 255).astype(np.uint8), 'RGBA').resize((hw, hh), Image.LANCZOS)).astype(np.float32)
        A = big[:, :, 3:4]; col = np.where(A > 0, big[:, :, :3] * 255 / np.maximum(A, 1), 0)
        hd = np.concatenate([col, A], 2).clip(0, 255).astype(np.uint8)
        m = hd[:, :, 3] > 127
        hd = clean(hd, m, keep_holes=True, smooth=1.6, band=2)
        out = np.zeros((round(CH * K), round(CW * K), 4), np.uint8); ox, oy = round(cb[0] * K), round(cb[1] * K)
        out[oy:oy + hh, ox:ox + hw] = hd[:out.shape[0] - oy, :out.shape[1] - ox]
        Image.fromarray(out, 'RGBA').save(os.path.join(OUT, f'{pf}-{n}.webp'), 'WEBP', quality=92, method=6)
        print(pf, n, (CW, CH), '->', out.shape[1::-1])
