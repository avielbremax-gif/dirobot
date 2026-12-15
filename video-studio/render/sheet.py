# Contact sheet of QA stills: python3 -I render/sheet.py out.jpg img1 img2 ...
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in files]
h = 640; ims = [i.resize((int(i.width * h / i.height), h)) for i in ims]
W = sum(i.width for i in ims) + 8 * len(ims)
m = Image.new('RGB', (W, h + 30), (40, 40, 40)); x = 0; d = ImageDraw.Draw(m)
for f, i in zip(files, ims):
    m.paste(i, (x, 30)); d.text((x + 4, 8), f.split('/')[-1], fill='white'); x += i.width + 8
m.save(out, quality=88)
