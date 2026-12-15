# python3 build_he.py -> brochure_he.html (then: node render_he.js)
# Hebrew (RTL) edition of brochure.html — same 8 pages, translated text, dark cover (no sky).
import os, re
D = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(D, 'brochure.html')).read()

def rep(a, b):
    global s
    if a not in s: raise SystemExit(f'not found: {a[:60]!r}')
    s = s.replace(a, b)

rep('<html lang="en">', '<html lang="he" dir="rtl">')
rep('<title>Luxury Living in Jerusalem — ABH Real Estate</title>', '<title>יוקרה בירושלים — ABH נדל״ן</title>')
rep('family=Playfair', 'family=Frank+Ruhl+Libre:wght@500;700;900&family=Playfair')
rep('</style>', '''
  body { direction:rtl; }
  h1,h2,h3 { font-family:'Frank Ruhl Libre', serif; }
  .kick { letter-spacing:1.5px; font-size:10.5pt; }
  .cover .img { background-image:url(../../video-studio/property/eshkol46/src/front_dark.jpg); }
  .cover h1 { font-size:50pt; }
  .cover .sub { letter-spacing:1.5px; font-size:15pt; }
  .foot { letter-spacing:1px; font-size:8.5pt; }
  p { font-size:11.5pt; }
  .stat b { font-family:'Frank Ruhl Libre', serif; }
  .stat span { letter-spacing:.5px; font-size:9.5pt; }
  .feat li { font-size:11pt; }
  .sbox li { padding:1.6mm 5mm 1.1mm 0; font-size:11pt; }
  .sbox li::before { left:auto; right:0; }
  .offer .l1 { letter-spacing:2px; font-size:16pt; }
  .offer .l2 { font-family:'Frank Ruhl Libre', serif; }
  .num { direction:ltr; unicode-bidi:embed; display:inline-block; }
  .stat b.num { display:block; text-align:right; }
</style>''')

T = [
  # cover
  ('<div class="kick">A New Boutique Residence</div>', '<div class="kick">פרויקט בוטיק חדש</div>'),
  ('Luxury Living<br>in Jerusalem</h1>', 'יוקרה בירושלים</h1>'),
  ('<div class="sub">A new standard of luxury</div>', '<div class="sub">סטנדרט חדש של יוקרה</div>'),
  ('<span>+972 53-493-9277</span>', '<span class="num">053-493-9277</span>'),
  # location
  ('<div class="kick">The Location</div>', '<div class="kick">המיקום</div>'),
  ("A prime address in one of Jerusalem's most established neighborhoods", 'מיקום פרמיום באחת השכונות הוותיקות והמבוקשות בירושלים'),
  ("The residence enjoys a central yet peaceful setting — well-kept streets, mature trees and generous green spaces, while staying closely connected to the city's vibrant centers.",
   'הבניין נהנה ממיקום מרכזי ושקט — רחובות מטופחים, עצים ותיקים ושטחים ירוקים נרחבים, ובמרחק קצר ממרכזי העיר התוססים.'),
  ('<b>Light rail</b>Just steps from a station', '<b>רכבת קלה</b>במרחק צעדים מתחנה'),
  ('<b>Parks</b>Walking &amp; bicycle paths, lawns', '<b>פארקים</b>שבילי הליכה ואופניים, מדשאות'),
  ('<b>Synagogues</b>Numerous, within walking distance', '<b>בתי כנסת</b>רבים, במרחק הליכה'),
  ('<b>Daily conveniences</b>Cafés, bakeries, banks, shops, clinics', '<b>שירותים יומיומיים</b>בתי קפה, מאפיות, בנקים, חנויות ומרפאות'),
  # project
  ('<div class="kick">The Project</div>', '<div class="kick">הפרויקט</div>'),
  ('Planned without compromise</h2>', 'תוכנן ללא פשרות</h2>'),
  ('From its earliest stages, the project was meticulously planned and executed with leading architects, engineers and top-tier designers. Every aspect — from the overall concept to the smallest architectural detail — was considered to ensure superior quality, functionality and aesthetic excellence.',
   'כבר מהשלבים הראשונים תוכנן הפרויקט בקפידה יחד עם אדריכלים, מהנדסים ומעצבים מהשורה הראשונה. כל היבט — מהקונספט הכללי ועד הפרט האדריכלי הקטן ביותר — נבחן כדי להבטיח איכות גבוהה, פונקציונליות ואסתטיקה מוקפדת.'),
  ('Above all, it was conceived with a homeowner-first philosophy. Every decision was guided by the comfort, convenience and long-term satisfaction of its residents — a personalized living environment that feels truly like home.',
   'מעל הכול, הפרויקט נבנה סביב הדיירים. כל החלטה התקבלה מתוך מחשבה על הנוחות, הרווחה והשביעות רצון לאורך שנים — סביבת מגורים אישית שמרגישה באמת בית.'),
  ('<b>Boutique</b><span>Residential building</span>', '<b>בוטיק</b><span>בניין מגורים</span>'),
  ('<b>Deluxe</b><span>Entrance &amp; lobby</span>', '<b>מפואר</b><span>כניסה ולובי</span>'),
  ('<b>Landscaped</b><span>Garden</span>', '<b>מטופחת</b><span>גינה</span>'),
  # residences
  ('<div class="kick">The Residences</div>', '<div class="kick">הדירות</div>'),
  ('Modern design, refined comfort</h2>', 'עיצוב מודרני, נוחות מוקפדת</h2>'),
  ("Planned with sensitivity to Jerusalem's distinctive architectural spirit and a clear understanding of contemporary lifestyles, each home balances aesthetics with functionality — clean, sophisticated and welcoming.",
   'הדירות תוכננו ברגישות לרוח האדריכלית הייחודית של ירושלים ומתוך הבנה של אורח החיים העכשווי — כל בית משלב אסתטיקה ופונקציונליות: נקי, מתוחכם ומזמין.'),
  ('Generously proportioned 3, 4 and 5-room apartments with succah porches, laid out to maximize space, flow and natural light. High-quality materials, carefully selected finishes and meticulous attention to detail define every residence.',
   'דירות מרווחות עם מרפסות סוכה, בתכנון שממקסם מרחב, זרימה ואור טבעי. חומרים איכותיים, גימורים שנבחרו בקפידה ותשומת לב לכל פרט.'),
  ('<b>3 · 4 · 5</b><span>Room apartments</span>', '<b class="num">2 – 6</b><span>חדרים</span>'),
  ('<b>Succah</b><span>Porches</span>', '<b>סוכה</b><span>מרפסות</span>'),
  ('<b>Up to 148</b><span>sqm homes</span>', '<b>עד 149</b><span>מ״ר</span>'),
  # specs
  ('<div class="kick">Main Technical Specifications</div>', '<div class="kick">עיקרי המפרט הטכני</div>'),
  ('Built to a higher standard</h2>', 'בנוי בסטנדרט גבוה יותר</h2>'),
  ('<h3>Building &amp; Common Areas</h3>', '<h3>הבניין והשטחים המשותפים</h3>'),
  ('<li>Prestigious residential building</li><li>Deluxe, impressive main entrance &amp; landscaped garden</li>', '<li>בניין מגורים יוקרתי</li><li>כניסה ראשית מפוארת וגינה מטופחת</li>'),
  ('<li>Elegant elevator with Shabbos control</li><li>24/7 hot water system</li><li>Central heating system</li>', '<li>מעלית מפוארת עם פיקוד שבת</li><li>מערכת מים חמים 24/7</li><li>מערכת חימום מרכזית</li>'),
  ('<li>Intercom and keypad entry lock at the main door</li><li>Garden with external lighting system</li>', '<li>אינטרקום ומנעול קוד בדלת הכניסה</li><li>גינה עם מערכת תאורת חוץ</li>'),
  ('<h3>Kitchen</h3>', '<h3>מטבח</h3>'),
  ('<li>Prestigious designer kitchen</li><li>Five meters of cabinets (top and bottom)</li>', '<li>מטבח מעצבים יוקרתי</li><li>חמישה מטרים ארונות (עליון ותחתון)</li>'),
  ('<li>Caesarstone countertops — four designs to choose from</li><li>Separate flat-mounted sinks, Schlosser or Hamat</li>', '<li>משטח אבן קיסר — ארבעה דגמים לבחירה</li><li>כיורים שטוחים נפרדים, שלוסר או חמת</li>'),
  ('<li>Hamat faucets</li><li>Soft-close drawers</li>', '<li>ברזים חמת</li><li>מגירות טריקה שקטה</li>'),
  ('<h3>Apartments</h3>', '<h3>הדירות</h3>'),
  ('<li>Underfloor heating based on heat pumps</li><li>Infrastructure for central mini air-conditioning</li>', '<li>חימום תת־רצפתי מבוסס משאבות חום</li><li>הכנה למיזוג מיני מרכזי</li>'),
  ('<li>Shabbos clock — can control the entire apartment</li><li>"New Generation" safe room (Mamad)</li>', '<li>שעון שבת — שליטה על כל הדירה</li><li>ממ״ד "דור חדש"</li>'),
  ('<li>Aluminum windows with insulated glass, roller shutters &amp; screens</li><li>Electric window shutter in the living room</li>', '<li>חלונות אלומיניום עם זיגוג בידודי, תריסים ורשתות</li><li>תריס חשמלי בסלון</li>'),
  ('<li>Water-resistant interior doors, "Pandor" or equivalent</li><li>60×120 or 120×120 cm porcelain granite tiles</li>', '<li>דלתות פנים עמידות במים, "פנדור" או ש״ע</li><li>ריצוף פורצלן 60×120 או 120×120 ס״מ</li>'),
  ('<li>Three-phase electricity · handwashing sink · audio intercom</li>', '<li>חשמל תלת־פאזי · כיור נטילת ידיים · אינטרקום קולי</li>'),
  ('<h3>Bathrooms</h3>', '<h3>חדרי רחצה</h3>'),
  ('<li>Wall-mounted toilets with hidden cistern, Geberit or equivalent</li><li>Integrated bathroom cabinets in all bathrooms</li>', '<li>אסלות תלויות עם מיכל סמוי, גבריט או ש״ע</li><li>ארונות אמבטיה בכל חדרי הרחצה</li>'),
  ('<li>Anti-slip flooring in wet rooms and balconies</li>', '<li>ריצוף מונע החלקה בחדרים רטובים ובמרפסות</li>'),
  # plan
  ('<div class="kick">Typical Plan</div>', '<div class="kick">תוכנית טיפוסית</div>'),
  ('<h2>The 5-Room Residence</h2>', '<h2>דירת 148 מ״ר</h2>'),
  ('font-family="Heebo" font-size="17" letter-spacing="1.5"', 'font-family="Heebo" font-size="19" direction="rtl"'),
  ('<text x="215" y="250">LIVING ROOM</text><text x="190" y="520">KITCHEN</text>', '<text x="215" y="250">סלון</text><text x="190" y="520">מטבח</text>'),
  ('<text x="458" y="200">BEDROOM 1</text><text x="672" y="250">MASTER BEDROOM</text>', '<text x="458" y="200">חדר שינה 1</text><text x="672" y="250">חדר הורים</text>'),
  ('font-size="13">EN SUITE</text><text x="690" y="330" font-size="13">EN SUITE</text>', 'font-size="14">מקלחת</text><text x="690" y="330" font-size="14">מקלחת</text>'),
  ('font-size="14">LAUNDRY</text><text x="906" y="300" font-size="14">BATHROOM</text>', 'font-size="15">כביסה</text><text x="906" y="300" font-size="15">אמבטיה</text>'),
  ('font-size="13">BATH</text>', 'font-size="14">רחצה</text>'),
  ('<text x="502" y="560">BEDROOM 2</text><text x="684" y="560">BEDROOM 3</text>', '<text x="502" y="560">חדר שינה 2</text><text x="684" y="560">חדר שינה 3</text>'),
  ('<text x="873" y="560">BEDROOM 4</text><text x="873" y="584" font-size="13" font-weight="500">SAFE ROOM</text>', '<text x="873" y="560">חדר שינה 4</text><text x="873" y="584" font-size="14" font-weight="500">ממ״ד</text>'),
  ('fill="#7E5B1F">BALCONY · 16 SQM</text>', 'fill="#7E5B1F">מרפסת סוכה</text>'),
  ('<div><b>5</b><span>Rooms</span></div><div><b>148</b><span>sqm</span></div><div><b>16</b><span>sqm balcony</span></div><div><b>2</b><span>En-suite rooms</span></div>',
   '<div><b>148</b><span>מ״ר</span></div><div><b>סוכה</b><span>מרפסת</span></div><div><b>2</b><span>יחידות הורים</span></div>'),
  ('<span>Plan for illustration only</span>', '<span>התוכנית להמחשה בלבד</span>'),
  # offer
  ('<div class="kick">Exclusive Purchase Terms</div>', '<div class="kick">תנאי רכישה מיוחדים</div>'),
  ('A special offer for buyers</h2>', 'מבצע מיוחד לרוכשים</h2>'),
  ('<div class="l1">Only</div>', '<div class="l1">רק</div>'),
  ('<div class="l1" style="margin-top:2mm">at signing</div>', '<div class="l1" style="margin-top:2mm">בחתימה</div>'),
  ('<div class="l2">The balance — one year<br>after occupancy</div>', '<div class="l2">כל היתרה — שנה<br>אחרי האכלוס</div>'),
  ("Terms are subject to the developer's offer and the purchase agreement. Contact us for full details and current availability.", 'התנאים בכפוף להצעת היזם ולהסכם הרכישה. לפרטים מלאים ולזמינות עדכנית — צרו קשר.'),
  # contact
  ('Private tours &amp; full details</div>', 'סיור פרטי ופרטים מלאים</div>'),
  ("Let's find your new home</h2>", 'בואו נמצא לכם בית</h2>'),
  ('<div class="wa">WhatsApp  +972 53-493-9277</div>', '<div class="wa">וואטסאפ <span class="num">053-493-9277</span></div>'),
  ("All renderings, plans and images are for illustration only. Specifications are based on the developer's materials and may change; the binding details are those in the purchase agreement and its technical specification.",
   'כל ההדמיות, התוכניות והתמונות להמחשה בלבד. המפרט מבוסס על חומרי היזם ועשוי להשתנות; הפרטים המחייבים הם אלו שבהסכם הרכישה ובמפרט הטכני המצורף לו.'),
]
for a, b in T: rep(a, b)
# no sky anywhere: the location page hero also uses the dark-sky building
rep('src/front.jpg);background-position:center 18%', 'src/front_dark.jpg);background-position:center 30%')
s = s.replace('<span>ABH Real Estate</span>', '<span>ABH נדל״ן</span>')
left = re.findall(r'>[^<>]*[A-Za-z]{4,}[^<>]*<', s[s.index('<body>'):])
left = [x for x in left if 'ABH' not in x and 'ABHREALESTATE' not in x]
if left: print('untranslated:', left)
open(os.path.join(D, 'brochure_he.html'), 'w').write(s)
print('ok')
