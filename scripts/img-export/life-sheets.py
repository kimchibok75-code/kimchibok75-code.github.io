# 생활 그림 판 자르기 (2026-11-25 사용자 그림): 텍스쳐 템플릿/생활/*.png (한 판에 여러 개, 파일 이름 = 왼쪽부터 순서) → 각 틀 PNG
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/life-sheets.py  →  그다음 life-art.py (틀 → 게임 webp)
#   재료 판 → 텍스쳐 템플릿/생활/재료/item-<id>.png (256×256, 가운데, 검은 두꺼운 외곽선을 그림에 넣음)
#   노드 판 → 노드/gather-<tree|rock>-<종류>.png, 그루터기 · 돌조각 → 노드/node-stump.png · node-rubble.png
#   도구 판 '도구 <세트 이름>.png' → 도구스킨/<세트 id>/rod · bobber · axe · pick · hoe · chair.png (life-art.py의 place_tool 틀)
import os, sys, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TPL = os.path.join(ROOT, '텍스쳐 템플릿', '생활')
spec = importlib.util.spec_from_file_location('lifeart', os.path.join(os.path.dirname(__file__), 'life-art.py')); LA = importlib.util.module_from_spec(spec); spec.loader.exec_module(LA)

ITEM_SHEETS = {   # 파일 이름 → 왼쪽부터 재료 id
  '목재, 고급 목재, 마력목, 황금목, 수액, 송진, 호박석.png': ['wood', 'fine_wood', 'magic_wood', 'gold_wood', 'sap', 'resin', 'amber'],
  '돌 · 구리광석 · 철광석 · 은광석 · 금광석 · 미스릴광석.png': ['stone', 'copper', 'iron', 'silver', 'gold_ore', 'mithril'],
  '수정 · 자수정 · 루비 · 사파이어 · 에메랄드 · 다이아몬드.png': ['cut_quartz', 'cut_amethyst', 'cut_ruby', 'cut_sapphire', 'cut_emerald', 'cut_diamond'],   # 2026-12-02 사용자: 원석 · 세공석 그림이 서로 바뀌어 있었음 → 판 이름과 반대로
  '진주 · 식물 섬유 · 야생 가죽 · 숲의 섬유 · 단단한 돌조각.png': ['pearl', 'fiber', 'drop_plain', 'drop_forest', 'drop_canyon'],
  '기계 부품 · 거미줄 · 독성 점액 · 화염 결정 · 서리 결정 · 정밀 톱니 · 마력의 종잇조각.png': ['drop_factory', 'drop_mine', 'drop_swamp', 'drop_volcano', 'drop_snow', 'drop_clock', 'drop_library'],
  '왕 멧돼지의 엄니 · 거대 곰의 가죽 · 협곡의 주인 핵 · 공장장의 동력핵 · 거대 두더지의 발톱 · 거대 코브라의 독니.png': ['boss_plain', 'boss_forest', 'boss_canyon', 'boss_factory', 'boss_mine', 'boss_swamp'],
  '용암 거인의 심장 · 설원 트롤의 핵 · 기계장치의 군주 핵 · 금서 관리자의 인장.png': ['boss_volcano', 'boss_snow', 'boss_clock', 'boss_library'],
  '일반 판자 · 고급 판자 · 특수 판자 · 일반 주괴 · 고급 주괴 · 특수 주괴.png': ['plank', 'fine_plank', 'special_plank', 'ingot', 'fine_ingot', 'special_ingot'],
  '가공 가죽 · 직물 · 수정 세공석 · 자수정 세공석 · 루비 세공석 · 사파이어 세공석 · 에메랄드 세공석 · 다이아몬드 세공석 · 호박석 세공석.png': ['leather', 'cloth', 'quartz', 'amethyst', 'ruby', 'sapphire', 'emerald', 'diamond', 'amber'],
  # 2026-11-25 장신구 18종 (사용자 그림)
  '구리 반지, 루비 반지, 에메랄드 반지, 호박석 반지, 엄니 반지, 다이아 반지.png': ['ring_copper', 'ring_ruby', 'ring_emerald', 'ring_amber', 'ring_tusk', 'ring_diamond'],
  '수정 목걸이, 사파이어 목걸이, 협곡의 목걸이, 별빛 목걸이.png': ['neck_quartz', 'neck_sapphire', 'neck_canyon', 'neck_star'],
  '구리 귀걸이, 자수정 귀걸이, 화염 귀걸이, 금서의 귀걸이.png': ['ear_copper', 'ear_amethyst', 'ear_ember', 'ear_library'],
  '원목 팔찌, 독니 팔찌, 달빛 팔찌, 태엽 팔찌.png': ['brace_wood', 'brace_cobra', 'brace_moon', 'brace_clock'],
  # 2026-11-26 식재료 · 요리 · 특수 미끼/비료 (사용자 그림)
  '일반 생선살, 희귀 생선살, 채소, 과일, 곡물.png': ['fish_common', 'fish_rare', 'vegetable', 'fruit', 'grain'],
  '생선 스테이크, 과일차, 생선 스튜, 채소 샐러드, 해산물 요리.png': ['food_fish_steak', 'food_fruit_tea', 'food_fish_stew', 'food_herb_salad', 'food_seafood'],
  '나무꾼 도시락, 광부 도시락, 생선 수프, 과일 파이, 특선 정식.png': ['food_wood_meal', 'food_miner_meal', 'food_fish_soup', 'food_fruit_pie', 'food_deluxe'],
  '세계수 반지, 심해의 목걸이.png': ['ring_world', 'neck_abyss'],   # 2026-12-14 생활형 상위 장신구 (사용자 그림)
  '특수 미끼, 반짝 특수 미끼, 특수 비료, 반짝 특수 비료.png': ['lure_bait', 'lure_bait_gold', 'lure_fert', 'lure_fert_gold'],
}
NODE_SHEET = ('나무 · 고급 나무 · 마력 나무 · 황금 나무 · 바위 · 금속 광맥 · 수정 광맥 · 전설 광맥.png', ['tree-normal', 'tree-fine', 'tree-magic', 'tree-legend', 'rock-normal', 'rock-metal', 'rock-crystal', 'rock-legend'])
STUMP_SHEET = '그루터기 돌조각 만.png'   # 윗줄 5번째 = 그루터기, 6번째 = 돌조각 (나머지는 안 씀)
TOOL_SETS = {'독버섯': 'mushroom', '매혹의 심장': 'heart', '벚꽃': 'blossom', '불사조': 'phoenix', '블랙홀': 'blackhole', '블록 장난감': 'toyblock', '사이버펑크': 'cyberpunk',
             '스팀펑크': 'steampunk', '시계 태엽': 'clockwork', '심해 산호': 'coral', '오리': 'duck', '이집트': 'egypt', '해적왕': 'pirate', '흑요석': 'obsidian',
             '고대 골렘': 'golem', '서리 해골 군주': 'frostlord', '종이접기': 'origami', '태양신의 가호': 'sungod', '기본': 'base'}   # 2026-12-02 기본: 스킨이 없을 때 쓰는 기본 도구 (사용자 그림)   # 2026-11-25 4세트 추가
TOOLS = ['rod', 'bobber', 'axe', 'pick', 'hoe', 'chair']

HALO = {'가공 가죽': 150, '도구 기본': 170}   # 둘레에 반투명 빛 번짐이 있는 판: 이 알파 아래는 지우고 위는 다시 늘림
def load(name):
    a = np.asarray(Image.open(os.path.join(TPL, name)).convert('RGBA')).copy(); cut = next((v for k, v in HALO.items() if name.startswith(k)), 24)
    if cut > 24: al = a[:, :, 3].astype(np.float32); a[:, :, 3] = np.clip((al - cut) / (235 - cut) * 255, 0, 255).astype(np.uint8)
    if (a[:, :, 3] == 0).mean() < .05: a = unwhite(a)   # 2026-11-26 배경이 흰색으로 꽉 찬 판 (투명이 아님)
    a[a[:, :, 3] < 24] = 0; return a
def unwhite(a):   # 판 가장자리에서 이어진 밝고 색 없는 배경을 지움 (안쪽 흰 부분 · 크림은 가장자리와 안 이어져서 남음) + 경계 부드럽게
    rgb = a[:, :, :3].astype(np.int16); lo = rgb.min(2); bg = (lo > 222) & (rgb.max(2) - lo < 14)
    lab, _ = ndimage.label(bg); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    m = np.isin(lab, list(edge)); m = ndimage.binary_dilation(m, iterations=1) & (lo > 200)   # 경계의 옅은 테두리 1px도
    a = a.copy(); a[m, 3] = 0; d = ndimage.distance_transform_edt(~m); soft = np.clip(d / 2, 0, 1); a[:, :, 3] = (a[:, :, 3] * soft).astype(np.uint8); return a
def clean(c, keep=.006):   # 떨어진 작은 부스러기 지우기 (가장 큰 덩어리의 0.6% 아래, 가까운 물방울 · 반짝이는 남김)
    m = c[:, :, 3] > 40; lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=3))
    if k < 2: return c
    size = ndimage.sum(m, lab, range(1, k + 1)); sl = ndimage.find_objects(lab); W = c.shape[1]
    edge = lambda i: sl[i][1].start <= 1 or sl[i][1].stop >= W - 1   # 판을 나눌 때 옆 그림에서 딸려 온 조각
    bad = [i + 1 for i in range(k) if size[i] < size.max() * keep or (edge(i) and size[i] < size.max() * .15)]
    c = c.copy(); c[np.isin(lab, bad)] = 0; return c
def blobs(a, n, thr=60, grow=18):
    """덩어리 찾기: 알파 > thr를 grow px 넓혀 이어 붙인 뒤 크기 순 n개 → 왼쪽부터 (위 끝 · 아래 끝 · 왼쪽 · 오른쪽)"""
    # 한 줄 판: 세로로 비어 있는 틈으로 나눔 → 작은 조각(물방울 · 반짝이)은 가까운 덩어리에 붙임
    m = a[:, :, 3] > thr; col = m.sum(0) > 0; runs = []; x = 0; W = len(col)
    while x < W:
        if col[x]:
            s = x
            while x < W and col[x]: x += 1
            runs.append([s, x])
        x += 1
    while len(runs) > n:
        w = [r[1] - r[0] + m[:, r[0]:r[1]].sum() / 50 for r in runs]; i = int(np.argmin(w))
        gl = runs[i][0] - runs[i - 1][1] if i > 0 else 1e9; gr = runs[i + 1][0] - runs[i][1] if i + 1 < len(runs) else 1e9
        j = i - 1 if gl <= gr else i + 1; lo, hi = min(i, j), max(i, j); runs[lo:hi + 1] = [[runs[lo][0], runs[hi][1]]]
    while len(runs) < n:   # 붙어 있는 두 그림: 가장 넓은 덩어리를 가운데쯤 가장 얇은 곳에서 나눔
        i = int(np.argmax([r[1] - r[0] for r in runs])); s, e = runs[i]; L = e - s; cs = m[:, s:e].sum(0)
        k = s + int(L * .3) + int(np.argmin(cs[int(L * .3):int(L * .7)])); runs[i:i + 1] = [[s, k], [k, e]]
    # 2026-11-25 잘림 방지: 덩어리(이어진 모양)마다 가운데가 속한 칸에 통째로 넣음 → 옆 그림과 세로로 겹쳐도 자르지 않음 (오리 찌 고리가 잘렸음)
    lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=2)); cx = ndimage.center_of_mass(m, lab, range(1, k + 1)) if k else []
    owner = np.zeros(k + 1, int) - 1
    for i, c in enumerate(cx, 1):
        x = c[1]; owner[i] = min(range(len(runs)), key=lambda j: 0 if runs[j][0] <= x < runs[j][1] else min(abs(x - runs[j][0]), abs(x - runs[j][1])))
    out = []
    for j, (s0, e0) in enumerate(runs):
        keep = np.isin(lab, np.where(owner == j)[0]) & (a[:, :, 3] > 0); xs = np.where(keep.any(0))[0]
        if not len(xs): xs = np.arange(s0, e0)
        c = a.copy(); c[~keep] = 0; c = c[:, xs.min():xs.max() + 1]; ys = np.where(c[:, :, 3].max(1) > thr)[0]; out.append(((ys.min() + ys.max()) / 2, c))
    return out
def tight(c, thr=8):
    c = clean(c); ys, xs = np.where(c[:, :, 3] > thr); return c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def outline(im, r):   # 검은 두꺼운 외곽선 (그림 아래에, 부드러운 가장자리)
    a = np.asarray(im).astype(np.float32); al = a[:, :, 3] / 255
    d = ndimage.distance_transform_edt(al < .35)
    ol = np.clip(r + .5 - d, 0, 1)
    base = np.zeros_like(a); base[:, :, 3] = ol * 255; base[:, :, :3] = 18
    out = Image.fromarray(base.astype(np.uint8)); out.alpha_composite(im); return out
def item_png(c, size=256, pad=28, r=11):
    """그림을 size 틀 가운데에 (긴 쪽 = size - 2·pad), 2배로 그려 외곽선을 넣은 뒤 줄임"""
    c = tight(c); h, w = c.shape[:2]; S = size * 2; f = (S - pad * 4) / max(w, h)
    im = Image.fromarray(c).resize((max(1, round(w * f)), max(1, round(h * f))), Image.LANCZOS)
    can = Image.new('RGBA', (S, S), (0, 0, 0, 0)); can.alpha_composite(im, ((S - im.width) // 2, (S - im.height) // 2))
    return outline(can, r * 2).resize((size, size), Image.LANCZOS)
def node_png(c, W, H, fill=.96):   # 노드 틀: 아래 끝 가운데 = 밑동 · 바닥
    c = tight(clean(c, .03)); h, w = c.shape[:2]; f = min(W * fill / w, H * fill / h)
    im = Image.fromarray(c).resize((max(1, round(w * f)), max(1, round(h * f))), Image.LANCZOS)
    can = Image.new('RGBA', (W, H), (0, 0, 0, 0)); can.alpha_composite(im, ((W - im.width) // 2, H - im.height)); return can

def save(path, im): os.makedirs(os.path.dirname(path), exist_ok=True); im.save(path); print('  ', os.path.relpath(path, TPL))

def main():
    only = sys.argv[1:]
    print('1) 재료')
    for f, ids in ITEM_SHEETS.items():
        if only and not any(o in f for o in only): continue
        bs = blobs(load(f), len(ids))
        if len(bs) != len(ids): raise SystemExit(f'{f}: {len(ids)}개를 못 찾음 ({len(bs)})')
        for i, (_, c) in zip(ids, bs): save(os.path.join(TPL, '재료', f'item-{i}.png'), item_png(c))
    print('2) 노드')
    f, names = NODE_SHEET
    for n, (_, c) in zip(names, blobs(load(f), len(names))):
        W, H = (240, 300) if n.startswith('tree') else (220, 170); save(os.path.join(TPL, '노드', f'gather-{n}.png'), node_png(c, W, H))
    a = load(STUMP_SHEET); top = a.copy(); top[a.shape[0] // 2 + 20:] = 0   # 윗줄만
    bs = blobs(top, 6)
    save(os.path.join(TPL, '노드', 'node-stump.png'), node_png(bs[4][1], 160, 120)); save(os.path.join(TPL, '노드', 'node-rubble.png'), node_png(bs[5][1], 160, 110))
    print('2-2) 생활 건물 (사용자 그림 한 장씩: 경매장 · 공방 · 세공소)')   # 2026-11-25 게임은 그림 비율대로 그림 (bSprite) → 둘레만 잘라 폭 640px로
    for kn, bid in (('경매장', 'auction'), ('공방', 'workshop'), ('세공소', 'jeweler')):
        src = os.path.join(TPL, kn + '.png')
        if not os.path.exists(src): continue
        im = Image.open(src).convert('RGBA'); a = np.asarray(im).copy(); a[a[:, :, 3] < 24] = 0; c = tight(a); h, w = c.shape[:2]; f = 640 / w
        save(os.path.join(TPL, '건물', f'b-{bid}.png'), Image.fromarray(c).resize((640, max(1, round(h * f))), Image.LANCZOS))
    print('3) 도구 스킨')
    for kn, sid in TOOL_SETS.items():
        if only and not any(o in kn for o in only): continue
        bs = blobs(load(f'도구 {kn}.png'), 6, grow=10)
        if len(bs) != 6: raise SystemExit(f'도구 {kn}: 6부위를 못 찾음')
        for p, (_, c) in zip(TOOLS, bs): save(os.path.join(TPL, '도구스킨', sid, p + '.png'), LA.place_tool(p, tight(c, 30)))
if __name__ == "__main__": main()
