// "בלעדיות" explainer v2 — slower (timeScale 1.25 → ~73s), bigger type & icons, more kinetic typography,
// technical-drawing layer (blueprint floor plan + pen tracer, dimension lines, network lines, line-drawn icons).
// Times below are VISUAL time (v1 grid, beat 0.625); the engine stretches them ×1.25 to real time.
const H = [33.75, 35.625, 37.5, 39.375, 41.25, 43.125];
const w = (txt, t, extra = {}) => ({ txt, t, ...extra });
const words = (s, t0, step = 0.15, extra = {}) => s.split(' ').map((x, i) => w(x, +(t0 + i * step).toFixed(3), extra));
const GOLD = { cls: 'serif gold' };
// End card agent: default Aviel; render with &agent=yossi for Yossi Klein's version.
const AGENTS = {
  aviel: { name: ['אביאל', 'בן', 'הרוש'], phone: '053-493-9277' },
  yossi: { name: ['יוסי', 'קליין'], phone: '052-857-8901' },
};
const AGENT = AGENTS[new URLSearchParams(location.search).get('agent')] || AGENTS.aviel;

export const CAPTIONS = [
  // 1 HOOK — text on frame 1 (WhatsApp preview)
  { y: 300, size: 170, enter: 'none', out: 4.7, outType: 'up', words: [w('רוצים', 0), w('למכור', 0), w('דירה?', 0, { cls: 'serif gold', ul: true })] },
  { y: 540, size: 74, cls: 'light', enter: 'track', out: 4.7, outType: 'up', words: words('לפני שאתם נותנים אותה', 1.875, 0.125) },
  { y: 640, size: 128, enter: 'slam', out: 4.7, outType: 'up', words: [w('לעשרה', 2.5), w('מתווכים —', 3.125)] },
  { y: 800, size: 170, cls: 'serif gold', enter: 'stretch', out: 4.7, outType: 'zoomout', words: [w('תנו', 3.75), w('לנו', 3.75), w('דקה.', 4.06, { ul: true })] },
  // 2 BELIEF
  { y: 300, size: 76, cls: 'light', enter: 'track', out: 7.75, outType: 'up', words: words('רוב בעלי הדירות חושבים:', 5.0, 0.1) },
  { y: 410, size: 138, enter: 'flip', out: 7.75, outType: 'up', words: [w('״כמה', 5.625), w('שיותר', 5.94), w('מתווכים', 6.25)] },
  { y: 580, size: 150, cls: 'serif gold', enter: 'slam', out: 7.75, outType: 'up', words: [w('=', 6.875), w('יותר', 6.875), w('קונים״', 7.0)] },
  { y: 340, size: 120, enter: 'track', out: 9.75, outType: 'up', words: [w('נשמע', 8.125), w('הגיוני.', 8.3)] },
  { y: 520, size: 175, cls: 'serif gold', enter: 'slam', out: 9.75, outType: 'zoomout', words: [w('בפועל —', 8.75), w('זה', 9.06), w('הפוך.', 9.2, { ul: true })] },
  // 3 THE MESS
  { y: 280, size: 126, enter: 'flip', out: 12.3, outType: 'up', words: [w('הדירה', 10.0), w('שלכם', 10.3), w('מופיעה', 10.6)] },
  { y: 440, size: 165, cls: 'serif gold', enter: 'slam', out: 12.3, outType: 'up', words: [w('בעשר', 11.25), w('מודעות.', 11.56, { ul: true })] },
  { y: 320, size: 150, enter: 'side', out: 14.8, outType: 'left', words: [w('בעשרה', 12.5), w('מחירים', 12.81), w('שונים.', 13.125, { ...GOLD, ul: true })] },
  { y: 300, size: 126, enter: 'flip', out: 17.3, outType: 'up', words: [w('עם', 15.0), w('תמונות', 15.3), w('ותיאורים', 15.6), w('אחרים.', 15.94, GOLD)] },
  { y: 280, size: 138, enter: 'drop', out: 19.8, outType: 'up', words: [w('הקונה', 17.5), w('רואה', 17.8), w('בלגן —', 18.125)] },
  { y: 450, size: 165, cls: 'serif gold', enter: 'slam', out: 19.8, outType: 'up', words: [w('ומתחיל', 18.75), w('לחשוד.', 19.06, { ul: true })] },
  { y: 280, size: 138, enter: 'drop', out: 22.3, outType: 'up', words: [w('ומי', 20.0), w('שחושד —', 20.3)] },
  { y: 450, size: 175, cls: 'serif gold', enter: 'slam', out: 22.3, outType: 'up', words: [w('מוריד', 20.94), w('מחיר.', 21.25, { ul: true })] },
  // 4 THE COST
  { y: 300, size: 128, enter: 'track', out: 24.15, outType: 'up', words: [...words('ואף אחד לא באמת', 22.5, 0.15), w('אחראי.', 23.44, { ...GOLD, ul: true })] },
  { y: 300, size: 128, enter: 'track', out: 26.0, outType: 'up', words: [...words('אף אחד לא בונה', 24.375, 0.15), w('אסטרטגיה.', 25.3, { ...GOLD, ul: true })] },
  { y: 280, size: 132, enter: 'flip', out: 27.9, outType: 'up', words: words('אף אחד לא נלחם', 26.25, 0.15) },
  { y: 450, size: 160, cls: 'serif gold', enter: 'slam', out: 27.9, outType: 'up', words: [w('על', 26.875), w('המחיר', 26.875), w('שלכם.', 27.19, { ul: true })] },
  { y: 280, size: 132, enter: 'flip', out: 29.7, outType: 'fade', words: words('כל אחד רק ממהר', 28.125, 0.15) },
  { y: 450, size: 150, cls: 'serif gold', enter: 'stretch', out: 29.7, outType: 'fade', words: [w('לסגור', 28.75), w('לפני', 28.9), w('השני.', 29.06)] },
  // 5 THE TURN
  { y: 560, size: 92, cls: 'light', enter: 'track', out: 30.95, outType: 'fade', words: words('יש דרך אחרת.', 30.0, 0.15) },
  { y: 450, size: 260, cls: 'serif gold', enter: 'slam', out: 32.25, outType: 'up', dur: 0.24, words: [w('בלעדיות.', 31.25, { ul: true })] },
  // 6 BENEFITS — icon (left, line-drawn) + text + gold check (right)
  { y: 300, size: 88, cls: 'light', enter: 'track', out: 44.6, outType: 'fade', words: words('בבלעדיות — אחד אחראי על הכל:', 32.5, 0.1) },
  ...['מחיר נכון מההתחלה', 'צילום והצגה ברמה גבוהה', 'חשיפה רחבה וממוקדת', 'סינון קונים רציניים', 'משא ומתן מעמדה חזקה', 'עדכון שוטף לאורך כל הדרך']
    .map((s, i) => ({ y: 470 + i * 180, size: 100, align: 'right', right: 175, left: 215, enter: 'side', out: 44.6, outType: 'fade',
      words: s.split(' ').map((x, j) => w(x, H[i], { cls: j === 0 ? 'serif gold' : 'serif' })) })),
  // 7 ABH
  { y: 450, size: 130, enter: 'track', out: 50.95, outType: 'up', words: [w('ABH REAL ESTATE', 45.0, { cls: 'latin gold' })] },
  { y: 680, size: 80, cls: 'light', enter: 'track', out: 50.95, outType: 'fade', words: words('כל נכס בבלעדיות מקבל:', 46.25, 0.1) },
  { y: 870, size: 124, enter: 'flip', out: 50.95, outType: 'fade', words: words('תוכנית שיווק אישית', 47.5, 0.12) },
  { y: 1040, size: 124, enter: 'flip', out: 50.95, outType: 'fade', words: words('הצגה יוקרתית', 48.75, 0.12) },
  { y: 1210, size: 112, cls: 'serif gold', enter: 'slam', out: 50.95, outType: 'fade', words: words('ליווי אישי עד החתימה', 50.0, 0.1) },
  // 8 CTA
  { y: 540, size: 84, cls: 'light', enter: 'track', out: 54.6, outType: 'up', words: words('בלעדיות זה לא לוותר על שליטה —', 51.25, 0.1) },
  { y: 690, size: 140, enter: 'flip', out: 54.6, outType: 'up', words: words('זה לתת לנכס שלכם', 52.5, 0.12) },
  { y: 870, size: 170, cls: 'serif gold', enter: 'slam', out: 54.6, outType: 'zoomout', words: [w('מישהו', 53.125), w('שנלחם', 53.44), w('עליו.', 53.75, { ul: true })] },
  { y: 1170, size: 116, enter: 'slam', out: null, words: [w('שוקלים', 55.625), w('למכור?', 55.94, GOLD)] },
  { y: 1300, size: 60, cls: 'light', enter: 'track', out: null, words: words('בואו נבנה לדירה שלכם תוכנית שיווק.', 56.25, 0.06) },
  { y: 1385, size: 76, enter: 'rise', out: null, words: AGENT.name.map(x => w(x, 56.6, GOLD)) },
  { y: 1480, size: 80, enter: 'stretch', out: null, words: [w('WhatsApp  ' + AGENT.phone, 56.875, { cls: 'url gold' })] },
  { y: 1590, size: 48, cls: 'light', enter: 'track', out: null, words: words('הנכס שלכם, המשימה שלנו.', 57.5, 0.06) },
];

// ---------------------------------------------------------------- graphics
const G = {};
const CX = 540, CY = 1360;
const RING = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
  return [CX + Math.cos(a) * 415, CY + Math.sin(a) * 330];
});
const housePath = (x, y, s) =>
  `M ${x - s * .5} ${y + s * .45} L ${x - s * .5} ${y - s * .05} L ${x} ${y - s * .5} L ${x + s * .5} ${y - s * .05} L ${x + s * .5} ${y + s * .45} Z ` +
  `M ${x - s * .14} ${y + s * .45} L ${x - s * .14} ${y + s * .12} L ${x + s * .14} ${y + s * .12} L ${x + s * .14} ${y + s * .45}`;
const SCENE_CUTS = [5.0, 10.0, 22.5, 30.0, 45.0, 51.25];       // measurement lines sweep across on scene changes

// line-art icons for the 6 benefits (drawn at icon centre x,y; size ~ 90px)
const ICONS = [
  (x, y) => `M ${x - 34} ${y - 10} L ${x - 6} ${y - 38} L ${x + 34} ${y - 38} L ${x + 34} ${y + 2} L ${x + 6} ${y + 30} Z M ${x + 18} ${y - 22} m -6 0 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0`,           // price tag
  (x, y) => `M ${x - 40} ${y - 20} L ${x - 18} ${y - 20} L ${x - 10} ${y - 34} L ${x + 10} ${y - 34} L ${x + 18} ${y - 20} L ${x + 40} ${y - 20} L ${x + 40} ${y + 30} L ${x - 40} ${y + 30} Z M ${x} ${y + 5} m -16 0 a 16 16 0 1 0 32 0 a 16 16 0 1 0 -32 0`, // camera
  (x, y) => `M ${x - 42} ${y} Q ${x} ${y - 38} ${x + 42} ${y} Q ${x} ${y + 38} ${x - 42} ${y} Z M ${x} ${y} m -13 0 a 13 13 0 1 0 26 0 a 13 13 0 1 0 -26 0`,  // eye (exposure)
  (x, y) => `M ${x - 40} ${y - 32} L ${x + 40} ${y - 32} L ${x + 10} ${y + 4} L ${x + 10} ${y + 34} L ${x - 10} ${y + 24} L ${x - 10} ${y + 4} Z`,                                  // funnel (filter)
  (x, y) => `M ${x - 42} ${y - 4} L ${x - 20} ${y - 26} L ${x + 2} ${y - 12} L ${x + 20} ${y - 26} L ${x + 42} ${y - 4} M ${x - 20} ${y - 26} L ${x - 20} ${y + 24} M ${x + 20} ${y - 26} L ${x + 20} ${y + 24} M ${x - 34} ${y + 24} L ${x + 34} ${y + 24}`, // scale (negotiation)
  (x, y) => `M ${x - 26} ${y + 18} L ${x - 26} ${y - 6} Q ${x - 26} ${y - 34} ${x} ${y - 34} Q ${x + 26} ${y - 34} ${x + 26} ${y - 6} L ${x + 26} ${y + 18} L ${x + 34} ${y + 26} L ${x - 34} ${y + 26} Z M ${x - 8} ${y + 32} Q ${x} ${y + 42} ${x + 8} ${y + 32}`, // bell (updates)
];

export const SCENE = {
  flashes: [31.25, 45.0, 55.0],
  logo: 55.0,
  grid(t) { return t < 5 ? 1 : t < 30 ? 0.7 : t < 32.5 ? 0.25 : 0.6; },
  beam(t) {
    const { seg } = SCENE._api;
    let b = 0.55 + 0.25 * seg(t, 0, 2);
    if (t > 22.5 && t < 30) b *= 0.55 + 0.25 * Math.abs(Math.sin(t * 9)) * seg(t, 26, 29.9);
    if (t >= 30 && t < 31.25) b *= 0.15;
    if (t >= 31.25) b = 0.9;
    return b;
  },
  glow(t) { return t > 22.5 && t < 31.25 ? 0.45 : 1; },
  zoom(t) {                                   // slow push-in inside each scene, reset at cuts
    const cuts = [0, ...SCENE_CUTS, 999];
    for (let i = 0; i < cuts.length - 1; i++) if (t >= cuts[i] && t < cuts[i + 1]) return 1 + 0.035 * Math.min(1, (t - cuts[i]) / (cuts[i + 1] - cuts[i]));
    return 1;
  },

  build(api) {
    SCENE._api = api;
    const { el, prepDraw } = api;
    const S = { fill: 'none', stroke: 'url(#goldU)', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const THIN = { fill: 'none', stroke: 'rgba(226,194,127,.55)', 'stroke-width': 1.5 };
    // pen tracer dot (glows at the drawing tip)
    G.pen = el('circle', { r: 9, fill: '#fff4d8', filter: 'url(#soft)' });
    // 1) BLUEPRINT floor plan (technical drawing) + dimension lines
    G.plan = el('g');
    const X0 = 180, Y0 = 1080, PW = 720, PH = 560;
    G.outer = prepDraw(el('path', { d: `M ${X0} ${Y0} L ${X0 + PW} ${Y0} L ${X0 + PW} ${Y0 + PH} L ${X0} ${Y0 + PH} Z`, ...S, 'stroke-width': 6 }, G.plan));
    G.inner = [
      `M ${X0 + 300} ${Y0} L ${X0 + 300} ${Y0 + 250}`, `M ${X0 + 300} ${Y0 + 340} L ${X0 + 300} ${Y0 + PH}`,
      `M ${X0} ${Y0 + 300} L ${X0 + 220} ${Y0 + 300}`, `M ${X0 + 300} ${Y0 + 230} L ${X0 + PW} ${Y0 + 230}`,
      `M ${X0 + 520} ${Y0 + 230} L ${X0 + 520} ${Y0 + PH}`,
    ].map(d => prepDraw(el('path', { d, ...S, 'stroke-width': 4 }, G.plan)));
    G.doors = [[X0 + 300, Y0 + 250, 90, 0], [X0 + 220, Y0 + 300, 80, 1], [X0 + 520, Y0 + 340, 80, 2]].map(([x, y, r, k]) =>
      prepDraw(el('path', { d: k === 0 ? `M ${x} ${y} A ${r} ${r} 0 0 1 ${x + r} ${y + r}` : k === 1 ? `M ${x} ${y} A ${r} ${r} 0 0 0 ${x + r} ${y - r}` : `M ${x} ${y} A ${r} ${r} 0 0 1 ${x - r} ${y + r}`, ...THIN, 'stroke-dasharray': '' }, G.plan)));
    G.windows = [[X0 + 80, Y0, X0 + 220, Y0], [X0 + 420, Y0, X0 + 620, Y0], [X0 + PW, Y0 + 320, X0 + PW, Y0 + 470], [X0 + 90, Y0 + PH, X0 + 230, Y0 + PH]].map(([a, b, c, d]) =>
      prepDraw(el('path', { d: `M ${a} ${b} L ${c} ${d}`, fill: 'none', stroke: '#f6ebcd', 'stroke-width': 10, opacity: .35 }, G.plan)));
    const dim = (x1, y1, x2, y2, horiz) => {
      const o = horiz ? `M ${x1} ${y1 - 14} L ${x1} ${y1 + 14} M ${x2} ${y2 - 14} L ${x2} ${y2 + 14}` : `M ${x1 - 14} ${y1} L ${x1 + 14} ${y1} M ${x2 - 14} ${y2} L ${x2 + 14} ${y2}`;
      const ar = horiz ? `M ${x1 + 16} ${y1 - 8} L ${x1} ${y1} L ${x1 + 16} ${y1 + 8} M ${x2 - 16} ${y2 - 8} L ${x2} ${y2} L ${x2 - 16} ${y2 + 8}`
                       : `M ${x1 - 8} ${y1 + 16} L ${x1} ${y1} L ${x1 + 8} ${y1 + 16} M ${x2 - 8} ${y2 - 16} L ${x2} ${y2} L ${x2 + 8} ${y2 - 16}`;
      return prepDraw(el('path', { d: `M ${x1} ${y1} L ${x2} ${y2} ${o} ${ar}`, ...THIN }, G.plan));
    };
    G.dims = [dim(X0, Y0 - 50, X0 + PW, Y0 - 50, true), dim(X0 + PW + 50, Y0, X0 + PW + 50, Y0 + PH, false), dim(X0, Y0 + PH + 50, X0 + 300, Y0 + PH + 50, true)];
    G.labels = [['סלון', X0 + 150, Y0 + 170], ['חדר', X0 + 410, Y0 + 130], ['מטבח', X0 + 610, Y0 + 130], ['חדר', X0 + 110, Y0 + 440], ['חדר', X0 + 410, Y0 + 420], ['חדר', X0 + 620, Y0 + 420]]
      .map(([s, x, y]) => { const e = el('text', { x, y, 'text-anchor': 'middle', 'font-family': 'Heebo', 'font-weight': 300, 'font-size': 34, fill: '#e2dccf' }, G.plan); e.textContent = s; return e; });
    // 2) house + agent badges (bigger)
    G.house = el('g');
    G.houseIcon = prepDraw(el('path', { d: housePath(CX, CY, 300), ...S, 'stroke-width': 6 }, G.house));
    G.badges = RING.map(([x, y]) => {
      const g = el('g', {}, G.house);
      el('circle', { cx: x, cy: y, r: 60, fill: '#14110c', stroke: 'url(#gold)', 'stroke-width': 3 }, g);
      el('circle', { cx: x, cy: y - 16, r: 15, fill: 'none', stroke: '#e8cf96', 'stroke-width': 4 }, g);
      el('path', { d: `M ${x - 27} ${y + 32} Q ${x} ${y - 4} ${x + 27} ${y + 32}`, fill: 'none', stroke: '#e8cf96', 'stroke-width': 4 }, g);
      return g;
    });
    G.x10 = el('text', { x: CX, y: CY + 228, 'text-anchor': 'middle', 'font-family': 'HeeboLatin', 'font-weight': 800, 'font-size': 84, fill: 'url(#gold)', direction: 'ltr', 'unicode-bidi': 'bidi-override' }, G.house);
    G.x10.textContent = '×10';
    // 3) central card + network lines + 10 ad cards (bigger)
    G.mess = el('g');
    G.net = RING.map(([x, y]) => prepDraw(el('path', { d: `M ${CX} ${CY} L ${x} ${y}`, fill: 'none', stroke: 'rgba(226,194,127,.45)', 'stroke-width': 2, 'stroke-dasharray': '' }, G.mess)));
    G.center = el('g', {}, G.mess);
    el('rect', { x: CX - 175, y: CY - 195, width: 350, height: 390, rx: 30, fill: 'url(#card)', stroke: 'url(#gold)', 'stroke-width': 4 }, G.center);
    el('path', { d: housePath(CX, CY - 45, 175), ...S, 'stroke-width': 5 }, G.center);
    G.cPrice = el('rect', { x: CX - 115, y: CY + 110, width: 230, height: 30, rx: 15, fill: 'url(#gold)' }, G.center);
    G.arrow = prepDraw(el('path', { d: `M ${CX + 220} ${CY - 70} L ${CX + 220} ${CY + 95} M ${CX + 185} ${CY + 60} L ${CX + 220} ${CY + 97} L ${CX + 255} ${CY + 60}`, ...S, 'stroke-width': 7 }, G.mess));
    G.cards = RING.map(([x, y], i) => {
      const g = el('g', {}, G.mess);
      el('rect', { x: -70, y: -88, width: 140, height: 176, rx: 14, fill: 'url(#card)', stroke: 'rgba(226,194,127,.8)', 'stroke-width': 2 }, g);
      const img = el('rect', { x: -56, y: -74, width: 112, height: 78, rx: 8, fill: '#3a3022' }, g);
      el('path', { d: housePath(0, -36, 46), fill: 'none', stroke: 'rgba(240,220,170,.6)', 'stroke-width': 2 }, g);
      el('rect', { x: -56, y: 18, width: 112, height: 9, rx: 4, fill: 'rgba(255,255,255,.18)' }, g);
      el('rect', { x: -56, y: 34, width: 80, height: 9, rx: 4, fill: 'rgba(255,255,255,.12)' }, g);
      const sh = el('text', { x: 40, y: 72, 'text-anchor': 'middle', 'font-family': 'HeeboLatin', 'font-weight': 800, 'font-size': 26, fill: '#e8cf96' }, g); sh.textContent = '₪';
      const price = el('rect', { x: -56, y: 56, width: 70, height: 20, rx: 10, fill: 'url(#gold)' }, g);
      const q = el('text', { x: 0, y: -108, 'text-anchor': 'middle', 'font-family': 'Frank', 'font-weight': 700, 'font-size': 64, fill: 'url(#gold)' }, g); q.textContent = '?';
      return { g, img, price, q, x, y, i };
    });
    // 4/5) converging rays + key emblem (bigger)
    G.turn = el('g');
    G.rays = RING.map(([x, y]) => prepDraw(el('path', { d: `M ${x} ${y} L ${CX} ${CY - 60}`, ...S, 'stroke-width': 2.5 }, G.turn)));
    G.key = el('g', {}, G.turn);
    G.keyRing = prepDraw(el('circle', { cx: CX, cy: CY - 60, r: 190, ...S, 'stroke-width': 6 }, G.key));
    G.keyRing2 = el('circle', { cx: CX, cy: CY - 60, r: 164, fill: 'none', stroke: 'rgba(226,194,127,.35)', 'stroke-width': 2 }, G.key);
    G.keyTicks = el('g', {}, G.key);
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r0 = 200, r1 = i % 4 ? 210 : 222;
      el('line', { x1: CX + Math.cos(a) * r0, y1: CY - 60 + Math.sin(a) * r0, x2: CX + Math.cos(a) * r1, y2: CY - 60 + Math.sin(a) * r1, stroke: 'rgba(226,194,127,.55)', 'stroke-width': 2 }, G.keyTicks); }
    G.keyIcon = prepDraw(el('path', {
      d: `M ${CX - 90} ${CY - 60} m -34 0 a 34 34 0 1 0 68 0 a 34 34 0 1 0 -68 0 M ${CX - 56} ${CY - 60} L ${CX + 100} ${CY - 60} M ${CX + 52} ${CY - 60} L ${CX + 52} ${CY - 20} M ${CX + 82} ${CY - 60} L ${CX + 82} ${CY - 28}`,
      ...S, 'stroke-width': 9 }, G.key));
    // 6) benefit icons (left) + checks (right)
    G.items = H.map((h, i) => {
      const cy = 470 + i * 180 + 62;
      const icon = prepDraw(el('path', { d: ICONS[i](125, cy), ...S, 'stroke-width': 4 }));
      const c = prepDraw(el('circle', { cx: 975, cy, r: 40, ...S, 'stroke-width': 3.5 }));
      const k = prepDraw(el('path', { d: `M ${975 - 18} ${cy + 1} L ${975 - 5} ${cy + 15} L ${975 + 20} ${cy - 14}`, ...S, 'stroke-width': 6 }));
      const rule = prepDraw(el('path', { d: `M 900 ${cy + 64} L 200 ${cy + 64}`, ...THIN, 'stroke-width': 1 }));
      return { icon, c, k, rule, h };
    });
    // 7) luxury frame + corner ticks (technical)
    G.frame = prepDraw(el('rect', { x: 50, y: 835, width: 980, height: 580, rx: 26, ...S, 'stroke-width': 2.5 }));
    G.corners = [[50, 835, 1, 1], [1030, 835, -1, 1], [50, 1415, 1, -1], [1030, 1415, -1, -1]].map(([x, y, sx, sy]) =>
      prepDraw(el('path', { d: `M ${x - sx * 26} ${y} L ${x - sx * 60} ${y} M ${x} ${y - sy * 26} L ${x} ${y - sy * 60}`, ...THIN, 'stroke-width': 2 })));
    G.rule1 = prepDraw(el('path', { d: 'M 200 640 L 880 640', ...S, 'stroke-width': 1.8 }));
    // measurement sweep lines (scene transitions)
    G.sweeps = SCENE_CUTS.map((c, i) => {
      const y = [1000, 760, 1760, 1180, 380, 1080][i];
      const g = el('g');
      const ln = prepDraw(el('path', { d: `M 1040 ${y} L 40 ${y}`, fill: 'none', stroke: 'rgba(246,235,205,.7)', 'stroke-width': 1.5 }, g));
      const ticks = []; for (let k = 0; k <= 20; k++) ticks.push(el('line', { x1: 1040 - k * 50, y1: y - (k % 5 ? 8 : 16), x2: 1040 - k * 50, y2: y + (k % 5 ? 8 : 16), stroke: 'rgba(246,235,205,.6)', 'stroke-width': 1.5 }, g));
      return { g, ln, ticks, c };
    });
  },

  update(t, api) {
    const { seg, E, draw, penAt, setA, lerp, hash } = api;
    let pen = null;
    // 1 blueprint floor plan: outer walls traced by the pen, then inner walls, doors, windows, dimensions, labels
    const planOn = 1 - seg(t, 4.4, 5.0);
    G.plan.setAttribute('opacity', planOn.toFixed(3));
    const po = seg(t, 0.05, 1.9, E.inOut); draw(G.outer, po); if (po > 0 && po < 1) pen = penAt(G.outer, po);
    G.inner.forEach((p, i) => { const q = seg(t, 1.6 + i * 0.22, 2.2 + i * 0.22, E.out); draw(p, q); if (q > 0 && q < 1 && !pen) pen = penAt(p, q); });
    G.doors.forEach((p, i) => draw(p, seg(t, 2.6 + i * 0.15, 3.0 + i * 0.15)));
    G.windows.forEach((p, i) => draw(p, seg(t, 2.4 + i * 0.12, 2.8 + i * 0.12)));
    G.dims.forEach((p, i) => draw(p, seg(t, 2.9 + i * 0.25, 3.5 + i * 0.25, E.out)));
    G.labels.forEach((e, i) => e.setAttribute('opacity', seg(t, 3.3 + i * 0.08, 3.6 + i * 0.08).toFixed(3)));
    // 2 house + 10 agents
    const hOn = seg(t, 5.0, 5.4) * (1 - seg(t, 9.6, 10.0));
    G.house.setAttribute('opacity', hOn.toFixed(3));
    const hp = seg(t, 5.0, 6.0, E.out); draw(G.houseIcon, hp); if (hp > 0 && hp < 1) pen = penAt(G.houseIcon, hp);
    G.badges.forEach((b, i) => {
      const a = 5.6 + i * 0.18, p = seg(t, a, a + 0.3, E.outBack);
      const shake = t > 8.75 ? Math.sin(t * 40 + i) * 7 * (1 - seg(t, 8.75, 9.5)) : 0;
      setA(b, { opacity: (p * (t > 8.75 ? lerp(1, 0.3, seg(t, 8.75, 9.2)) : 1)).toFixed(3),
                transform: `translate(${shake.toFixed(1)} 0) translate(${RING[i][0]} ${RING[i][1]}) scale(${(0.2 + 0.8 * p).toFixed(3)}) translate(${-RING[i][0]} ${-RING[i][1]})` });
    });
    G.x10.setAttribute('opacity', (seg(t, 7.3, 7.6) * (1 - seg(t, 8.75, 9.0))).toFixed(3));
    // 3 the mess
    G.mess.setAttribute('opacity', (seg(t, 10.0, 10.3) * (1 - seg(t, 29.6, 30.0))).toFixed(3));
    G.net.forEach((p, i) => { draw(p, seg(t, 10.3 + i * 0.13, 10.9 + i * 0.13, E.out)); p.setAttribute('opacity', (1 - seg(t, 22.5 + i * 0.38, 22.8 + i * 0.38)).toFixed(3)); });
    G.center.setAttribute('opacity', lerp(1, 0.35, seg(t, 22.5, 29.5)).toFixed(3));
    setA(G.cPrice, { width: (230 * lerp(1, 0.42, seg(t, 20.9, 21.6, E.outBack))).toFixed(1) });
    draw(G.arrow, seg(t, 21.0, 21.5, E.out)); G.arrow.setAttribute('opacity', (1 - seg(t, 23.5, 24.5)).toFixed(3));
    G.cards.forEach(c => {
      const a = 10.3 + c.i * 0.13, p = seg(t, a, a + 0.55, E.outBack);
      const x = lerp(CX, c.x, p), y = lerp(CY, c.y, p);
      let rot = (hash(c.i + 5) - 0.5) * 16 * p, jx = 0, jy = 0;
      if (t > 17.5 && t < 22.5) { jx = Math.sin(t * 23 + c.i * 3) * 6; jy = Math.cos(t * 19 + c.i) * 5; rot += Math.sin(t * 7 + c.i) * 4; }
      const fade = 1 - seg(t, 22.6 + c.i * 0.38, 22.9 + c.i * 0.38);
      setA(c.g, { transform: `translate(${(x + jx).toFixed(1)} ${(y + jy).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${((0.3 + 0.7 * p) * 1.25).toFixed(3)})`, opacity: (p * fade).toFixed(3) });
      const k = Math.floor(Math.max(0, t - 12.5) / 0.625);
      setA(c.price, { width: (t >= 12.5 ? 40 + 70 * hash(c.i * 13 + k * 7) : 70).toFixed(1), opacity: t >= 12.5 ? 1 : 0.35 });
      c.img.setAttribute('fill', t >= 15.0 ? ['#3a3022', '#22303a', '#3a2228', '#2b3a22', '#3a3a3a', '#2a2238', '#38301a', '#1f3433', '#3b2a1f', '#26262e'][(c.i + Math.floor((t - 15) / 1.25)) % 10] : '#3a3022');
      const q = seg(t, 17.5 + c.i * 0.06, 17.8 + c.i * 0.06, E.outBack) * (1 - seg(t, 22.3, 22.6));
      setA(c.q, { opacity: q.toFixed(3), transform: `translate(0 ${(Math.sin(t * 4 + c.i) * 6).toFixed(1)})` });
    });
    // 5 the turn
    G.turn.setAttribute('opacity', (seg(t, 29.9, 30.1) * (1 - seg(t, 44.6, 44.9))).toFixed(3));
    G.rays.forEach((r, i) => { draw(r, seg(t, 30.0 + i * 0.05, 31.25, E.in)); r.setAttribute('opacity', (1 - seg(t, 31.25, 31.6)).toFixed(3)); });
    const kr = seg(t, 31.2, 31.9, E.outExpo); draw(G.keyRing, kr); draw(G.keyIcon, seg(t, 31.3, 32.0, E.out));
    const ks = 1 + 0.25 * Math.exp(-Math.max(0, t - 31.25) / 0.2) * (t >= 31.25 ? 1 : 0);
    const mv = seg(t, 32.3, 33.2, E.inOut);
    const ky = lerp(CY - 60, 1650, mv), kscale = ks * lerp(1, 0.42, mv);
    setA(G.key, { opacity: (seg(t, 31.2, 31.3) * (1 - seg(t, 44.6, 44.9))).toFixed(3), transform: `translate(${CX} ${ky}) scale(${kscale.toFixed(3)}) rotate(${(t * 6 * (1 - mv)).toFixed(2)}) translate(${-CX} ${-(CY - 60)})` });
    G.keyRing2.setAttribute('opacity', (0.35 * seg(t, 31.5, 32)).toFixed(3));
    G.keyTicks.setAttribute('opacity', seg(t, 31.4, 31.9).toFixed(3));
    // 6 benefits: icon draws, check draws, rule underlines
    G.items.forEach(({ icon, c, k, rule, h }) => {
      const on = 1 - seg(t, 44.6, 44.9);
      const ip = seg(t, h - 0.35, h + 0.35, E.out); draw(icon, ip); if (ip > 0 && ip < 1) pen = penAt(icon, ip);
      draw(c, seg(t, h - 0.3, h + 0.1, E.out)); draw(k, seg(t, h, h + 0.25, E.out)); draw(rule, seg(t, h + 0.1, h + 0.7, E.out));
      for (const e of [icon, c, k, rule]) e.setAttribute('opacity', on.toFixed(3));
    });
    // 7 ABH frame
    const fp = seg(t, 46.25, 47.6, E.inOut); draw(G.frame, fp); if (fp > 0 && fp < 1) pen = penAt(G.frame, fp);
    G.frame.setAttribute('opacity', (1 - seg(t, 50.95, 51.25)).toFixed(3));
    G.corners.forEach((p, i) => { draw(p, seg(t, 47.4 + i * 0.1, 47.8 + i * 0.1)); p.setAttribute('opacity', (1 - seg(t, 50.95, 51.25)).toFixed(3)); });
    draw(G.rule1, seg(t, 45.3, 46.0, E.out)); G.rule1.setAttribute('opacity', (seg(t, 45.0, 45.3) * (1 - seg(t, 50.95, 51.25))).toFixed(3));
    // measurement sweeps on scene changes
    G.sweeps.forEach(s => {
      const p = seg(t, s.c - 0.15, s.c + 0.55, E.out), o = seg(t, s.c - 0.15, s.c) * (1 - seg(t, s.c + 0.7, s.c + 1.1));
      draw(s.ln, p); s.g.setAttribute('opacity', o.toFixed(3));
      s.ticks.forEach((tk, k) => tk.setAttribute('opacity', (k / 20 <= p ? 1 : 0).toString()));
    });
    // pen tracer
    if (pen) setA(G.pen, { cx: pen[0].toFixed(1), cy: pen[1].toFixed(1), opacity: 1 }); else G.pen.setAttribute('opacity', 0);
  },
};
