# compose: title_keyart_bw (heads in b/w) + the wishes (deco_wish.png, made b/w and torn) + the given roles (deco_given.png) + desktop UI
import os, random
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); J = lambda f: os.path.join(HERE, f)
random.seed(5)
base = Image.open(J('title_keyart_bw_1920x1080.png')).convert('RGBA')
wish = Image.open(J('deco_wish.png')).convert('RGBA')
r, g, b, a = wish.split(); L = Image.merge('RGB', (r, g, b)).convert('L'); wish = Image.merge('RGBA', (L, L, L, a))
w, h = wish.size; torn = Image.new('RGBA', wish.size, (0, 0, 0, 0)); y = 0
while y < h:
    bh = random.choice([3, 4, 6, 8, 10]); dx = random.choice([-7, -4, 0, 0, 0, 0, 4, 7])
    if random.random() > .06: torn.paste(wish.crop((0, y, w, y + bh)), (dx, y))
    y += bh
base.alpha_composite(torn); base.alpha_composite(Image.open(J('deco_given.png')).convert('RGBA'))
if os.path.exists(J('ui_overlay.png')): base.alpha_composite(Image.open(J('ui_overlay.png')).convert('RGBA'))
base.convert('RGB').save(J('keyart_deco_1920x1080.png'))
