# 가구 그림 판 자르기 (2026-11-26 사용자 그림): 텍스쳐 템플릿/생활/내 가구/<이름>.png (한 판에 3개: 왼쪽 정면 r0 · 가운데 옆모습(앞이 오른쪽 = r3) · 오른쪽 뒷모습 r2)
#   → 텍스쳐 템플릿/생활/가구/furn-<id>.png · -r1(가운데를 좌우로 뒤집음) · -r2 · -r3.png → 그다음 life-art.py가 게임 webp + FURN_DIRS
#   카펫 · 벽 장식은 돌리지 않아서 정면 하나만. 검은 두꺼운 외곽선을 그림에 넣음 (사용자). 비율이 틀과 많이 다르면 세로를 조금(최대 20%) 눌러 채움 (사용자 허락)
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/furn-sheets.py
import os, re, importlib.util
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('ls', os.path.join(HERE, 'life-sheets.py')); LS = importlib.util.module_from_spec(sp); sp.loader.exec_module(LS)
SRC = os.path.join(LS.TPL, '내 가구'); DST = os.path.join(LS.TPL, '가구')
C = 256   # 1칸 = 256px (규격 128px의 2배, 비율만 맞으면 됨)
# 파일 이름의 한국어 → 가구 id, 차지하는 칸 (가로, 세로), 종류
FURN = {'협탁': ('nightstand', 1, 1, 'floor'), '옷장': ('wardrobe', 2, 1, 'floor'), '책장': ('bookcase', 2, 1, 'floor'), '테이블': ('table', 2, 1, 'floor'),
        '수조': ('aquarium', 2, 1, 'floor'), '진열장': ('display', 2, 1, 'floor'), '카펫': ('rug', 2, 2, 'rug'), '쇼파': ('sofa', 3, 1, 'floor'), '소파': ('sofa', 3, 1, 'floor'),
        '액자': ('wall_art', 1, 1, 'wall'), '벽 장식': ('wall_art', 1, 1, 'wall'), '의자': ('chair', 1, 1, 'floor'), '전등': ('lamp', 1, 1, 'floor'), '조명': ('lamp', 1, 1, 'floor'),
        '조각상': ('statue', 1, 1, 'floor'), '침대': ('bed', 2, 3, 'floor'), '화분': ('planter', 1, 1, 'floor')}
FRONT_FREE = {'bed'}
R = 10   # 외곽선 두께 (256px/칸 기준 → 게임에서 약 2px, 2026-11-26 사용자: 13에서 살짝 줄임)

def fitk(c, W, H, fill=.94, squash=.8):   # 이 틀에 들어갈 수 있는 가장 큰 배율 (세로는 최대 squash까지 눌러도 됨)
    c = LS.tight(c); h, w = c.shape[:2]; m = R + 4; Wi, Hi = W - 2 * m, H - 2 * m
    return min(Wi * fill / w, Hi / (h * squash))

def place(c, W, H, k, squash=.8, rows=0):
    """잘라 낸 그림 c를 W×H 틀에 배율 k로 (한 가구의 모든 방향이 같은 배율 → 앞 · 옆 · 뒤 크기가 같게). 높이가 넘치면 세로만 최대 squash까지 누름. 아래 끝 · 가운데 + 외곽선"""
    c = LS.tight(c); h, w = c.shape[:2]; m = R + 4; Hi = H - 2 * m
    sy = k if h * k <= Hi else max(Hi / h, k * squash)
    if rows >= 2: sy = max(sy, min(k * 1.9, (rows + .3) * C / h, Hi / h))   # 2026-11-26 사용자: 깊이가 2칸 이상인 방향(소파 옆모습 · 침대)은 차지하는 칸만큼 세로로 늘려 채움 (같은 배율로는 너무 작았음)
    im = Image.fromarray(c).resize((max(1, round(w * k)), max(1, round(h * sy))), Image.LANCZOS)
    can = Image.new('RGBA', (W, H), (0, 0, 0, 0)); can.alpha_composite(im, ((W - im.width) // 2, H - m - im.height))
    return LS.outline(can, R)

def main():
    os.makedirs(DST, exist_ok=True)
    for fn in sorted(os.listdir(SRC)):
        if not fn.endswith('.png'): continue
        key = re.sub(r'^\d+_', '', fn[:-4]).strip(); d = FURN.get(key)
        if not d: print('  모르는 가구 그림:', fn); continue
        fid, w, h, layer = d; bs = LS.blobs(LS.load(fn if os.path.isabs(fn) else os.path.join('내 가구', fn)), 3)
        if len(bs) != 3: raise SystemExit(f'{fn}: 3개를 못 찾음 ({len(bs)})')
        front, side, back = [c for _, c in bs]
        if layer == 'rug': out = {'': place(front, w * C, h * C, fitk(front, w * C, h * C, .97))}
        elif layer == 'wall': out = {'': place(front, w * C, h * C, fitk(front, w * C, h * C, .9))}
        else:
            box0 = (w * C, (h + 1) * C); box1 = (h * C, (w + 1) * C)   # r1 · r3은 가로 · 세로가 바뀜
            k = min(fitk(front, *box0), fitk(back, *box0), fitk(side, *box1))   # 세 방향 같은 배율
            kf = min(fitk(front, *box0), fitk(back, *box0)) if fid in FRONT_FREE else k   # 2026-11-26 사용자: 침대 2×3은 앞 · 뒤 모습이 칸을 채우게 (옆모습 너비에 묶이면 너무 좁았음)
            r3 = place(side, *box1, k, rows=w); out = {'': place(front, *box0, kf, rows=h), '-r2': place(back, *box0, kf, rows=h), '-r3': r3, '-r1': r3.transpose(Image.FLIP_LEFT_RIGHT)}
        for suf, im in out.items():
            p = os.path.join(DST, f'furn-{fid}{suf}.png'); im.save(p); print('  ', os.path.relpath(p, LS.TPL), im.size)

if __name__ == '__main__': main()
