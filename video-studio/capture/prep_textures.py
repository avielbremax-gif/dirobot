"""Turn raw captures (assets/site) + brand images (assets/brand) into render textures (render/tex).
Usage: python3 -I capture/prep_textures.py   (run from video-studio/)"""
import numpy as np
from PIL import Image

S, O = 'assets/site/', 'render/tex/'


def save(img, name, maxh=8000, w=None):
    img = img.convert('RGB')
    if w and img.width != w:
        img = img.resize((w, int(img.height * w / img.width)), Image.LANCZOS)
    img = img.crop((0, 0, img.width, min(img.height, maxh)))   # GPU texture height limit
    img.save(O + name, quality=92)
    print(name, img.size)


save(Image.open(S + 'phone_home_full.png'), 'phone_home.jpg', 7800, 1080)
save(Image.open(S + 'phone_properties_full.png'), 'phone_props.jpg', 7800, 1080)
for i in range(7):
    save(Image.open(S + f'laptop_publish_fill{i}.png'), f'pub{i}.jpg', w=2048)
save(Image.open(S + 'laptop_publish_empty.png'), 'pub_empty.jpg', w=2048)
save(Image.open(S + 'laptop_home.png'), 'laptop_home.jpg', w=2048)
save(Image.open(S + 'laptop_adgen_full.png'), 'adgen.jpg', w=2048)
save(Image.open(S + 'tablet_properties_full.png'), 'tablet_props.jpg', w=1400)
save(Image.open('assets/brand/flyer_rent.png'), 'flyer_rent.jpg', w=1200)
save(Image.open('assets/brand/flyer_site.png'), 'flyer_site.jpg', w=1200)

# logo on black -> transparent PNG (luminance key) for clean compositing
a = np.asarray(Image.open('assets/brand/logo.jpg').convert('RGB')).astype(float)
alpha = np.clip((a.max(2) - 18) / (140 - 18), 0, 1)
rgb = np.clip(a / np.maximum(alpha[..., None], 1e-3), 0, 255)
im = Image.fromarray(np.dstack([rgb, alpha * 255]).astype('uint8'), 'RGBA')
im = im.crop(im.getbbox())
im.save(O + 'logo.png')
print('logo', im.size)
