# 2026-12-11 펫샵 임시 아이콘: 게임 아이콘 그림이 없는 이모지를 윈도우 이모지 글꼴로 그려 바깥 진한 테두리를 넣음 → assets/img/town/ic-<키>.webp
# 진짜 그림이 생기면 같은 이름으로 덮어쓰면 됨 (game.html PET_ICO가 이모지 → 키를 이어 줌)
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage
ICONS = {'pet_full': '🍖', 'pet_dice': '🎲', 'pet_letter': '💌', 'pet_ticket': '🎟', 'pet_cookie': '🍪', 'pet_bacon': '🥓', 'pet_bento': '🍱',
         'pet_ball': '⚽', 'pet_chick': '🐤', 'pet_lotion': '🧴', 'pet_beads': '📿', 'pet_bone': '🦴'}
F = ImageFont.truetype('C:/Windows/Fonts/seguiemj.ttf', 109)
for k, e in ICONS.items():
    im = Image.new('RGBA', (160, 160), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((80, 80), e, font=F, embedded_color=True, anchor='mm')
    a = np.array(im)[..., 3] > 30
    ring = ndimage.binary_dilation(a, iterations=7)
    edge = Image.fromarray((ring * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))
    out = Image.new('RGBA', im.size, (30, 24, 28, 0)); out.putalpha(edge); out.alpha_composite(im)
    bb = out.getbbox(); out = out.crop(bb); s = 128 / max(out.size); out = out.resize((max(1, round(out.width * s)), max(1, round(out.height * s))), Image.LANCZOS)
    can = Image.new('RGBA', (128, 128), (0, 0, 0, 0)); can.alpha_composite(out, ((128 - out.width) // 2, (128 - out.height) // 2))
    can.save(f'assets/img/town/ic-{k}.webp', quality=92, method=6)
print('ok', len(ICONS))
