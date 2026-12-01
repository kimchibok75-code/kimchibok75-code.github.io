# 생활 대개편 2단계 그림 (2026-11-25): 임시 그림 만들기 + 달빛 여신 자르기 + 게임용 webp로 내보내기
# 실행 (프로젝트 폴더): PYTHONUTF8=1 python scripts/img-export/life-art.py
#   1) 텍스쳐 템플릿/생활/ 아래에 PNG가 **없는 것만** 임시 그림을 그림 (사용자가 덮어쓴 그림은 건드리지 않음)
#   2) 달빛 여신 원본(텍스쳐 템플릿/내 디자인/도구 달빛 여신 세트.png)을 6부위로 잘라 도구 스킨 틀에 맞춤 (없을 때만, 다시 하려면 --moon)
#   3) 텍스쳐 템플릿/생활/ 의 모든 PNG → assets/img/town/<이름>.webp, 도구 스킨 위치표 → assets/js/game-life-art.js
# 틀 규격 (덮어쓸 때 같은 크기 · 같은 기준점으로):
#   재료/item-<id>.png        256×256  가운데 · 투명 배경 · 테두리 없음 (게임이 그림)
#   노드/gather-tree-<종류>.png 240×300  밑동 = 아래 끝 가운데 · gather-rock-<종류>.png 220×170 바닥 = 아래 끝 가운데
#   건물/b-<id>.png            칸×64px + 여백 (경매장 6×4 = 448×380, 공방 6×4 = 448×380, 세공소 5×4 = 384×380) 차지하는 칸의 왼쪽 위 기준, 위에서 내려다본 80/20
#   도구스킨/<세트>/rod·axe·pick·hoe.png  384×544  손이 쥐는 곳 = (192, 368), 1게임px = 8px, 날/끝은 위로 (무기 템플릿과 같음)
#   도구스킨/<세트>/bobber.png 128×128  가운데 = 찌가 물에 닿는 곳, 1게임px = 12px
#   도구스킨/<세트>/chair.png  256×192  발 = (128, 184) 의자 다리 아래 가운데, 1게임px = 6px
import os, re, sys, json, colorsys, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TPL = os.path.join(ROOT, '텍스쳐 템플릿', '생활')
OUT = os.path.join(ROOT, 'assets', 'img', 'town')
DATA = os.path.join(ROOT, 'assets', 'js', 'game-life-data.js')
MOON_SRC = os.path.join(ROOT, '텍스쳐 템플릿', '내 디자인', '도구 달빛 여신 세트.png')
FONT = 'C:/Windows/Fonts/malgunbd.ttf'
TOOL_T = {'rod': (384, 544, 192, 368, 8), 'axe': (384, 544, 192, 368, 8), 'pick': (384, 544, 192, 368, 8), 'hoe': (384, 544, 192, 368, 8), 'bobber': (128, 128, 64, 64, 12), 'chair': (256, 192, 128, 184, 6)}

def data():
    t = open(DATA, encoding='utf-8').read(); return json.loads(t[t.index('{'):t.rindex('}') + 1])
def col(seed, s=.55, v=.85):
    h = int(hashlib.md5(seed.encode()).hexdigest()[:6], 16) / 0xFFFFFF
    r, g, b = colorsys.hsv_to_rgb(h, s, v); return (int(r * 255), int(g * 255), int(b * 255), 255)
def dark(c, k=.7): return tuple(int(x * k) for x in c[:3]) + (255,)
def font(n): return ImageFont.truetype(FONT, n)
def need(path): return not os.path.exists(path)
def save_new(path, im):
    os.makedirs(os.path.dirname(path), exist_ok=True); im.save(path); print('  임시 그림', os.path.relpath(path, ROOT))

TYPE_COL = {'원물': None, '전리품': (186, 120, 70, 255), '보스 소재': (200, 60, 70, 255), '가공품': (150, 150, 170, 255)}
GEM = {'quartz': (215, 235, 255, 255), 'amethyst': (160, 100, 220, 255), 'ruby': (225, 50, 70, 255), 'sapphire': (60, 100, 230, 255), 'emerald': (40, 180, 100, 255), 'diamond': (220, 245, 255, 255), 'amber': (240, 160, 40, 255), 'pearl': (245, 240, 235, 255)}
ORE = {'copper': (200, 110, 60, 255), 'iron': (150, 150, 160, 255), 'silver': (205, 210, 220, 255), 'gold_ore': (240, 200, 60, 255), 'mithril': (120, 220, 230, 255)}
WOOD = {'fine_wood': (190, 140, 80, 255), 'magic_wood': (150, 90, 200, 255), 'gold_wood': (230, 185, 60, 255), 'sap': (230, 170, 60, 255), 'resin': (200, 130, 40, 255), 'fiber': (120, 180, 80, 255)}
def item_icon(m):
    im = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); d = ImageDraw.Draw(im); i = m['id']
    if i in GEM or i.startswith('cut_'):
        c = GEM.get(i.replace('cut_', ''), (200, 200, 220, 255)); pts = [(128, 30), (215, 110), (128, 228), (41, 110)] if not i.startswith('cut_') else [(128, 36), (200, 84), (200, 172), (128, 220), (56, 172), (56, 84)]
        d.polygon(pts, fill=c); d.polygon([(128, 36), (170, 100), (128, 150), (86, 100)], fill=tuple(min(255, int(x * 1.15 + 25)) for x in c[:3]) + (255,))
    elif i in ORE:
        c = ORE[i]; d.ellipse((40, 60, 216, 210), fill=(120, 115, 110, 255)); [d.ellipse((x, y, x + 46, y + 40), fill=c) for x, y in [(70, 85), (130, 120), (95, 150)]]
    elif i in WOOD or i in ('plank', 'fine_plank', 'special_plank'):
        c = WOOD.get(i, (190, 140, 80, 255))
        if 'plank' in i: d.rounded_rectangle((30, 90, 226, 166), 14, fill=c); d.line((40, 128, 216, 128), fill=dark(c), width=6)
        elif i in ('sap', 'resin'): d.ellipse((70, 70, 186, 210), fill=c); d.polygon([(128, 30), (165, 100), (91, 100)], fill=c)
        elif i == 'fiber': [d.line((90 + k * 18, 220, 110 + k * 12, 40), fill=c, width=12) for k in range(5)]
        else: d.rounded_rectangle((50, 60, 206, 196), 30, fill=c); d.ellipse((150, 60, 210, 196), fill=dark(c, .85)); d.ellipse((165, 100, 195, 156), fill=dark(c, .6))
    elif 'ingot' in i:
        c = (205, 120, 70, 255) if i == 'ingot' else (215, 220, 230, 255) if i == 'fine_ingot' else (120, 220, 230, 255)
        d.polygon([(40, 170), (70, 100), (186, 100), (216, 170)], fill=c); d.polygon([(70, 100), (186, 100), (176, 120), (80, 120)], fill=tuple(min(255, x + 40) for x in c[:3]) + (255,))
    elif i in ('leather', 'cloth'):
        c = (170, 110, 60, 255) if i == 'leather' else (120, 150, 210, 255); d.rounded_rectangle((44, 60, 212, 196), 20, fill=c); d.line((60, 90, 196, 170), fill=dark(c), width=8)
    else:
        c = TYPE_COL.get(m['type']) or col(i)
        if m['type'] == '보스 소재': d.regular_polygon((128, 128, 96), 6, fill=c); d.regular_polygon((128, 128, 52), 6, fill=(255, 220, 120, 255))
        else: d.polygon([(128, 34), (210, 80), (196, 196), (128, 226), (60, 196), (46, 80)], fill=c)
    f = font(64); t = m['n'][:1]; bb = d.textbbox((0, 0), t, font=f); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.text((128 - tw / 2 - bb[0], 128 - th / 2 - bb[1]), t, font=f, fill=(255, 255, 255, 235), stroke_width=5, stroke_fill=(40, 40, 50, 235))   # 임시 그림 표시용 글자 (덮어쓸 그림엔 글자 없이)
    return im
NODE_C = {'fine': (120, 200, 90), 'magic': (160, 100, 230), 'legend': (240, 195, 50), 'metal': (200, 205, 215), 'crystal': (120, 200, 255)}
ACC_GEM = {'copper': (205, 120, 70), 'ruby': (225, 50, 70), 'emerald': (40, 180, 100), 'amber': (240, 160, 40), 'diamond': (220, 245, 255), 'tusk': (235, 225, 200), 'quartz': (215, 235, 255), 'sapphire': (60, 100, 230),
  'canyon': (200, 110, 60), 'star': (255, 230, 120), 'amethyst': (160, 100, 220), 'ember': (240, 90, 40), 'library': (150, 80, 200), 'wood': (170, 120, 70), 'cobra': (110, 200, 90), 'clock': (215, 180, 80), 'moon': (200, 210, 255)}
def food_icon(m):   # 2026-11-25 6단계 식재료 · 요리 임시 그림 (검은 테두리 포함) — 사용자 그림으로 덮어쓰면 그대로 씀
    im = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); d = ImageDraw.Draw(im); i = m['id']; K = (24, 26, 34, 255)
    ING = {'fish_common': (240, 170, 160, 255), 'fish_rare': (245, 140, 70, 255), 'vegetable': (110, 190, 90, 255), 'fruit': (225, 70, 80, 255), 'grain': (235, 200, 90, 255)}
    if i in ING:
        c = ING[i]
        if i.startswith('fish'): d.ellipse((40, 80, 200, 176), fill=c, outline=K, width=8); d.polygon([(190, 128), (232, 92), (232, 164)], fill=c, outline=K, width=8)
        elif i == 'vegetable': d.ellipse((70, 40, 186, 220), fill=c, outline=K, width=8); d.line((128, 60, 128, 200), fill=K, width=6)
        elif i == 'fruit': d.ellipse((50, 60, 206, 216), fill=c, outline=K, width=8); d.rectangle((120, 30, 136, 70), fill=(110, 80, 40, 255), outline=K, width=4)
        else: [d.ellipse((x, y, x + 50, y + 70), fill=c, outline=K, width=6) for x, y in [(60, 50), (106, 40), (152, 50), (80, 110), (126, 110)]]
    else:
        CF = {'life_xp': (120, 200, 120, 255), 'life_lucky_pp': (240, 200, 70, 255), 'combat_xp': (220, 90, 70, 255), 'farm_xp': (130, 190, 80, 255), 'life_gold': (250, 170, 60, 255), 'wood_xp': (170, 120, 70, 255), 'mine_xp': (150, 150, 170, 255), 'fish_xp': (90, 160, 220, 255), 'move': (200, 120, 200, 255), 'attack': (230, 60, 60, 255)}
        c = CF.get(m.get('fx'), (200, 160, 120, 255)); d.ellipse((24, 120, 232, 220), fill=(250, 250, 246, 255), outline=K, width=8); d.chord((52, 60, 204, 200), 0, 180, fill=c, outline=K, width=8); d.ellipse((60, 92, 196, 136), fill=tuple(min(255, int(x * 1.2)) for x in c[:3]) + (255,), outline=K, width=6)
    return im
# 2026-11-25 7단계 특수 미끼 · 특수 비료 (game-rules.js LURES와 같은 id). 임시 그림: 미끼 = 지렁이 깡통, 비료 = 자루 · 반짝형은 금색 + 별
LURE_ITEMS = [{'id': 'lure_bait', 'n': '특수 미끼'}, {'id': 'lure_bait_gold', 'n': '반짝 특수 미끼'}, {'id': 'lure_fert', 'n': '특수 비료'}, {'id': 'lure_fert_gold', 'n': '반짝 특수 비료'}]
def lure_icon(m):
    im = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); d = ImageDraw.Draw(im); i = m['id']; K = (24, 26, 34, 255); gold = i.endswith('_gold')
    if i.startswith('lure_bait'):
        c = (235, 190, 60, 255) if gold else (120, 150, 190, 255)
        d.rounded_rectangle((52, 96, 204, 224), 18, fill=c, outline=K, width=8); d.ellipse((52, 76, 204, 118), fill=dark(c, .8), outline=K, width=8)
        d.line((88, 96, 118, 40, 150, 70, 172, 30), fill=K, width=24, joint='curve'); d.line((88, 96, 118, 40, 150, 70, 172, 30), fill=(230, 120, 140, 255), width=12, joint='curve')
    else:
        c = (235, 190, 60, 255) if gold else (150, 120, 80, 255)
        d.polygon([(70, 60), (186, 60), (214, 222), (42, 222)], fill=c, outline=K, width=8); d.rectangle((84, 40, 172, 70), fill=dark(c, .8), outline=K, width=8)
        d.ellipse((96, 120, 160, 184), fill=(110, 190, 90, 255), outline=K, width=6)
    if gold:
        for (x, y, r) in [(206, 54, 22), (44, 92, 14)]: d.regular_polygon((x, y, r), 4, rotation=45, fill=(255, 255, 255, 255), outline=K)
    return im
def acc_icon(a):   # 2026-11-25 장신구 임시 그림 (부위 모양 + 보석 색, 검은 테두리 포함) — 사용자 그림으로 덮어쓰면 그대로 씀
    im = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); d = ImageDraw.Draw(im); g = ACC_GEM.get(a['id'].split('_', 1)[1], (200, 200, 220)) + (255,); K = (20, 22, 30, 255); M = (220, 190, 110, 255)
    sl = a['slot']
    if sl == 'ring': d.ellipse((48, 70, 208, 230), outline=K, width=40); d.ellipse((52, 74, 204, 226), outline=M, width=28); d.ellipse((92, 22, 164, 94), fill=K); d.ellipse((100, 30, 156, 86), fill=g)
    elif sl == 'neck': d.arc((40, 10, 216, 190), 20, 160, fill=K, width=22); d.arc((40, 10, 216, 190), 20, 160, fill=M, width=10); d.polygon([(128, 150), (178, 196), (128, 246), (78, 196)], fill=K); d.polygon([(128, 162), (166, 196), (128, 234), (90, 196)], fill=g)
    elif sl == 'ear': d.arc((92, 14, 164, 86), 180, 360, fill=K, width=18); d.line((128, 50, 128, 120), fill=K, width=18); d.line((128, 50, 128, 120), fill=M, width=8); d.ellipse((76, 110, 180, 230), fill=K); d.ellipse((88, 122, 168, 218), fill=g)
    else: d.rounded_rectangle((26, 86, 230, 170), 40, fill=K); d.rounded_rectangle((38, 98, 218, 158), 30, fill=M); [d.ellipse((x - 20, 108, x + 20, 148), fill=g, outline=K, width=6) for x in (78, 128, 178)]
    return im
FURN_COL = {'bed': (120, 160, 220), 'nightstand': (170, 120, 80), 'wardrobe': (150, 100, 60), 'bookcase': (140, 90, 55), 'table': (180, 130, 80), 'chair': (190, 140, 90), 'sofa': (200, 90, 90), 'aquarium': (90, 170, 220),
  'planter': (110, 170, 90), 'lamp': (240, 210, 120), 'rug': (200, 110, 140), 'display': (160, 120, 200), 'statue': (170, 170, 180), 'wall_art': (230, 170, 90)}
# 2026-11-25 검수 지시: 침대 1×2 · 테이블 2×1 (assets/js/game-house.js FURN_SIZE와 같은 값 — 자동 파일 game-life-data.js는 안 고침)
FURN_SIZE = {'furn_bed': (2, 3), 'furn_table': (2, 1)}   # 2026-11-26 사용자: 침대 2×3
def furn_fix(f):
    if f['id'] in FURN_SIZE: f = dict(f); f['w'], f['h'] = FURN_SIZE[f['id']]
    return f
def furn_icon(f):   # 2026-11-25 가구 임시 그림: 1칸 = 128px, 바닥 가구는 위로 1칸 더 (높이), 카펫은 납작, 벽 장식은 1칸 — 아래 끝 = 차지하는 칸의 아래
    k = f['id'].replace('furn_', ''); c = FURN_COL.get(k, (180, 140, 100)) + (255,); K = (20, 22, 30, 255); w, h = f['w'] * 128, (f['h'] + (1 if f['layer'] == 'floor' else 0)) * 128
    if f['layer'] == 'wall': h = 128
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if f['layer'] == 'rug': d.rounded_rectangle((6, 6, w - 6, h - 6), 30, fill=c, outline=K, width=8); d.rounded_rectangle((30, 30, w - 30, h - 30), 20, outline=dark(c, .75), width=8)
    elif f['layer'] == 'wall': d.rectangle((14, 14, w - 14, h - 14), fill=(250, 240, 220, 255), outline=K, width=10); d.rectangle((30, 30, w - 30, h - 30), fill=c)
    else:
        top = 128; d.rounded_rectangle((8, top - 70, w - 8, h - 8), 14, fill=dark(c, .8), outline=K, width=8); d.rounded_rectangle((8, top - 70, w - 8, top + 20), 14, fill=c, outline=K, width=8)
    t = f['n']; fnt = font(40 if len(t) < 3 else 32); bb = d.textbbox((0, 0), t, font=fnt); d.text((w / 2 - (bb[2] - bb[0]) / 2 - bb[0], h / 2 - (bb[3] - bb[1]) / 2 - bb[1] + (20 if f['layer'] == 'floor' else 0)), t, font=fnt, fill=(255, 255, 255, 240), stroke_width=5, stroke_fill=(40, 40, 50, 240))
    return im
# 2026-11-25 돌린 방향 임시 그림 (바닥 가구만): r1 = 시계 방향 90도 (앞이 왼쪽), r2 = 180도 (앞이 위 = 뒷모습), r3 = 270도 (앞이 오른쪽)
# 크기는 돌린 칸에 맞춤 (90 · 270도면 가로 · 세로가 바뀜) + 위로 1칸 높이. 앞쪽은 밝은 띠 + 화살표 + '앞' 글자로 표시
def furn_icon_dir(f, r):
    k = f['id'].replace('furn_', ''); c = FURN_COL.get(k, (180, 140, 100)) + (255,); K = (20, 22, 30, 255); Y = (255, 236, 120, 255)
    fw, fh = (f['h'], f['w']) if r % 2 else (f['w'], f['h']); w, h = fw * 128, (fh + 1) * 128
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im); top = 128
    d.rounded_rectangle((8, top - 70, w - 8, h - 8), 14, fill=dark(c, .8), outline=K, width=8)   # 앞으로 보이는 옆면
    d.rounded_rectangle((8, top - 70, w - 8, h - 46), 14, fill=c, outline=K, width=8)            # 윗면 (위에서 내려다본 면)
    x0, y0, x1, y1 = 8, top - 70, w - 8, h - 46; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    if r == 1: d.rectangle((x0 + 4, y0 + 10, x0 + 30, y1 - 10), fill=Y, outline=K, width=5); arrow, tx, ty = [(x0 + 36, cy), (x0 + 76, cy - 30), (x0 + 76, cy + 30)], x0 + 40, cy + 54
    elif r == 3: d.rectangle((x1 - 30, y0 + 10, x1 - 4, y1 - 10), fill=Y, outline=K, width=5); arrow, tx, ty = [(x1 - 36, cy), (x1 - 76, cy - 30), (x1 - 76, cy + 30)], x1 - 72, cy + 54
    else: d.rectangle((x0 + 10, y0 + 4, x1 - 10, y0 + 30), fill=Y, outline=K, width=5); arrow, tx, ty = [(cx, y0 + 40), (cx - 30, y0 + 80), (cx + 30, y0 + 80)], cx - 16, y0 + 105
    d.polygon(arrow, fill=Y, outline=K, width=5)
    d.text((tx, ty - 16), '앞', font=font(30), fill=(255, 255, 255, 240), stroke_width=5, stroke_fill=(40, 40, 50, 240))
    t = f['n'] + f' {r * 90}°'; sz = 30
    while True:   # 좁은 그림(1칸)에도 이름이 다 들어가게 글자 크기를 줄임
        fnt = font(sz); bb = d.textbbox((0, 0), t, font=fnt)
        if bb[2] - bb[0] <= w - 16 or sz <= 14: break
        sz -= 2
    d.text((w / 2 - (bb[2] - bb[0]) / 2 - bb[0], h - 27 - (bb[3] - bb[1]) / 2 - bb[1]), t, font=fnt, fill=(255, 255, 255, 240), stroke_width=5, stroke_fill=(40, 40, 50, 240))
    return im
def furn_is_temp(path, f):   # 이 PNG가 예전 크기로 만든 임시 그림 그대로인가 (그렇다면 새 크기로 다시 만들어도 됨 — 사용자 그림은 절대 안 건드림)
    im = Image.open(path).convert('RGBA'); W, H = im.size
    if W % 128 or H % 128: return False
    g = dict(f); g['w'], g['h'] = W // 128, H // 128 - (1 if f['layer'] == 'floor' else 0)
    return np.array_equal(np.asarray(im), np.asarray(furn_icon(g)))
def node_icon(k, kind):
    if k == 'tree':
        im = Image.new('RGBA', (240, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = NODE_C[kind] + (255,)
        d.rounded_rectangle((104, 170, 136, 296), 10, fill=(130, 85, 50, 255))
        for (x, y, r) in [(120, 110, 82), (70, 150, 52), (170, 150, 52), (120, 60, 56)]: d.ellipse((x - r, y - r, x + r, y + r), fill=c)
        for (x, y) in [(90, 90), (150, 120), (118, 50), (160, 70)]: d.regular_polygon((x, y, 12), 4, rotation=45, fill=(255, 255, 255, 230))
    else:
        im = Image.new('RGBA', (220, 170), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.polygon([(20, 168), (40, 80), (100, 40), (170, 60), (205, 168)], fill=(140, 135, 128, 255)); d.polygon([(40, 80), (100, 40), (170, 60), (110, 90)], fill=(175, 170, 162, 255))
        c = NODE_C.get(kind, (240, 195, 50)) + (255,)
        for (x, y, h) in [(70, 120, 40), (120, 100, 55), (160, 125, 36)]: d.polygon([(x - 13, y + 22), (x, y - h), (x + 13, y + 22)], fill=c)
        if kind == 'legend': d.polygon([(110, 60), (124, 40), (138, 60), (124, 80)], fill=(230, 250, 255, 255))
    return im
BLD = {'auction': ((448, 380), '경매장', (200, 70, 70)), 'workshop': ((448, 380), '공방', (150, 110, 70)), 'jeweler': ((384, 380), '세공소', (120, 90, 200))}
def bld_icon(i):
    (W, H), n, rc = BLD[i]; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle((16, 150, W - 16, H - 10), fill=(235, 222, 196, 255)); d.rectangle((16, H - 80, W - 16, H - 10), fill=(205, 190, 160, 255))
    d.polygon([(0, 160), (W // 2, 20), (W, 160)], fill=rc + (255,)); d.polygon([(0, 160), (W, 160), (W - 20, 185), (20, 185)], fill=dark(rc + (255,)))
    d.rectangle((W // 2 - 34, H - 92, W // 2 + 34, H - 10), fill=(120, 80, 45, 255))
    f = font(48); bb = d.textbbox((0, 0), n, font=f); d.text((W / 2 - (bb[2] - bb[0]) / 2, 200), n, font=f, fill=(60, 45, 30, 255))
    return im

def alpha_cols(a, thr=110): return (a[:, :, 3] > thr).sum(axis=0)
def moon_split():
    a = np.asarray(Image.open(MOON_SRC).convert('RGBA')).copy(); a[a[:, :, 3] < 60] = 0
    cs = alpha_cols(a); W = a.shape[1]; parts = []; x = 0
    while x < W:
        if cs[x] > 2:
            s = x
            while x < W and cs[x] > 0: x += 1
            if x - s > 40: parts.append((s, x))
        x += 1
    return a, parts
def place_tool(part, crop):   # 잘라 낸 부위 → 틀 크기 · 기준점에 맞춰 놓기
    TW, TH, ox, oy, k = TOOL_T[part]; tgt = {'rod': 52, 'axe': 31, 'pick': 29, 'hoe': 27, 'bobber': 9, 'chair': 27}[part]
    al = crop[:, :, 3] > 60; ys, xs = np.where(al); crop = crop[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = crop.shape[:2]; s = tgt * k / h if part != 'chair' else min(tgt * k / h, (TW - 16) / w)
    im = Image.fromarray(crop).resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS); w2, h2 = im.size
    can = Image.new('RGBA', (TW, TH), (0, 0, 0, 0)); A = np.asarray(im)
    if part in ('rod', 'axe', 'pick', 'hoe'):   # 손잡이(아래 15%)의 가운데를 손 자리에, 손잡이 끝은 손보다 5게임px 아래
        b = A[int(h2 * .85):, :, 3] > 60; hx = np.where(b)[1].mean() if b.any() else w2 / 2
        can.alpha_composite(im, (int(round(ox - hx)), int(round(oy + 5 * k - h2))))
    elif part == 'bobber': can.alpha_composite(im, (int(ox - w2 / 2), int(oy - h2 * .55)))
    else: can.alpha_composite(im, (int(ox - w2 / 2), int(oy - h2)))
    return can

def main():
    D = data(); force_moon = '--moon' in sys.argv
    print('1) 임시 그림 (없는 것만)')
    for m in D['materials']:
        if m['phase'] != 1 or m['id'] in ('wood', 'stone'): continue
        p = os.path.join(TPL, '재료', m['img'].replace('.webp', '.png'))
        if need(p): save_new(p, item_icon(m))
    for f in map(furn_fix, D['furniture']):   # 2026-11-25 가구 14종 임시 그림 (텍스쳐 템플릿/생활/가구/)
        p = os.path.join(TPL, '가구', f['img'].replace('.webp', '.png'))
        if need(p): save_new(p, furn_icon(f))
        elif f['id'] in FURN_SIZE and Image.open(p).size != furn_icon(f).size and furn_is_temp(p, f): save_new(p, furn_icon(f))   # 크기가 바뀐 가구: 예전 크기 임시 그림일 때만 새 크기로
        if f['layer'] != 'floor': continue   # 카펫 · 벽 장식은 안 돌림
        for r in (1, 3):   # 2026-11-25 돌린 방향 (r2 뒷모습은 없으면 게임이 r0을 뒤집어 씀 → 따로 그리려면 -r2.png를 넣기)
            q = p.replace('.png', f'-r{r}.png')
            if need(q): save_new(q, furn_icon_dir(f, r))
    for m in [x for x in D['materials'] if x['phase'] == 3] + D['food']:   # 2026-11-25 6단계 식재료 5 · 요리 10 임시 그림
        p = os.path.join(TPL, '재료', m['img'].replace('.webp', '.png'))
        if need(p): save_new(p, food_icon(m))
    for m in LURE_ITEMS:   # 2026-11-25 7단계 특수 미끼 · 특수 비료 4종 임시 그림
        p = os.path.join(TPL, '재료', 'item-' + m['id'] + '.png')
        if need(p): save_new(p, lure_icon(m))
    for a in D['accessories']:   # 2026-11-25 장신구 18종 임시 그림
        p = os.path.join(TPL, '재료', 'item-' + a['id'] + '.png')
        if need(p): save_new(p, acc_icon(a))
    for k, kinds in (('tree', ['fine', 'magic', 'legend']), ('rock', ['metal', 'crystal', 'legend'])):
        for kind in kinds:
            p = os.path.join(TPL, '노드', f'gather-{k}-{kind}.png')
            if need(p): save_new(p, node_icon(k, kind))
    for i in BLD:
        p = os.path.join(TPL, '건물', f'b-{i}.png')
        if need(p): save_new(p, bld_icon(i))
    print('2) 달빛 여신 자르기')
    md = os.path.join(TPL, '도구스킨', 'moon')
    if os.path.exists(MOON_SRC) and (force_moon or need(os.path.join(md, 'rod.png'))):
        a, parts = moon_split(); names = ['rod', 'bobber', 'axe', 'pick', 'hoe', 'chair']
        print('  찾은 덩어리', len(parts), parts)
        if len(parts) != 6: raise SystemExit('달빛 여신 그림에서 6부위를 못 찾았어요')
        for n, (s, e) in zip(names, parts): os.makedirs(md, exist_ok=True); place_tool(n, a[:, s:e].copy()).save(os.path.join(md, n + '.png')); print('  ', n)
    print('3) webp로 내보내기')
    box = {}
    for sub in ('재료', '노드', '건물', '가구'):
        for f in sorted(os.listdir(os.path.join(TPL, sub))) if os.path.exists(os.path.join(TPL, sub)) else []:
            if f.endswith('.png'): Image.open(os.path.join(TPL, sub, f)).convert('RGBA').save(os.path.join(OUT, f[:-4] + '.webp'), 'WEBP', quality=92, method=6)
    sd = os.path.join(TPL, '도구스킨')
    for setid in sorted(os.listdir(sd)) if os.path.exists(sd) else []:
        for part in TOOL_T:
            p = os.path.join(sd, setid, part + '.png')
            if not os.path.exists(p): continue
            TW, TH, ox, oy, k = TOOL_T[part]; im = Image.open(p).convert('RGBA'); a = np.asarray(im)
            ys, xs = np.where(a[:, :, 3] > 8)
            if not len(xs): continue
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            im.crop((x0, y0, x1, y1)).save(os.path.join(OUT, f'lsk-{setid}-{part}.webp'), 'WEBP', quality=92, method=6)
            box.setdefault(setid, {})[part] = [round((x0 - ox) / k, 3), round((y0 - oy) / k, 3), round((x1 - x0) / k, 3), round((y1 - y0) / k, 3)]
    with open(os.path.join(ROOT, 'assets', 'js', 'game-life-art.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('// 자동으로 만든 파일 — scripts/img-export/life-art.py (텍스쳐 템플릿/생활/도구스킨/<세트>/<부위>.png 위치표: [x, y, w, h] 게임 px, 기준점 = 손 · 찌 가운데 · 의자 발)\n')
        f.write('export const LSK_BOX = ' + json.dumps(box, ensure_ascii=False) + ';\n')
        fd = os.path.join(TPL, '가구'); dirs = {}   # 2026-11-25 가구 돌린 방향 그림이 있는 것: { 'furn-bed': [1, 3] } → game-house.js furnImg
        for fn in sorted(os.listdir(fd)) if os.path.exists(fd) else []:
            m = re.match(r'^(furn-.+)-r([123])\.png$', fn)
            if m: dirs.setdefault(m.group(1), []).append(int(m.group(2)))
        f.write('// 가구 돌린 방향 그림 (텍스쳐 템플릿/생활/가구/furn-<이름>-r1 · r2 · r3.png 가 있는 것)\n')
        f.write('export const FURN_DIRS = ' + json.dumps(dirs, ensure_ascii=False) + ';\n')
    print('  도구 스킨 위치표', json.dumps(box)); print('  가구 방향 그림', json.dumps(dirs))
if __name__ == "__main__": main()
