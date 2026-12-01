# 🌟 전설 요리 그림 (2026-11-27 사용자 그림, 텍스쳐 템플릿/내 디자인2) → 텍스쳐 템플릿/생활/재료/item-ld_<요리 id>.png + assets/img/town/item-ld_<요리 id>.webp
#   판 두 장 (2줄, 파일 이름 순서 = 윗줄 왼쪽부터). 반투명 흰 바탕 판은 바탕을 지움. 검은 두꺼운 외곽선을 그림에 넣음 (life-sheets.py item_png)
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/ldish-art.py
import os, importlib.util, numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('ls', os.path.join(HERE, 'life-sheets.py')); LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
SRC = os.path.join(os.path.dirname(ROOT), '김치복 홈페이지', '텍스쳐 템플릿', '내 디자인2')
if not os.path.isdir(SRC): SRC = os.path.join(ROOT, '텍스쳐 템플릿', '내 디자인2')
LD_R = 6   # 2026-11-30 사용자: 외곽선 얇게 (다른 재료 그림은 11)
TPL = os.path.join(ROOT, '텍스쳐 템플릿', '생활', '재료'); TOWN = os.path.join(ROOT, 'assets', 'img', 'town')
SHEETS = [
  ('김치 잉어 보쌈 황금 붕어빵 루비 붕어 조림 유리 잉어 화채 괴물 메기 매운탕 다이아몬드 캐비아 수프.png', [['kimchi_jjim', 'gold_bread', 'ruby_jorim'], ['glass_hwachae', 'catfish_stew', 'caviar_soup']]),
  ('강의 용 만찬, 황금 참치 덮밥, 망령 해파리 냉채, 메카 심해어 쌈, 기계 상어 스테이크, 은하 고래 정식, 수정 리바이어던 빙수.png', [['dragon_feast', 'tuna_bowl', 'jelly_salad', 'mecha_ssam'], ['shark_steak', 'whale_course', 'crystal_bingsu']]),
]
def unhaze(a):   # 반투명 흰 바탕: 알파 낮고 색 없는 큰 덩어리를 지움 (그림 속 흰 부분은 알파가 높아 남음)
    rgb = a[:, :, :3].astype(np.int16); lo = rgb.min(2); al = a[:, :, 3]
    bg = ((al < 215) & (rgb.max(2) - lo < 18) & (lo > 120)) | (al < 70)
    lab, k = ndimage.label(bg); size = ndimage.sum(bg, lab, range(1, k + 1)); m = np.isin(lab, np.where(size > 3000)[0] + 1)
    m = ndimage.binary_dilation(m, iterations=1) & (al < 235)
    a = a.copy(); a[m, 3] = 0; d = ndimage.distance_transform_edt(~m); a[:, :, 3] = (a[:, :, 3] * np.clip(d / 2, 0, 1)).astype(np.uint8)
    a[a[:, :, 3] < 90] = 0; return a
def rows(a, n):   # 가로로 비어 있는 띠로 줄 나누기 → n줄
    m = (a[:, :, 3] > 60).sum(1) > 2; runs = []; y = 0; H = len(m)
    while y < H:
        if m[y]:
            s = y
            while y < H and m[y]: y += 1
            runs.append([s, y])
        y += 1
    while len(runs) > n:   # 가장 가까운 두 띠 합치기
        gaps = [runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]; i = int(np.argmin(gaps)); runs[i:i + 2] = [[runs[i][0], runs[i + 1][1]]]
    return [a[s:e] for s, e in runs]
for f, ids in SHEETS:
    a = np.asarray(Image.open(os.path.join(SRC, f)).convert('RGBA')).copy()
    if (a[:, :, 3] == 0).mean() < .05: a = unhaze(a)
    for row, names in zip(rows(a, len(ids)), ids):
        xs = np.where((row[:, :, 3] > 60).sum(0) > 0)[0]; x0, x1 = xs.min(), xs.max() + 1; w = (x1 - x0) / len(names)   # 줄 안 그림 범위를 같은 너비 칸으로
        m = row[:, :, 3] > 20; lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=2)); colslot = np.clip(((np.arange(row.shape[1]) - x0) // w).astype(int), 0, len(names) - 1)
        own = np.full(lab.shape, -1); sl = ndimage.find_objects(lab)
        for q in range(1, k + 1):   # 덩어리 하나 = 가운데가 있는 칸 (두 칸에 걸칠 만큼 넓으면 열 기준으로 나눔 — 붙어 있는 그림)
            mk = lab == q; ys, xq = sl[q - 1]; wd = xq.stop - xq.start
            if wd > 1.25 * w:   # 붙어 있는 그림: 칸 경계 근처에서 가장 가는 열로 자름
                cs = mk.sum(0); cuts = []
                for bi in range(1, len(names)):
                    bx = int(x0 + bi * w)
                    if xq.start < bx < xq.stop: lo_, hi_ = max(xq.start, bx - int(w * .3)), min(xq.stop, bx + int(w * .3)); cuts.append(lo_ + int(np.argmin(cs[lo_:hi_])))
                    else: cuts.append(bx)
                cslot = np.searchsorted(np.array(cuts), np.arange(row.shape[1]), side='right'); own[mk] = np.broadcast_to(cslot, lab.shape)[mk]
            else: own[mk] = colslot[min(row.shape[1] - 1, int((xq.start + xq.stop) / 2))]
        for i, id_ in enumerate(names):
            c = row.copy(); c[own != i] = 0
            c[c[:, :, 3] < 150] = 0   # 2026-11-30 흐린 바탕 번짐(외곽선 밖 회색 테두리) 지움
            m = c[:, :, 3] > 0; lab, k = ndimage.label(m)
            if k > 1: sz = ndimage.sum(m, lab, range(1, k + 1)); c[np.isin(lab, [j + 1 for j in range(k) if sz[j] < sz.max() * .02])] = 0   # 옆 그림 부스러기
            im = LS.item_png(c, r=LD_R); os.makedirs(TPL, exist_ok=True); im.save(os.path.join(TPL, f'item-ld_{id_}.png')); im.save(os.path.join(TOWN, f'item-ld_{id_}.webp'), quality=92); print('  ', id_)
