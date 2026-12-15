# python3 build.py -> project_file.html (then: node render.js)
# ABH project file: all residence plans, redrawn from the developer's sales plans
# (walls/fixtures extracted from the vector PDFs by crop.js, English labels by labels.py).
# No address, street/neighbourhood names, aerial view or developer details.
import os, re
D = os.path.dirname(os.path.abspath(__file__))

# from the plans' data boxes (נתוני הדירה) — do not edit without checking the plans
U = [
  # unit, floor, rooms, sqm, balconies [(label, sqm, future?)]
  ('29', 'Entrance level', 2, '59.02', [('Sukkah balcony (paved)', '14.36', 0)]),
  ('21', '5.5', 3, '67.30', [('Sukkah balcony', '5.77', 0)]),
  ('20', '5.5', 3, '80.51', [('Sukkah balcony', '3.98', 0), ('Future balcony', '2.52 + 13.51', 1)]),
  ('28', 'Entrance level', 3, '83.24', [('Covered balcony (paved)', '14.85', 0)]),
  ('18', '5', 6, '146.82', [('Covered balcony', '6.55', 0), ('Sukkah balcony', '2.64', 0)]),
  ('23', '6', 6, '146.82', [('Sukkah balcony', '6.55', 0)]),
  ('17', '5', 6, '148', [('Covered balcony', '8.36', 0), ('Sukkah balcony', '2.35', 0), ('Future balcony', '5.11', 1)]),
  ('22', '6', 6, '148', [('Sukkah balcony', '8.36', 0), ('Future balcony', '11.22', 1)]),
  ('24', '6.5', 6, '149.21', [('Sukkah balcony', '6.87', 0)]),
]
def floor(f): return f if not f[0].isdigit() else f'Floor {f}'

css = open(os.path.join(D, '../eshkol_brochure/brochure.html')).read()
css = css[css.index('<style>'):css.index('</style>') + 8].replace('../../video-studio', '../../video-studio')
css = css.replace('</style>', '''
  .idx { padding:16mm 16mm 0; }
  .idx h2 { font-size:28pt; margin-top:3mm; }
  table.t { width:100%; border-collapse:collapse; margin-top:9mm; font-size:10.4pt; }
  table.t th { text-align:left; font-size:8pt; letter-spacing:2px; text-transform:uppercase; color:var(--gold); font-weight:500; padding:0 2mm 3mm; border-bottom:1px solid var(--gold); }
  table.t td { padding:3.4mm 2mm; border-bottom:0.5px solid rgba(201,164,92,.35); vertical-align:top; line-height:1.45; }
  table.t td.u { font-family:'Playfair Display',serif; font-size:15pt; font-weight:700; color:var(--gold2); }
  table.t td.a { font-family:'Playfair Display',serif; font-size:13pt; font-weight:700; }
  table.t td.b { font-size:9pt; color:#CFC5B1; font-weight:300; }
  .rp { padding:15mm 14mm 0; }
  .rp .hd { display:flex; justify-content:space-between; align-items:flex-end; border-bottom:1px solid var(--gold); padding-bottom:4mm; }
  .rp h2 { font-size:30pt; line-height:1; margin-top:2mm; }
  .rp .big { font-family:'Playfair Display',serif; font-size:30pt; font-weight:700; color:var(--gold); line-height:1; text-align:right; }
  .rp .big span { display:block; font-family:Heebo; font-size:8pt; letter-spacing:2px; text-transform:uppercase; color:var(--muted); font-weight:500; margin-top:1.5mm; }
  .rp .pl { height:192mm; display:flex; align-items:center; justify-content:center; margin-top:6mm; background:#FBF8F1; border:0.5px solid rgba(201,164,92,.45); }
  .rp .pl svg { max-width:176mm; max-height:184mm; width:auto; height:auto; }
  .rp .stat b { font-size:19pt; }
  .rp .note { font-size:8pt; color:var(--muted); margin-top:4mm; line-height:1.5; }
</style>''')

def plan_svg(u):
    s = open(os.path.join(D, 'plans', f'{u}.svg')).read()
    vb = re.search(r'viewBox="([^"]+)"', s).group(1).split()
    w, h = float(vb[2]), float(vb[3])
    k = min(176 / w, 184 / h)  # mm per unit
    return re.sub(r'<svg ', f'<svg style="width:{w*k:.1f}mm;height:{h*k:.1f}mm" ', s, count=1)

pages = []
pages.append('''
<section class="page dark cover">
  <div class="img" style="background-image:url(../../video-studio/property/eshkol46/src/front_dark.jpg)"></div><div class="shade"></div><div class="frame"></div>
  <img class="logo" src="../../video-studio/assets/brand/logo_gold.png">
  <div class="t">
    <div class="kick">Project File · Residences &amp; Plans</div>
    <h1 class="g" style="margin-top:5mm">Luxury Living<br>in Jerusalem</h1>
    <div class="orn"><i></i>◆<i></i></div>
    <div class="sub">A new boutique residence</div>
  </div>
  <div class="foot"><span>ABH Real Estate</span><span>+972 53-493-9277</span></div>
</section>''')

pages.append('''
<section class="page">
  <div class="frame"></div>
  <div class="split">
    <div class="hero img" style="background-image:url(../../video-studio/property/eshkol46/src/lobby.jpg)"></div>
    <div class="body">
      <div class="kick">The Project at a Glance</div>
      <h2>A boutique residence, planned without compromise</h2>
      <div class="cols">
        <p>A new boutique residential building in one of Jerusalem's most established neighborhoods — planned with leading architects and designers, with a deluxe entrance, an impressive lobby and a landscaped garden.</p>
        <p>This file brings together every residence currently on offer: from a 2-room apartment to 6-room family homes, each with its own plan, area and balconies — redrawn and presented by ABH Real Estate.</p>
      </div>
      <div class="stat"><div><b>9</b><span>Residences</span></div><div><b>2 – 6</b><span>Rooms</span></div><div><b>59 – 149</b><span>sqm</span></div></div>
    </div>
  </div>
  <div class="foot"><span>ABH Real Estate</span><span>02</span></div>
</section>''')

rows = ''.join(
    f'<tr><td class="u">{u}</td><td>{floor(f)}</td><td>{r}</td><td class="a">{a}</td>'
    f'<td class="b">{"<br>".join(f"{l}{"*" if fut else ""} · {s} sqm" for l, s, fut in b)}</td></tr>'
    for u, f, r, a, b in U)
pages.append(f'''
<section class="page dark">
  <div class="frame"></div>
  <div class="idx">
    <div class="kick">The Residences</div>
    <h2 class="g">Find your home</h2>
    <table class="t"><tr><th>Residence</th><th>Floor</th><th>Rooms</th><th>Area (sqm)</th><th>Balconies</th></tr>{rows}</table>
    <p style="font-size:8.5pt;color:#8b826f;margin-top:6mm;line-height:1.6">Areas as stated in the developer's sales plans. *Future balcony — subject to an amended building permit. Room count follows the Israeli convention (living room included). Availability subject to change.</p>
  </div>
  <div class="foot"><span>ABH Real Estate</span><span>03</span></div>
</section>''')

for i, (u, f, r, a, b) in enumerate(U):
    fut = any(x[2] for x in b)
    st = ''.join(f'<div><b>{s}</b><span>{l}{"*" if fx else ""} · sqm</span></div>' for l, s, fx in b)
    pages.append(f'''
<section class="page">
  <div class="frame"></div>
  <div class="rp">
    <div class="hd">
      <div><div class="kick">{r} Rooms · {floor(f)}</div><h2>Residence {u}</h2></div>
      <div class="big">{a}<span>sqm</span></div>
    </div>
    <div class="pl">{plan_svg(u)}</div>
    <div class="stat" style="margin-top:6mm">{st}</div>
    <div class="note">{'*Future balcony — subject to an amended building permit. ' if fut else ''}Plan redrawn from the developer's sales plan, for illustration only. Binding plans and measurements are those attached to the purchase agreement.</div>
  </div>
  <div class="foot"><span>ABH Real Estate</span><span>{i + 4:02d}</span></div>
</section>''')

# specs, offer and contact pages reused from the brochure
br = open(os.path.join(D, '../eshkol_brochure/brochure.html')).read()
secs = re.findall(r'<section class="page[^"]*">.*?</section>', br, re.S)
n = len(pages)
for k, s in enumerate([secs[4], secs[6], secs[7]]):
    pages.append(re.sub(r'<span>0\d</span></div>', f'<span>{n + k + 1:02d}</span></div>', s))

head = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">\n<title>Project File — ABH Real Estate</title>\n' \
       '<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;0,900;1,500&family=Heebo:wght@300;400;500;700;800&display=swap" rel="stylesheet">\n'
open(os.path.join(D, 'project_file.html'), 'w').write(head + css + '</head>\n<body>\n' + '\n'.join(pages) + '\n</body></html>\n')
print(len(pages), 'pages')
