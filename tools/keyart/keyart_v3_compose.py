# key art v3: the artist's desktop (new pixel icons) as the base, logo centred, Trix left / Prim right,
# then the desktop's own icons, taskbar and DIVE OS mark lifted back on top of the girls
import random, numpy as np
from PIL import Image, ImageFilter
random.seed(7)
desk = Image.open('desk_ui.png').convert('RGBA'); A = np.asarray(desk).astype(int)
P = 144   # the wallpaper repeats every 144 px horizontally
def lift(x0, y0, x1, y1, shift, thr=22):
    """cut the foreground (icons/mark) out of a desk region by diffing against the clean wallpaper shift px away"""
    reg = A[y0:y1, x0:x1]; clean = A[y0:y1, x0 + shift:x1 + shift]
    m = (np.abs(reg[..., :3] - clean[..., :3]).max(-1) > thr).astype(np.uint8) * 255
    mk = Image.fromarray(m).filter(ImageFilter.MaxFilter(3))
    out = Image.new('RGBA', desk.size, (0, 0, 0, 0)); piece = desk.crop((x0, y0, x1, y1)); piece.putalpha(mk); out.paste(piece, (x0, y0)); return out
icons = lift(0, 0, 112, 500, 2 * P)
mark = lift(1440, 890, 1905, 1015, -3 * P)
bg = desk.copy()
exec(open('title_bw.py').read().split('def glitch')[1].join(['def glitch', '']).split('GRAY_P')[0]) if False else None
src = open('title_bw.py').read()
ns = {'Image': Image, 'ImageFilter': ImageFilter, 'random': random, 'bg': bg}
exec('def glitch' + src.split('def glitch', 1)[1].split('GRAY_P, GRAY_T')[0], ns)
S = '/home/claude/can-you-fix-her/src/art/'
ns['place'](ns['glitch'](S + 'egirl_body.png', frac=.6, gray=.37), 980, 470, 60)          # Trix, left
ns['place'](ns['glitch'](S + 'jirai_body.png', flip=True, gray=.335), 980, 1580, 60)     # Prim, right
logo = Image.open('logo.png').convert('RGBA'); bg.alpha_composite(logo, (677, 266))   # logo above the girls
wish = Image.open('deco3_wish.png').convert('RGBA'); r, g, b, a = wish.split(); L = Image.merge('RGB', (r, g, b)).convert('L'); wish = Image.merge('RGBA', (L, L, L, a))
w, h = wish.size; torn = Image.new('RGBA', wish.size, (0, 0, 0, 0)); y = 0; random.seed(5)
while y < h:
    bh = random.choice([3, 4, 6, 8, 10]); dx = random.choice([-7, -4, 0, 0, 0, 0, 4, 7])
    if random.random() > .06: torn.paste(wish.crop((0, y, w, y + bh)), (dx, y))
    y += bh
import os
bg.alpha_composite(torn)
if not os.environ.get('NO_GIVEN'): bg.alpha_composite(Image.open('deco3_given.png').convert('RGBA'))
bg.alpha_composite(mark); bg.alpha_composite(icons)
bg.paste(desk.crop((0, 1030, 1920, 1080)), (0, 1030))   # taskbar on top
bg = bg.convert('RGB'); bg.save(os.environ.get('OUT','CanYouFixHer_keyart_v3')+'_1920x1080.png')
bg.resize((3840, 2160), Image.NEAREST).save(os.environ.get('OUT','CanYouFixHer_keyart_v3')+'_3840x2160.png')
