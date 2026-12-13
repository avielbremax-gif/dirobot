# python3 build_he.py -> project_file_he.html (then: node render_he.js)
# Hebrew (RTL) edition of the ABH project file. Same data and plans as build.py;
# plan labels are translated from the English plan SVGs. No address/location/developer details.
import os, re
D = os.path.dirname(os.path.abspath(__file__))

# from the plans' data boxes (נתוני הדירה) — keep in sync with build.py
U = [
  ('29', 'קומת כניסה', 2, '59.02', [('מרפסת סוכה (מרוצפת)', '14.36', 0)]),
  ('21', '5.5', 3, '67.30', [('מרפסת סוכה', '5.77', 0)]),
  ('20', '5.5', 3, '80.51', [('מרפסת סוכה', '3.98', 0), ('מרפסת עתידית', '2.52 + 13.51', 1)]),
  ('28', 'קומת כניסה', 3, '83.24', [('מרפסת מקורה (מרוצפת)', '14.85', 0)]),
  ('18', '5', 6, '146.82', [('מרפסת מקורה', '6.55', 0), ('מרפסת סוכה', '2.64', 0)]),
  ('23', '6', 6, '146.82', [('מרפסת סוכה', '6.55', 0)]),
  ('17', '5', 6, '148', [('מרפסת מקורה', '8.36', 0), ('מרפסת סוכה', '2.35', 0), ('מרפסת עתידית', '5.11', 1)]),
  ('22', '6', 6, '148', [('מרפסת סוכה', '8.36', 0), ('מרפסת עתידית', '11.22', 1)]),
  ('24', '6.5', 6, '149.21', [('מרפסת סוכה', '6.87', 0)]),
]
def floor(f): return f if not f[0].isdigit() else f'קומה {f}'

LBL = [('SUKKAH BALCONY', 'מרפסת סוכה'), ('COVERED BALCONY', 'מרפסת מקורה'), ('FUTURE BALCONY*', 'מרפסת עתידית*'),
       ('BALCONY', 'מרפסת'), ('MASTER BEDROOM', 'חדר הורים'), ('BEDROOM', 'חדר שינה'), ('LIVING', 'סלון'),
       ('DINING', 'פינת אוכל'), ('KITCHEN', 'מטבח'), ('SHOWER', 'מקלחת'), ('BATHROOM', 'אמבטיה'),
       ('SAFE ROOM', 'ממ״ד'), ('Safe room', 'ממ״ד'), ('LAUNDRY', 'פינת כביסה'), ('GUEST WC', 'שירותי אורחים')]
def he_label(m):
    t = m.group(2)
    for en, he in LBL:
        if t == en or t.startswith(en + ' '):
            return m.group(1) + he + t[len(en):] + '</text>'
    raise SystemExit(f'no Hebrew label for {t!r}')

def plan_svg(u):
    s = open(os.path.join(D, 'plans', f'{u}.svg')).read()
    s = re.sub(r'(<text[^>]*>)([^<]*)</text>', he_label, s)
    s = s.replace('letter-spacing="0.8"', 'letter-spacing="0" direction="rtl"').replace('font-size="10.5"', 'font-size="11.5"')
    vb = re.search(r'viewBox="([^"]+)"', s).group(1).split()
    w, h = float(vb[2]), float(vb[3])
    k = min(176 / w, 184 / h)
    return re.sub(r'<svg ', f'<svg style="width:{w*k:.1f}mm;height:{h*k:.1f}mm" ', s, count=1)

css = open(os.path.join(D, '../eshkol_brochure/brochure.html')).read()
css = css[css.index('<style>'):css.index('</style>') + 8]
css = css.replace('</style>', '''
  body { direction:rtl; }
  h1,h2,h3 { font-family:'Frank Ruhl Libre', serif; font-weight:700; }
  .kick { letter-spacing:1.5px; font-size:10.5pt; }
  .cover h1 { font-size:50pt; font-weight:900; }
  .cover .sub { letter-spacing:1.5px; font-size:15pt; }
  .foot { letter-spacing:1px; font-size:8.5pt; }
  p { font-size:11.5pt; }
  .stat b, .rp .big, table.t td.u, table.t td.a, .offer .big { font-family:'Playfair Display', serif; }
  .stat span { letter-spacing:.5px; font-size:9.5pt; }
  .sbox li { padding:1.6mm 5mm 1.1mm 0; font-size:11pt; }
  .sbox li::before { left:auto; right:0; }
  .offer .l1 { letter-spacing:2px; font-size:16pt; }
  .offer .l2 { font-family:'Frank Ruhl Libre', serif; font-size:24pt; }
  .num { direction:ltr; unicode-bidi:embed; }
  .stat b.num { text-align:right; }
  .idx { padding:16mm 16mm 0; }
  .idx h2 { font-size:30pt; margin-top:3mm; }
  table.t { width:100%; border-collapse:collapse; margin-top:9mm; font-size:11pt; }
  table.t th { text-align:right; font-size:9pt; letter-spacing:1px; color:var(--gold); font-weight:500; padding:0 2mm 3mm; border-bottom:1px solid var(--gold); }
  table.t td { padding:3.4mm 2mm; border-bottom:0.5px solid rgba(201,164,92,.35); vertical-align:top; line-height:1.45; }
  table.t td.u { font-size:15pt; font-weight:700; color:var(--gold2); }
  table.t td.a { font-size:13pt; font-weight:700; }
  table.t td.b { font-size:9.5pt; color:#CFC5B1; font-weight:300; }
  .rp { padding:15mm 14mm 0; }
  .rp .hd { display:flex; justify-content:space-between; align-items:flex-end; border-bottom:1px solid var(--gold); padding-bottom:4mm; }
  .rp h2 { font-size:32pt; line-height:1; margin-top:2mm; }
  .rp .big { font-size:30pt; font-weight:700; color:var(--gold); line-height:1; text-align:left; }
  .rp .big span { display:block; font-family:Heebo; font-size:9pt; color:var(--muted); font-weight:500; margin-top:1.5mm; }
  .rp .pl { height:192mm; display:flex; align-items:center; justify-content:center; margin-top:6mm; background:#FBF8F1; border:0.5px solid rgba(201,164,92,.45); }
  .rp .stat b { font-size:19pt; }
  .rp .note { font-size:8.5pt; color:var(--muted); margin-top:4mm; line-height:1.5; }
</style>''')

V = '../../video-studio'
FOOT = lambda n: f'<div class="foot"><span>ABH נדל״ן</span><span>{n}</span></div>'
pages = [f'''
<section class="page dark cover">
  <div class="img" style="background-image:url({V}/property/eshkol46/src/front_dark.jpg)"></div><div class="shade"></div><div class="frame"></div>
  <img class="logo" src="{V}/assets/brand/logo_gold.png">
  <div class="t">
    <div class="kick">תיק פרויקט · דירות ותוכניות</div>
    <h1 class="g" style="margin-top:5mm">יוקרה בירושלים</h1>
    <div class="orn"><i></i>◆<i></i></div>
    <div class="sub">פרויקט בוטיק חדש</div>
  </div>
  <div class="foot"><span>ABH נדל״ן</span><span class="num">053-493-9277</span></div>
</section>''', f'''
<section class="page">
  <div class="frame"></div>
  <div class="split">
    <div class="hero img" style="background-image:url({V}/property/eshkol46/src/lobby.jpg)"></div>
    <div class="body">
      <div class="kick">הפרויקט במבט אחד</div>
      <h2>בניין בוטיק שתוכנן ללא פשרות</h2>
      <div class="cols">
        <p>בניין מגורים בוטיק חדש באחת השכונות הוותיקות והמבוקשות בירושלים — תוכנן עם אדריכלים ומעצבים מובילים, עם כניסה מפוארת, לובי מרשים וגינה מטופחת.</p>
        <p>בתיק זה מרוכזות כל הדירות המוצעות כעת: מדירת 2 חדרים ועד דירות משפחה של 6 חדרים — לכל דירה תוכנית, שטח ומרפסות, בשרטוט מחודש של ABH נדל״ן.</p>
      </div>
      <div class="stat"><div><b>9</b><span>דירות</span></div><div><b class="num">2 – 6</b><span>חדרים</span></div><div><b class="num">59 – 149</b><span>מ״ר</span></div></div>
    </div>
  </div>
  {FOOT('02')}
</section>''']

rows = ''.join(
    f'<tr><td class="u">{u}</td><td>{floor(f)}</td><td>{r}</td><td class="a">{a}</td>'
    f'<td class="b">{"<br>".join(f"{l}{"*" if fut else ""} · <span class=num>{s}</span> מ״ר" for l, s, fut in b)}</td></tr>'
    for u, f, r, a, b in U)
pages.append(f'''
<section class="page dark">
  <div class="frame"></div>
  <div class="idx">
    <div class="kick">הדירות</div>
    <h2 class="g">מצאו את הבית שלכם</h2>
    <table class="t"><tr><th>דירה</th><th>קומה</th><th>חדרים</th><th>שטח (מ״ר)</th><th>מרפסות</th></tr>{rows}</table>
    <p style="font-size:9pt;color:#8b826f;margin-top:6mm;line-height:1.6">השטחים לפי תוכניות המכר של היזם. *מרפסת עתידית — בכפוף להיתר שינויים. הזמינות עשויה להשתנות.</p>
  </div>
  {FOOT('03')}
</section>''')

for i, (u, f, r, a, b) in enumerate(U):
    fut = any(x[2] for x in b)
    st = ''.join(f'<div><b class="num">{s}</b><span>{l}{"*" if fx else ""} · מ״ר</span></div>' for l, s, fx in b)
    pages.append(f'''
<section class="page">
  <div class="frame"></div>
  <div class="rp">
    <div class="hd">
      <div><div class="kick">{r} חדרים · {floor(f)}</div><h2>דירה {u}</h2></div>
      <div class="big">{a}<span>מ״ר</span></div>
    </div>
    <div class="pl">{plan_svg(u)}</div>
    <div class="stat" style="margin-top:6mm">{st}</div>
    <div class="note">{'*מרפסת עתידית — בכפוף להיתר שינויים. ' if fut else ''}התוכנית שורטטה מחדש לפי תוכנית המכר של היזם, להמחשה בלבד. התוכניות והמידות המחייבות הן אלו המצורפות להסכם הרכישה.</div>
  </div>
  {FOOT(f'{i + 4:02d}')}
</section>''')

def box(t, items): return f'<div class="sbox"><h3>{t}</h3><ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul></div>'
n = len(pages)
pages.append(f'''
<section class="page dark">
  <div class="frame"></div>
  <div class="specs">
    <div class="kick">עיקרי המפרט הטכני</div>
    <h2 class="g">בנוי בסטנדרט גבוה יותר</h2>
    <div class="sgrid">
      {box('הבניין והשטחים המשותפים', ['בניין מגורים יוקרתי', 'כניסה ראשית מפוארת וגינה מטופחת', 'מעלית מפוארת עם פיקוד שבת', 'מערכת מים חמים 24/7', 'מערכת חימום מרכזית', 'אינטרקום ומנעול קוד בדלת הכניסה', 'גינה עם מערכת תאורת חוץ'])}
      {box('מטבח', ['מטבח מעצבים יוקרתי', 'חמישה מטרים ארונות (עליון ותחתון)', 'משטח אבן קיסר — ארבעה דגמים לבחירה', 'כיורים שטוחים נפרדים, שלוסר או חמת', 'ברזים חמת', 'מגירות טריקה שקטה'])}
      {box('הדירות', ['חימום תת־רצפתי מבוסס משאבות חום', 'הכנה למיזוג מיני מרכזי', 'שעון שבת — שליטה על כל הדירה', 'ממ״ד "דור חדש"', 'חלונות אלומיניום עם זיגוג בידודי, תריסים ורשתות', 'תריס חשמלי בסלון', 'דלתות פנים עמידות במים, "פנדור" או ש״ע', 'ריצוף פורצלן 60×120 או 120×120 ס״מ', 'חשמל תלת־פאזי · כיור נטילת ידיים · אינטרקום קולי'])}
      {box('חדרי רחצה', ['אסלות תלויות עם מיכל סמוי, גבריט או ש״ע', 'ארונות אמבטיה בכל חדרי הרחצה', 'ריצוף מונע החלקה בחדרים רטובים ובמרפסות'])}
    </div>
  </div>
  {FOOT(f'{n + 1:02d}')}
</section>''')
pages.append(f'''
<section class="page dark">
  <div class="frame"></div>
  <div class="offer">
    <div class="kick">תנאי רכישה מיוחדים</div>
    <h2 style="font-size:32pt;margin-top:4mm;color:#F4ECDA">מבצע מיוחד לרוכשים</h2>
    <div class="box">
      <div class="l1">רק</div>
      <div class="big g">20%</div>
      <div class="l1" style="margin-top:2mm">בחתימה</div>
      <div class="sep"></div>
      <div class="l2">כל היתרה — שנה<br>אחרי האכלוס</div>
    </div>
    <p style="margin:10mm 26mm 0;font-size:10.5pt;color:#a99f8b">התנאים בכפוף להצעת היזם ולהסכם הרכישה. לפרטים מלאים ולזמינות עדכנית — צרו קשר.</p>
  </div>
  {FOOT(f'{n + 2:02d}')}
</section>''')
pages.append(f'''
<section class="page dark contact">
  <div class="frame"></div>
  <img class="logo" src="{V}/assets/brand/logo_gold.png">
  <div class="kick" style="margin-top:14mm">סיור פרטי ופרטים מלאים</div>
  <h2 class="g" style="font-size:34pt;margin-top:4mm">בואו נמצא לכם בית</h2>
  <div class="wa">וואטסאפ <span class="num">053-493-9277</span></div>
  <div class="web">ABHREALESTATE.CO.IL</div>
  <div class="disc">כל ההדמיות, התוכניות והתמונות להמחשה בלבד. המפרט מבוסס על חומרי היזם ועשוי להשתנות; הפרטים המחייבים הם אלו שבהסכם הרכישה ובמפרט הטכני המצורף לו.</div>
</section>''')

head = '<!doctype html>\n<html lang="he" dir="rtl"><head><meta charset="utf-8">\n<title>תיק פרויקט — ABH נדל״ן</title>\n' \
       '<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@500;700;900&family=Playfair+Display:wght@700;900&family=Heebo:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">\n'
open(os.path.join(D, 'project_file_he.html'), 'w').write(head + css + '</head>\n<body>\n' + '\n'.join(pages) + '\n</body></html>\n')
print(len(pages), 'pages')
