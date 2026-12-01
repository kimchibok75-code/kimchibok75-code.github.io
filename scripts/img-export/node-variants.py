# 기본 나무 · 바위 5가지 (2026-11-25 사용자 그림 '텍스쳐 템플릿/생활/나무 돌 베리.png': 윗줄 나무 5 · 아랫줄 바위 5)
# → 텍스쳐 템플릿/생활/노드/gather-tree-normal-1~5.png · gather-rock-normal-1~5.png (life-sheets.py의 노드 틀과 같음)
# 그다음 PYTHONUTF8=1 python scripts/img-export/life-art.py 가 webp로 내보냄. 게임은 노드 · 꾸밈 자리마다 5개 중 하나 (game.html nodeVar)
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/node-variants.py
import os, importlib.util
import numpy as np
from scipy import ndimage
spec = importlib.util.spec_from_file_location('ls', os.path.join(os.path.dirname(__file__), 'life-sheets.py')); LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
SRC = '나무 돌 베리.png'

def defringe(a):   # 그림 둘레의 얇은 색 번짐 · 점 지우기: 진한 부분을 깎았다 다시 키운 모양 밖은 버림
    core = a[:, :, 3] > 200
    core = ndimage.binary_opening(core, iterations=2)
    keep = ndimage.binary_dilation(core, iterations=2)
    b = a.copy(); b[~keep] = 0; return b

a = defringe(LS.load(SRC)); H = a.shape[0]
rows = (a[:, :, 3] > 60).sum(1); mid = int(H * .4) + int(np.argmin(rows[int(H * .4):int(H * .65)]))   # 윗줄 · 아랫줄 사이 가장 빈 줄
for row, kind, (W, Hh) in ((slice(0, mid), 'tree', (240, 300)), (slice(mid, H), 'rock', (220, 170))):
    part = np.zeros_like(a); part[row] = a[row]
    bs = LS.blobs(part, 5)
    if len(bs) != 5: raise SystemExit(f'{kind}: 5개를 못 찾음 ({len(bs)})')
    # 2026-11-26 사용자: 유독 작은 나무가 있었음 → 하나씩 틀에 꽉 채우면(넓은 나무는 너비에 맞춰 키가 작아짐) 크기가 들쭉날쭉. 판에 그린 비율 그대로 5개 모두 같은 배율로
    cs = [LS.tight(LS.clean(c, .03)) for _, c in bs]; f = Hh * .96 / max(c.shape[0] for c in cs); W = max(W, max(round(c.shape[1] * f) for c in cs) + 8)   # 키 기준 (가장 큰 것 = 틀 높이), 넓은 것은 틀을 넓힘 → 게임(varSp)은 틀 너비 비율대로 그림
    for i, c in enumerate(cs, 1):
        h, w = c.shape[:2]; im = LS.Image.fromarray(c).resize((max(1, round(w * f)), max(1, round(h * f))), LS.Image.LANCZOS)
        can = LS.Image.new('RGBA', (W, Hh), (0, 0, 0, 0)); can.alpha_composite(im, ((W - im.width) // 2, Hh - im.height)); LS.save(os.path.join(LS.TPL, '노드', f'gather-{kind}-normal-{i}.png'), can)
        print('    ', kind, i, '판 크기', w, '×', h)
